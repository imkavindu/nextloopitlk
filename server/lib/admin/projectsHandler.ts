import { and, asc, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { z } from 'zod';
import type { AppDatabase } from '../../db/index.js';
import { projectImages, projects } from '../../db/schema.js';
import type { StaffUser } from '../auth.js';
import type { HandlerResponse } from '../contactHandler.js';
import { hasPermission, writeAuditLog, type Permission } from '../rbac.js';
import { isSafeUrl, slugify } from '../sanitize.js';
import {
  clearSlugRedirect,
  deleteRedirectsForEntity,
  recordSlugRedirect,
} from '../slugRedirects.js';

const PUB_STATUSES = ['draft', 'published', 'archived'] as const;
const DEV_STATUSES = ['live', 'in_development', 'upcoming', 'completed'] as const;

const optionalSafeUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .nullable()
  .refine((v) => !v || isSafeUrl(v), { message: 'URL must start with https://, http://, or /' });

const galleryItemSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .refine((v) => isSafeUrl(v), { message: 'Gallery image URL must be http(s) or /...' }),
  mediaAssetId: z.string().uuid().optional().nullable(),
  caption: z.string().trim().max(300).optional().nullable(),
  altText: z.string().trim().max(300).default(''),
});

const baseProjectFields = {
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().max(120).optional(),
  logoUrl: optionalSafeUrl,
  category: z.string().trim().min(2).max(100),
  shortDescription: z.string().trim().min(5).max(600),
  fullDescription: z.string().trim().max(15_000),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30),
  coverImageId: z.string().uuid().optional().nullable(),
  coverImageUrl: optionalSafeUrl,
  websiteUrl: optionalSafeUrl,
  developmentStatus: z.enum(DEV_STATUSES),
  publicationStatus: z.enum(PUB_STATUSES),
  featured: z.boolean(),
  displayOrder: z.number().int().min(0).max(9999),
  seoTitle: z.string().trim().max(180).optional().nullable(),
  metaDescription: z.string().trim().max(400).optional().nullable(),
  ogImageUrl: optionalSafeUrl,
  gallery: z.array(galleryItemSchema).max(20).optional(),
};

const projectCreateSchema = z.object({
  ...baseProjectFields,
  fullDescription: baseProjectFields.fullDescription.default(''),
  technologies: baseProjectFields.technologies.default([]),
  developmentStatus: baseProjectFields.developmentStatus.default('live'),
  publicationStatus: baseProjectFields.publicationStatus.default('draft'),
  featured: baseProjectFields.featured.default(false),
  displayOrder: baseProjectFields.displayOrder.default(0),
});

const projectUpdateSchema = z.object({
  name: baseProjectFields.name.optional(),
  slug: baseProjectFields.slug,
  logoUrl: baseProjectFields.logoUrl,
  category: baseProjectFields.category.optional(),
  shortDescription: baseProjectFields.shortDescription.optional(),
  fullDescription: baseProjectFields.fullDescription.optional(),
  technologies: baseProjectFields.technologies.optional(),
  coverImageId: baseProjectFields.coverImageId,
  coverImageUrl: baseProjectFields.coverImageUrl,
  websiteUrl: baseProjectFields.websiteUrl,
  developmentStatus: baseProjectFields.developmentStatus.optional(),
  publicationStatus: baseProjectFields.publicationStatus.optional(),
  featured: baseProjectFields.featured.optional(),
  displayOrder: baseProjectFields.displayOrder.optional(),
  seoTitle: baseProjectFields.seoTitle,
  metaDescription: baseProjectFields.metaDescription,
  ogImageUrl: baseProjectFields.ogImageUrl,
  gallery: baseProjectFields.gallery,
});

const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        displayOrder: z.number().int().min(0).max(9999),
      })
    )
    .min(1)
    .max(200),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function deny(perm: Permission): HandlerResponse {
  return { status: 403, body: { error: `Forbidden: missing permission (${perm}).` } };
}

async function loadGalleriesMap(db: AppDatabase, projectIds: string[]) {
  if (projectIds.length === 0) return new Map<string, Array<typeof projectImages.$inferSelect>>();
  const rows = await db
    .select()
    .from(projectImages)
    .where(inArray(projectImages.projectId, projectIds))
    .orderBy(asc(projectImages.displayOrder));

  const map = new Map<string, Array<typeof projectImages.$inferSelect>>();
  for (const row of rows) {
    const arr = map.get(row.projectId) ?? [];
    arr.push(row);
    map.set(row.projectId, arr);
  }
  return map;
}

