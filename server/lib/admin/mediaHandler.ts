import type { IncomingHttpHeaders, IncomingMessage } from 'node:http';
import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { DatabaseUnavailableError, getDb, type AppDatabase } from '../../db/index.js';
import { blogPosts, mediaAssets, projectImages, projects } from '../../db/schema.js';
import { getAuthenticatedStaff, verifyTrustedOrigin } from '../auth.js';
import type { HandlerResponse } from '../contactHandler.js';
import { MediaValidationError, validateAndInspectImage } from '../mediaValidation.js';
import { hasPermission, writeAuditLog, type Permission } from '../rbac.js';
import { checkRateLimit } from '../security.js';
import {
  deleteCloudinaryAsset,
  getStorageMode,
  isMediaFolder,
  MEDIA_FOLDERS,
  StorageUnavailableError,
  uploadImageToCloudinary,
  type MediaFolder,
} from '../storage.js';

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

const MAX_MULTIPART_BYTES = 3_670_016; // 3.5 MB transport ceiling for 3 MB max image + multipart headers
const UPLOAD_RATE_LIMIT = 30;
const UPLOAD_RATE_WINDOW_MS = 10 * 60 * 1000;

const patchMediaSchema = z.object({
  altText: z.string().trim().max(300).optional(),
  originalName: z.string().trim().min(1).max(200).optional(),
});

class PayloadTooLargeError extends Error {
  readonly status = 413;
  constructor(message = 'Upload payload exceeds maximum 3.5 MB transport limit.') {
    super(message);
    this.name = 'PayloadTooLargeError';
  }
}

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

function serializeMediaAsset(row: typeof mediaAssets.$inferSelect, referenceCount: number) {
  return {
    ...row,
    publicId: row.storageKey,
    referenceCount,
  };
}

async function readBoundedRequestBuffer(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const lenHeader = Number(req.headers['content-length'] || 0);
  if (lenHeader > maxBytes) {
    throw new PayloadTooLargeError();
  }

  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new PayloadTooLargeError();
    }
    chunks.push(buf);
  }

  return Buffer.concat(chunks, total);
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

/**
 * Authenticated streaming multipart/form-data upload endpoint (`/api/admin/media/upload`).
 * Validates magic bytes, size, dimensions, folder classification, and stores directly in Cloudinary.
 */
