import crypto from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { AppDatabase } from '../../db';
import { blogPosts, mediaAssets, projectImages, projects } from '../../db/schema';
import type { HandlerResponse } from '../contactHandler';
import { hasPermission, writeAuditLog, type Permission } from '../rbac';
import { MediaValidationError, validateAndInspectImage } from '../mediaValidation';
import {
  deleteMediaObject,
  getStorageMode,
  putMediaObject,
  StorageUnavailableError,
} from '../storage';

export interface MediaRouteContext {
  db: AppDatabase;
  staff: { id: string; email: string; role: string };
  method: string;
  cleanPath: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: IncomingHttpHeaders;
  body: unknown;
  clientIp: string;
}

const uploadMediaSchema = z.object({
  originalName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().max(80).optional(),
  dataBase64: z.string().min(16).max(5_500_000),
  altText: z.string().trim().max(300).optional(),
  width: z.number().int().positive().max(25000).nullable().optional(),
  height: z.number().int().positive().max(25000).nullable().optional(),
});

const patchMediaSchema = z.object({
  altText: z.string().trim().max(300).optional(),
  originalName: z.string().trim().min(1).max(200).optional(),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function forbidden(permission: Permission): HandlerResponse {
  return { status: 403, body: { error: `Forbidden: missing required permission (${permission}).` } };
}

function sanitizeBaseName(name: string): string {
  const noDir = name.split(/[/\\]/).pop() || 'image';
  return noDir.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 120) || 'image';
}

async function computeAssetReferences(db: AppDatabase, assetId: string, url: string) {
  const matchedPosts = await db
    .select({ id: blogPosts.id, title: blogPosts.title, slug: blogPosts.slug })
    .from(blogPosts)
    .where(
      or(
        eq(blogPosts.featuredImageId, assetId),
        eq(blogPosts.featuredImageUrl, url),
        eq(blogPosts.ogImageUrl, url),
        ilike(blogPosts.contentHtml, `%${url}%`)
      )
    );

  const matchedProjectsDirect = await db
    .select({ id: projects.id, name: projects.name, slug: projects.slug })
    .from(projects)
    .where(
      or(
        eq(projects.coverImageId, assetId),
        eq(projects.coverImageUrl, url),
        eq(projects.logoUrl, url),
        eq(projects.ogImageUrl, url)
      )
    );

  const matchedGalleryProjects = await db
    .select({ id: projects.id, name: projects.name, slug: projects.slug })
    .from(projectImages)
    .innerJoin(projects, eq(projectImages.projectId, projects.id))
    .where(or(eq(projectImages.mediaAssetId, assetId), eq(projectImages.imageUrl, url)));

  const projectMap = new Map<string, { id: string; name: string; slug: string }>();
  for (const p of [...matchedProjectsDirect, ...matchedGalleryProjects]) {
    projectMap.set(p.id, p);
  }

  return {
    posts: matchedPosts,
    projects: Array.from(projectMap.values()),
  };
}

export async function handleMediaRoutes(ctx: MediaRouteContext): Promise<HandlerResponse | null> {
  const { db, staff, method, cleanPath, query, body, clientIp } = ctx;

  if (cleanPath !== '/media' && !cleanPath.startsWith('/media/')) {
    return null;
  }

  const requirePerm = (perm: Permission): HandlerResponse | null => {
    if (!hasPermission(staff.role, perm)) return forbidden(perm);
    return null;
  };

  try {
    // GET /api/admin/media
    if (cleanPath === '/media' && method === 'GET') {
      const denied = requirePerm('media:read');
      if (denied) return denied;

      const q = firstQuery(query?.q).trim();
      const page = Math.max(1, Number(firstQuery(query?.page)) || 1);
      const limit = Math.min(48, Math.max(1, Number(firstQuery(query?.limit)) || 24));
      const offset = (page - 1) * limit;

      const whereClause = q
        ? or(ilike(mediaAssets.originalName, `%${q}%`), ilike(mediaAssets.altText, `%${q}%`))
        : undefined;

      const [rows, [totalRow]] = await Promise.all([
        db
          .select()
          .from(mediaAssets)
          .where(whereClause)
          .orderBy(desc(mediaAssets.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(mediaAssets).where(whereClause),
      ]);

      // Batch compute reference counts cleanly per page
      const enriched = await Promise.all(
        rows.map(async (row) => {
          const refs = await computeAssetReferences(db, row.id, row.url);
          return {
            ...row,
            referenceCount: refs.posts.length + refs.projects.length,
          };
        })
      );

      return {
        status: 200,
        body: {
          assets: enriched,
          page,
          limit,
          total: Number(totalRow?.value ?? 0),
          storageMode: getStorageMode(),
        },
      };
    }

    // POST /api/admin/media
    if (cleanPath === '/media' && method === 'POST') {
      const denied = requirePerm('media:upload');
      if (denied) return denied;

      const parsed = uploadMediaSchema.safeParse(body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: parsed.error.issues[0]?.message || 'Invalid media upload payload.' },
        };
      }

      const cleanBase64 = parsed.data.dataBase64.replace(/^data:[^;]+;base64,/, '').trim();
      const buffer = Buffer.from(cleanBase64, 'base64');

      const inspected = validateAndInspectImage(buffer, parsed.data.mimeType, {
        width: parsed.data.width ?? null,
        height: parsed.data.height ?? null,
      });

      const fileUuid = crypto.randomUUID();
      const filename = `${fileUuid}.${inspected.ext}`;
      const storageKey = `media/${filename}`;

      const stored = await putMediaObject({
        storageKey,
        buffer,
        contentType: inspected.mimeType,
      });

      const [created] = await db
        .insert(mediaAssets)
        .values({
          filename,
          originalName: sanitizeBaseName(parsed.data.originalName),
          storageKey,
          url: stored.url,
          mimeType: inspected.mimeType,
          sizeBytes: inspected.sizeBytes,
          width: inspected.width,
          height: inspected.height,
          altText: parsed.data.altText ?? '',
          uploadedById: staff.id,
        })
        .returning();

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'media.uploaded',
        resourceType: 'media_assets',
        resourceId: created.id,
        metadata: {
          filename: created.filename,
          mimeType: created.mimeType,
          sizeBytes: created.sizeBytes,
          storageMode: stored.mode,
        },
        ipAddress: clientIp,
      });

      return {
        status: 201,
        body: {
          asset: { ...created, referenceCount: 0 },
          storageMode: stored.mode,
        },
      };
    }

    // PATCH /api/admin/media/:id
    if (cleanPath.startsWith('/media/') && method === 'PATCH') {
      const denied = requirePerm('media:upload');
      if (denied) return denied;

      const assetId = cleanPath.slice('/media/'.length).trim();
      if (!assetId) return { status: 400, body: { error: 'Asset ID is required.' } };

      const parsed = patchMediaSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: 'Invalid media update payload.' } };
      }

      const updates: Partial<typeof mediaAssets.$inferInsert> = { updatedAt: new Date() };
      if (parsed.data.altText !== undefined) updates.altText = parsed.data.altText;
      if (parsed.data.originalName !== undefined) {
        updates.originalName = sanitizeBaseName(parsed.data.originalName);
      }

      const [updated] = await db
        .update(mediaAssets)
        .set(updates)
        .where(eq(mediaAssets.id, assetId))
        .returning();

      if (!updated) return { status: 404, body: { error: 'Media asset not found.' } };

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'media.updated',
        resourceType: 'media_assets',
        resourceId: updated.id,
        ipAddress: clientIp,
      });

      const refs = await computeAssetReferences(db, updated.id, updated.url);
      return {
        status: 200,
        body: { asset: { ...updated, referenceCount: refs.posts.length + refs.projects.length } },
      };
    }

    // DELETE /api/admin/media/:id
    if (cleanPath.startsWith('/media/') && method === 'DELETE') {
      const denied = requirePerm('media:delete');
      if (denied) return denied;

      const assetId = cleanPath.slice('/media/'.length).trim();
      if (!assetId) return { status: 400, body: { error: 'Asset ID is required.' } };

      const [existing] = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.id, assetId))
        .limit(1);

      if (!existing) {
        return { status: 404, body: { error: 'Media asset not found.' } };
      }

      const refs = await computeAssetReferences(db, existing.id, existing.url);
      const force = firstQuery(query?.force) === 'true';
      if ((refs.posts.length > 0 || refs.projects.length > 0) && !force) {
        return {
          status: 409,
          body: {
            error: 'Media asset is currently referenced by published or draft content.',
            references: refs,
          },
        };
      }

      // If forced, clear URL columns that aren't cascade-set-null automatically
      if (force) {
        await Promise.all([
          db
            .update(blogPosts)
            .set({ featuredImageUrl: null, featuredImageId: null })
            .where(sql`${blogPosts.featuredImageId} = ${existing.id} OR ${blogPosts.featuredImageUrl} = ${existing.url}`),
          db
            .update(projects)
            .set({ coverImageUrl: null, coverImageId: null })
            .where(sql`${projects.coverImageId} = ${existing.id} OR ${projects.coverImageUrl} = ${existing.url}`),
          db
            .delete(projectImages)
            .where(sql`${projectImages.mediaAssetId} = ${existing.id} OR ${projectImages.imageUrl} = ${existing.url}`),
        ]);
      }

      await deleteMediaObject(existing.storageKey);
      await db.delete(mediaAssets).where(eq(mediaAssets.id, existing.id));

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'media.deleted',
        resourceType: 'media_assets',
        resourceId: existing.id,
        metadata: { filename: existing.filename, forced: force },
        ipAddress: clientIp,
      });

      return { status: 200, body: { deleted: true } };
    }
  } catch (err) {
    if (err instanceof MediaValidationError) {
      return { status: err.status, body: { error: err.message } };
    }
    if (err instanceof StorageUnavailableError) {
      return { status: err.status, body: { error: err.message } };
    }
    throw err;
  }

  return null;
}