async function replaceGallery(
  db: AppDatabase,
  projectId: string,
  gallery: z.infer<typeof galleryItemSchema>[]
) {
  await db.delete(projectImages).where(eq(projectImages.projectId, projectId));
  if (gallery.length === 0) return [];
  const rows = gallery.map((item, idx) => ({
    projectId,
    mediaAssetId: item.mediaAssetId ?? null,
    imageUrl: item.imageUrl,
    caption: item.caption ?? null,
    altText: item.altText || '',
    displayOrder: idx,
  }));
  return db.insert(projectImages).values(rows).returning();
}

export async function handleProjectsRoutes(params: {
  db: AppDatabase;
  staff: StaffUser;
  method: string;
  cleanPath: string;
  query?: Record<string, string | string[] | undefined>;
  body: unknown;
  clientIp: string;
}): Promise<HandlerResponse | null> {
  const { db, staff, method, cleanPath, query, body, clientIp } = params;

  if (cleanPath === '/projects' && method === 'GET') {
    if (!hasPermission(staff.role, 'projects:read')) return deny('projects:read');

    const q = firstQuery(query?.q).trim();
    const pubFilter = firstQuery(query?.publicationStatus).trim();

    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(projects.name, `%${q}%`),
          ilike(projects.slug, `%${q}%`),
          ilike(projects.category, `%${q}%`)
        )
      );
    }
    if ((PUB_STATUSES as readonly string[]).includes(pubFilter)) {
      conditions.push(eq(projects.publicationStatus, pubFilter));
    }

    const rows = await db
      .select()
      .from(projects)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(projects.displayOrder), desc(projects.createdAt));

    const galleries = await loadGalleriesMap(
      db,
      rows.map((r) => r.id)
    );

    return {
      status: 200,
      body: {
        projects: rows.map((p) => ({ ...p, gallery: galleries.get(p.id) ?? [] })),
      },
    };
  }

  if (cleanPath === '/projects/reorder' && method === 'POST') {
    if (!hasPermission(staff.role, 'projects:write')) return deny('projects:write');
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid reorder list.' } };
    }

    const now = new Date();
    for (const item of parsed.data.items) {
      await db
        .update(projects)
        .set({ displayOrder: item.displayOrder, updatedAt: now })
        .where(eq(projects.id, item.id));
    }

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'projects.reordered',
      resourceType: 'projects',
      metadata: { count: parsed.data.items.length },
      ipAddress: clientIp,
    });

    return { status: 200, body: { success: true } };
  }

  if (cleanPath === '/projects' && method === 'POST') {
    if (!hasPermission(staff.role, 'projects:write')) return deny('projects:write');
    const parsed = projectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid project payload.' } };
    }

    const d = parsed.data;
    if (d.publicationStatus === 'published' && !hasPermission(staff.role, 'projects:publish')) {
      return deny('projects:publish');
    }

    const slug = slugify(d.slug || d.name);
    if (!slug) return { status: 400, body: { error: 'Valid project slug is required.' } };

    const [dup] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    if (dup) return { status: 409, body: { error: 'A project with this slug already exists.' } };

    const [created] = await db
      .insert(projects)
      .values({
        name: d.name,
        slug,
        logoUrl: d.logoUrl ?? null,
        category: d.category,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        technologies: d.technologies,
        coverImageId: d.coverImageId ?? null,
        coverImageUrl: d.coverImageUrl ?? null,
        websiteUrl: d.websiteUrl ?? null,
        developmentStatus: d.developmentStatus,
        publicationStatus: d.publicationStatus,
        featured: d.featured,
        displayOrder: d.displayOrder,
        seoTitle: d.seoTitle ?? null,
        metaDescription: d.metaDescription ?? null,
        ogImageUrl: d.ogImageUrl ?? null,
        createdById: staff.id,
      })
      .returning();

    await clearSlugRedirect(db, 'project', created.slug);

    const gallery = d.gallery ? await replaceGallery(db, created.id, d.gallery) : [];

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'project.created',
      resourceType: 'projects',
      resourceId: created.id,
      metadata: { slug: created.slug, publicationStatus: created.publicationStatus },
      ipAddress: clientIp,
    });

    return { status: 201, body: { project: { ...created, gallery } } };
  }

  if (cleanPath.startsWith('/projects/')) {
    const id = cleanPath.slice('/projects/'.length).trim();

    if (method === 'GET') {
      if (!hasPermission(staff.role, 'projects:read')) return deny('projects:read');
      const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
      if (!project) return { status: 404, body: { error: 'Project not found.' } };
      const galleries = await loadGalleriesMap(db, [project.id]);
      return { status: 200, body: { project: { ...project, gallery: galleries.get(project.id) ?? [] } } };
    }

    if (method === 'PATCH') {
      if (!hasPermission(staff.role, 'projects:write')) return deny('projects:write');
      const parsed = projectUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid project update.' } };
      }

      const [existing] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
      if (!existing) return { status: 404, body: { error: 'Project not found.' } };

      const d = parsed.data;
      if (
        d.publicationStatus !== undefined &&
        d.publicationStatus !== existing.publicationStatus &&
        !hasPermission(staff.role, 'projects:publish')
      ) {
        return deny('projects:publish');
      }

      const nextSlug = d.slug ? slugify(d.slug) : existing.slug;
      if (nextSlug !== existing.slug) {
        const [dup] = await db
          .select({ id: projects.id })
          .from(projects)
          .where(eq(projects.slug, nextSlug))
          .limit(1);
        if (dup) return { status: 409, body: { error: 'A project with this slug already exists.' } };
      }

      const [updated] = await db
        .update(projects)
        .set({
          name: d.name ?? existing.name,
          slug: nextSlug,
          logoUrl: d.logoUrl !== undefined ? d.logoUrl : existing.logoUrl,
          category: d.category ?? existing.category,
          shortDescription: d.shortDescription ?? existing.shortDescription,
          fullDescription: d.fullDescription ?? existing.fullDescription,
          technologies: d.technologies ?? existing.technologies,
          coverImageId: d.coverImageId !== undefined ? d.coverImageId : existing.coverImageId,
          coverImageUrl: d.coverImageUrl !== undefined ? d.coverImageUrl : existing.coverImageUrl,
          websiteUrl: d.websiteUrl !== undefined ? d.websiteUrl : existing.websiteUrl,
          developmentStatus: d.developmentStatus ?? existing.developmentStatus,
          publicationStatus: d.publicationStatus ?? existing.publicationStatus,
          featured: d.featured ?? existing.featured,
          displayOrder: d.displayOrder ?? existing.displayOrder,
          seoTitle: d.seoTitle !== undefined ? d.seoTitle : existing.seoTitle,
          metaDescription:
            d.metaDescription !== undefined ? d.metaDescription : existing.metaDescription,
          ogImageUrl: d.ogImageUrl !== undefined ? d.ogImageUrl : existing.ogImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, id))
        .returning();

      if (nextSlug !== existing.slug) {
        if (existing.publicationStatus === 'published' || updated.publicationStatus === 'published') {
          await recordSlugRedirect(db, 'project', id, existing.slug, nextSlug);
        } else {
          await clearSlugRedirect(db, 'project', nextSlug);
        }
      }

      let gallery;
      if (d.gallery !== undefined) {
        gallery = await replaceGallery(db, id, d.gallery);
      } else {
        gallery = (await loadGalleriesMap(db, [id])).get(id) ?? [];
      }

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action:
          updated.publicationStatus !== existing.publicationStatus &&
          updated.publicationStatus === 'published'
            ? 'project.published'
            : updated.publicationStatus !== existing.publicationStatus
              ? 'project.publication_changed'
              : 'project.updated',
        resourceType: 'projects',
        resourceId: id,
        metadata: { slug: updated.slug, publicationStatus: updated.publicationStatus },
        ipAddress: clientIp,
      });

      return { status: 200, body: { project: { ...updated, gallery } } };
    }

    if (method === 'DELETE') {
      if (!hasPermission(staff.role, 'projects:delete')) return deny('projects:delete');
      const [deleted] = await db
        .delete(projects)
        .where(eq(projects.id, id))
        .returning({ id: projects.id, slug: projects.slug });
      if (!deleted) return { status: 404, body: { error: 'Project not found.' } };

      await deleteRedirectsForEntity(db, 'project', id);

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'project.deleted',
        resourceType: 'projects',
        resourceId: id,
        metadata: { slug: deleted.slug },
        ipAddress: clientIp,
      });

      return { status: 200, body: { deleted: true } };
    }
  }

  return null;
}