export async function handleMediaMultipartUpload(
  req: IncomingMessage,
  clientIp: string
): Promise<HandlerResponse> {
  if (!verifyTrustedOrigin(req.headers)) {
    return { status: 403, body: { error: 'Untrusted request origin.' } };
  }

  const authResult = await getAuthenticatedStaff(req.headers);
  if ('error' in authResult) {
    return { status: authResult.status, body: { error: authResult.error } };
  }

  const staff = authResult.user;
  if (!hasPermission(staff.role, 'media:upload')) {
    return forbidden('media:upload');
  }

  const rl = await checkRateLimit(
    `media:upload:${staff.id}`,
    UPLOAD_RATE_LIMIT,
    UPLOAD_RATE_WINDOW_MS
  );
  const rateHeaders: Record<string, string> = {
    'X-RateLimit-Limit': String(rl.limit),
    'X-RateLimit-Remaining': String(rl.remaining),
    'X-RateLimit-Reset': String(Math.ceil(rl.resetMs / 1000)),
  };
  if (!rl.allowed) {
    const retryAfter = Math.max(1, Math.ceil((rl.resetMs - Date.now()) / 1000));
    return {
      status: 429,
      headers: { ...rateHeaders, 'Retry-After': String(retryAfter) },
      body: { error: 'Media upload rate limit reached. Please wait a few minutes and try again.' },
    };
  }

  const contentType = String(req.headers['content-type'] || '');
  if (!contentType.toLowerCase().startsWith('multipart/form-data')) {
    return {
      status: 415,
      headers: rateHeaders,
      body: { error: 'Unsupported media upload encoding. Send multipart/form-data with a file field.' },
    };
  }

  try {
    const rawBuffer = await readBoundedRequestBuffer(req, MAX_MULTIPART_BYTES);
    const formRequest = new Request('http://localhost/api/admin/media/upload', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: new Uint8Array(rawBuffer),
    });

    const form = await formRequest.formData();
    const rawFile = form.get('file');
    if (!(rawFile instanceof Blob)) {
      return {
        status: 400,
        headers: rateHeaders,
        body: { error: 'Missing required "file" field in multipart upload.' },
      };
    }

    const rawFolder = form.get('folder');
    let folder: MediaFolder = 'general';
    if (typeof rawFolder === 'string' && rawFolder.trim()) {
      const candidate = rawFolder.trim().toLowerCase();
      if (!isMediaFolder(candidate)) {
        return {
          status: 400,
          headers: rateHeaders,
          body: {
            error: `Invalid media folder "${rawFolder}". Allowed folders: ${MEDIA_FOLDERS.join(', ')}.`,
          },
        };
      }
      folder = candidate;
    }

    const rawAlt = form.get('altText');
    const altText = typeof rawAlt === 'string' ? rawAlt.trim().slice(0, 300) : '';

    const rawWidth = form.get('width');
    const rawHeight = form.get('height');
    const hintWidth = typeof rawWidth === 'string' && rawWidth.trim() ? Number(rawWidth) : null;
    const hintHeight = typeof rawHeight === 'string' && rawHeight.trim() ? Number(rawHeight) : null;

    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const inspected = validateAndInspectImage(buffer, rawFile.type || undefined, {
      width: Number.isFinite(hintWidth) ? hintWidth : null,
      height: Number.isFinite(hintHeight) ? hintHeight : null,
    });

    const db = getDb();
    const uploaded = await uploadImageToCloudinary({
      buffer,
      folder,
      ext: inspected.ext,
    });

    const originalName = sanitizeBaseName(
      rawFile instanceof File && rawFile.name ? rawFile.name : `upload.${inspected.ext}`
    );
    const filename = `${uploaded.publicId.split('/').pop() || 'asset'}.${uploaded.format}`;

    let created: typeof mediaAssets.$inferSelect;
    try {
      const [row] = await db
        .insert(mediaAssets)
        .values({
          provider: 'cloudinary',
          cloudinaryAssetId: uploaded.assetId,
          filename,
          originalName,
          storageKey: uploaded.publicId,
          url: uploaded.secureUrl,
          mimeType: inspected.mimeType,
          format: uploaded.format,
          folder: uploaded.folder,
          sizeBytes: uploaded.bytes || inspected.sizeBytes,
          width: uploaded.width ?? inspected.width,
          height: uploaded.height ?? inspected.height,
          altText,
          uploadedById: staff.id,
        })
        .returning();
      created = row;
    } catch (dbErr) {
      // Prevent orphaned Cloudinary objects when Neon DB persistence fails
      await deleteCloudinaryAsset(uploaded.publicId).catch(() => {});
      throw dbErr;
    }

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'media.uploaded',
      resourceType: 'media_assets',
      resourceId: created.id,
      metadata: {
        provider: 'cloudinary',
        publicId: created.storageKey,
        folder: created.folder,
        format: created.format,
        sizeBytes: created.sizeBytes,
      },
      ipAddress: clientIp,
    });

    return {
      status: 201,
      headers: rateHeaders,
      body: {
        asset: serializeMediaAsset(created, 0),
        storageMode: 'cloudinary',
      },
    };
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return { status: 413, headers: rateHeaders, body: { error: err.message } };
    }
    if (err instanceof MediaValidationError) {
      return { status: err.status, headers: rateHeaders, body: { error: err.message } };
    }
    if (err instanceof StorageUnavailableError) {
      return { status: err.status, headers: rateHeaders, body: { error: err.message } };
    }
    if (err instanceof DatabaseUnavailableError) {
      return { status: err.status, headers: rateHeaders, body: { error: err.message } };
    }
    console.error('[media-upload] Error:', err instanceof Error ? err.message : 'UnknownError');
    return { status: 500, headers: rateHeaders, body: { error: 'Media upload failed.' } };
  }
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
      const folderParam = firstQuery(query?.folder).trim().toLowerCase();
      const page = Math.max(1, Number(firstQuery(query?.page)) || 1);
      const limit = Math.min(48, Math.max(1, Number(firstQuery(query?.limit)) || 24));
      const offset = (page - 1) * limit;

      const conditions = [];
      if (q) {
        conditions.push(
          or(
            ilike(mediaAssets.originalName, `%${q}%`),
            ilike(mediaAssets.altText, `%${q}%`),
            ilike(mediaAssets.storageKey, `%${q}%`)
          )
        );
      }
      if (folderParam && folderParam !== 'all' && isMediaFolder(folderParam)) {
        conditions.push(eq(mediaAssets.folder, folderParam));
      }
      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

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

      const enriched = await Promise.all(
        rows.map(async (row) => {
          const refs = await computeAssetReferences(db, row.id, row.url);
          return serializeMediaAsset(row, refs.posts.length + refs.projects.length);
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

    // Legacy JSON POST /api/admin/media is superseded by streaming multipart POST /api/admin/media/upload
    if (cleanPath === '/media' && method === 'POST') {
      const denied = requirePerm('media:upload');
      if (denied) return denied;
      return {
        status: 415,
        body: {
          error:
            'JSON Base64 media uploads are disabled. Submit multipart/form-data to POST /api/admin/media/upload.',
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
        body: {
          asset: serializeMediaAsset(updated, refs.posts.length + refs.projects.length),
        },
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

      // Delete from Cloudinary first so CDN assets are invalidated cleanly before DB record removal
      if (existing.provider === 'cloudinary' || !existing.url.startsWith('/uploads/')) {
        await deleteCloudinaryAsset(existing.storageKey);
      }

      if (force) {
        await Promise.all([
          db
            .update(blogPosts)
            .set({ featuredImageUrl: null, featuredImageId: null })
            .where(
              sql`${blogPosts.featuredImageId} = ${existing.id} OR ${blogPosts.featuredImageUrl} = ${existing.url} OR ${blogPosts.ogImageUrl} = ${existing.url}`
            ),
          db
            .update(projects)
            .set({ coverImageUrl: null, coverImageId: null })
            .where(
              sql`${projects.coverImageId} = ${existing.id} OR ${projects.coverImageUrl} = ${existing.url} OR ${projects.logoUrl} = ${existing.url} OR ${projects.ogImageUrl} = ${existing.url}`
            ),
          db
            .delete(projectImages)
            .where(sql`${projectImages.mediaAssetId} = ${existing.id} OR ${projectImages.imageUrl} = ${existing.url}`),
        ]);
      }

      await db.delete(mediaAssets).where(eq(mediaAssets.id, existing.id));

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'media.deleted',
        resourceType: 'media_assets',
        resourceId: existing.id,
        metadata: {
          provider: existing.provider,
          publicId: existing.storageKey,
          forced: force,
        },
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
