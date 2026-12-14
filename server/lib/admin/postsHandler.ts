import { and, count, desc, eq, ilike, inArray, or, asc } from 'drizzle-orm';
import { z } from 'zod';
import type { AppDatabase } from '../../db/index.js';
import {
  blogCategories,
  blogPosts,
  blogPostTags,
  blogTags,
  postRevisions,
  users,
} from '../../db/schema.js';
import type { StaffUser } from '../auth.js';
import type { HandlerResponse } from '../contactHandler.js';
import { hasPermission, writeAuditLog, type Permission } from '../rbac.js';
import { publishDueScheduledPosts } from '../scheduler.js';
import { isSafeUrl, sanitizeEditorialHtml, slugify } from '../sanitize.js';
import {
  clearSlugRedirect,
  deleteRedirectsForEntity,
  recordSlugRedirect,
} from '../slugRedirects.js';

const POST_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;

const optionalSafeUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .nullable()
  .refine((v) => !v || isSafeUrl(v), { message: 'URL must start with https://, http://, or /' });

const basePostFields = {
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().max(800),
  contentHtml: z.string().max(250_000),
  contentJson: z.unknown().optional(),
  featuredImageUrl: optionalSafeUrl,
  featuredImageAlt: z.string().trim().max(300).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(60)).max(25).optional(),
  status: z.enum(POST_STATUSES),
  scheduledFor: z.string().datetime().optional().nullable(),
  seoTitle: z.string().trim().max(180).optional().nullable(),
  metaDescription: z.string().trim().max(400).optional().nullable(),
  canonicalUrl: optionalSafeUrl,
  focusKeyword: z.string().trim().max(120).optional().nullable(),
  ogTitle: z.string().trim().max(180).optional().nullable(),
  ogDescription: z.string().trim().max(400).optional().nullable(),
  ogImageUrl: optionalSafeUrl,
  noIndex: z.boolean(),
  sourceUrl: optionalSafeUrl,
  changeNote: z.string().trim().max(200).optional(),
};

const createPostSchema = z.object({
  ...basePostFields,
  excerpt: basePostFields.excerpt.default(''),
  contentHtml: basePostFields.contentHtml.default(''),
  status: basePostFields.status.default('draft'),
  noIndex: basePostFields.noIndex.default(false),
});

const updatePostSchema = z.object({
  title: basePostFields.title.optional(),
  slug: basePostFields.slug,
  excerpt: basePostFields.excerpt.optional(),
  contentHtml: basePostFields.contentHtml.optional(),
  contentJson: basePostFields.contentJson,
  featuredImageUrl: basePostFields.featuredImageUrl,
  featuredImageAlt: basePostFields.featuredImageAlt,
  categoryId: basePostFields.categoryId,
  tags: basePostFields.tags,
  status: basePostFields.status.optional(),
  scheduledFor: basePostFields.scheduledFor,
  seoTitle: basePostFields.seoTitle,
  metaDescription: basePostFields.metaDescription,
  canonicalUrl: basePostFields.canonicalUrl,
  focusKeyword: basePostFields.focusKeyword,
  ogTitle: basePostFields.ogTitle,
  ogDescription: basePostFields.ogDescription,
  ogImageUrl: basePostFields.ogImageUrl,
  noIndex: basePostFields.noIndex.optional(),
  sourceUrl: basePostFields.sourceUrl,
  changeNote: basePostFields.changeNote,
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(100).optional(),
  description: z.string().trim().max(400).optional(),
  displayOrder: z.number().int().min(0).max(999).optional(),
});

const tagSchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: z.string().trim().max(80).optional(),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function deny(perm: Permission): HandlerResponse {
  return { status: 403, body: { error: `Forbidden: missing permission (${perm}).` } };
}

async function syncPostTags(db: AppDatabase, postId: string, rawTags: string[]) {
  await db.delete(blogPostTags).where(eq(blogPostTags.postId, postId));
  const uniqueNames = Array.from(
    new Set(rawTags.map((t) => t.trim()).filter((t) => t.length > 0))
  ).slice(0, 25);

  if (uniqueNames.length === 0) return [];

  const linked: Array<{ id: string; name: string; slug: string }> = [];
  for (const name of uniqueNames) {
    const slug = slugify(name);
    if (!slug) continue;
    await db
      .insert(blogTags)
      .values({ name, slug })
      .onConflictDoNothing({ target: blogTags.slug });
    const [tag] = await db
      .select({ id: blogTags.id, name: blogTags.name, slug: blogTags.slug })
      .from(blogTags)
      .where(eq(blogTags.slug, slug))
      .limit(1);
    if (tag) {
      await db
        .insert(blogPostTags)
        .values({ postId, tagId: tag.id })
        .onConflictDoNothing();
      linked.push(tag);
    }
  }
  return linked;
}

async function loadTagsByPostIds(db: AppDatabase, postIds: string[]) {
  if (postIds.length === 0) return new Map<string, Array<{ id: string; name: string; slug: string }>>();
  const rows = await db
    .select({
      postId: blogPostTags.postId,
      id: blogTags.id,
      name: blogTags.name,
      slug: blogTags.slug,
    })
    .from(blogPostTags)
    .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
    .where(inArray(blogPostTags.postId, postIds));

  const map = new Map<string, Array<{ id: string; name: string; slug: string }>>();
  for (const row of rows) {
    const arr = map.get(row.postId) ?? [];
    arr.push({ id: row.id, name: row.name, slug: row.slug });
    map.set(row.postId, arr);
  }
  return map;
}

export async function handlePostsRoutes(params: {
  db: AppDatabase;
  staff: StaffUser;
  method: string;
  cleanPath: string;
  query?: Record<string, string | string[] | undefined>;
  body: unknown;
  clientIp: string;
}): Promise<HandlerResponse | null> {
  const { db, staff, method, cleanPath, query, body, clientIp } = params;

  // ---------------------------------------------------------------------------
  // Categories
  // ---------------------------------------------------------------------------
  if (cleanPath === '/categories' && method === 'GET') {
    if (!hasPermission(staff.role, 'posts:read')) return deny('posts:read');
    const cats = await db
      .select()
      .from(blogCategories)
      .orderBy(asc(blogCategories.displayOrder), asc(blogCategories.name));

    const countRows = await db
      .select({ categoryId: blogPosts.categoryId, total: count() })
      .from(blogPosts)
      .groupBy(blogPosts.categoryId);
    const counts = new Map<string, number>();
    for (const row of countRows) {
      if (row.categoryId) counts.set(row.categoryId, Number(row.total));
    }

    return {
      status: 200,
      body: {
        categories: cats.map((c) => ({ ...c, postCount: counts.get(c.id) ?? 0 })),
      },
    };
  }

  if (cleanPath === '/categories' && method === 'POST') {
    if (!hasPermission(staff.role, 'categories:manage')) return deny('categories:manage');
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid category.' } };
    }
    const slug = slugify(parsed.data.slug || parsed.data.name);
    if (!slug) return { status: 400, body: { error: 'Valid category slug is required.' } };

    const [dup] = await db
      .select({ id: blogCategories.id })
      .from(blogCategories)
      .where(eq(blogCategories.slug, slug))
      .limit(1);
    if (dup) return { status: 409, body: { error: 'Category slug already exists.' } };

    const [created] = await db
      .insert(blogCategories)
      .values({
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? '',
        displayOrder: parsed.data.displayOrder ?? 0,
      })
      .returning();

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'category.created',
      resourceType: 'blog_categories',
      resourceId: created.id,
      metadata: { name: created.name, slug: created.slug },
      ipAddress: clientIp,
    });

    return { status: 201, body: { category: { ...created, postCount: 0 } } };
  }

  if (cleanPath.startsWith('/categories/') && method === 'PATCH') {
    if (!hasPermission(staff.role, 'categories:manage')) return deny('categories:manage');
    const id = cleanPath.slice('/categories/'.length).trim();
    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid update.' } };
    }

    const [existing] = await db
      .select()
      .from(blogCategories)
      .where(eq(blogCategories.id, id))
      .limit(1);
    if (!existing) return { status: 404, body: { error: 'Category not found.' } };

    const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : existing.slug;
    if (nextSlug !== existing.slug) {
      const [dup] = await db
        .select({ id: blogCategories.id })
        .from(blogCategories)
        .where(eq(blogCategories.slug, nextSlug))
        .limit(1);
      if (dup) return { status: 409, body: { error: 'Category slug already exists.' } };
    }

    const [updated] = await db
      .update(blogCategories)
      .set({
        name: parsed.data.name ?? existing.name,
        slug: nextSlug,
        description: parsed.data.description ?? existing.description,
        displayOrder: parsed.data.displayOrder ?? existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(blogCategories.id, id))
      .returning();

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'category.updated',
      resourceType: 'blog_categories',
      resourceId: id,
      metadata: { slug: updated.slug },
      ipAddress: clientIp,
    });

    return { status: 200, body: { category: updated } };
  }

  if (cleanPath.startsWith('/categories/') && method === 'DELETE') {
    if (!hasPermission(staff.role, 'categories:manage')) return deny('categories:manage');
    const id = cleanPath.slice('/categories/'.length).trim();
    const [deleted] = await db
      .delete(blogCategories)
      .where(eq(blogCategories.id, id))
      .returning({ id: blogCategories.id, name: blogCategories.name });
    if (!deleted) return { status: 404, body: { error: 'Category not found.' } };

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'category.deleted',
      resourceType: 'blog_categories',
      resourceId: id,
      metadata: { name: deleted.name },
      ipAddress: clientIp,
    });

    return { status: 200, body: { deleted: true } };
  }

  // ---------------------------------------------------------------------------
  // Tags
  // ---------------------------------------------------------------------------
  if (cleanPath === '/tags' && method === 'GET') {
    if (!hasPermission(staff.role, 'posts:read')) return deny('posts:read');
    const tags = await db.select().from(blogTags).orderBy(asc(blogTags.name));
    return { status: 200, body: { tags } };
  }

  if (cleanPath === '/tags' && method === 'POST') {
    if (!hasPermission(staff.role, 'categories:manage')) return deny('categories:manage');
    const parsed = tagSchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid tag.' } };
    }
    const slug = slugify(parsed.data.slug || parsed.data.name);
    if (!slug) return { status: 400, body: { error: 'Valid tag slug is required.' } };

    await db
      .insert(blogTags)
      .values({ name: parsed.data.name, slug })
      .onConflictDoNothing({ target: blogTags.slug });
    const [tag] = await db.select().from(blogTags).where(eq(blogTags.slug, slug)).limit(1);
    return { status: 201, body: { tag } };
  }

  if (cleanPath.startsWith('/tags/') && method === 'DELETE') {
    if (!hasPermission(staff.role, 'categories:manage')) return deny('categories:manage');
    const id = cleanPath.slice('/tags/'.length).trim();
    const [deleted] = await db.delete(blogTags).where(eq(blogTags.id, id)).returning();
    if (!deleted) return { status: 404, body: { error: 'Tag not found.' } };
    return { status: 200, body: { deleted: true } };
  }

  // ---------------------------------------------------------------------------
  // Posts
  // ---------------------------------------------------------------------------
  if (cleanPath === '/posts' && method === 'GET') {
    if (!hasPermission(staff.role, 'posts:read')) return deny('posts:read');
    await publishDueScheduledPosts(db).catch(() => []);

    const q = firstQuery(query?.q).trim();
    const statusFilter = firstQuery(query?.status).trim();
    const categoryId = firstQuery(query?.categoryId).trim();
    const page = Math.max(1, Number(firstQuery(query?.page)) || 1);
    const limit = Math.min(50, Math.max(1, Number(firstQuery(query?.limit)) || 20));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(blogPosts.title, `%${q}%`),
          ilike(blogPosts.slug, `%${q}%`),
          ilike(blogPosts.excerpt, `%${q}%`)
        )
      );
    }
    if ((POST_STATUSES as readonly string[]).includes(statusFilter)) {
      conditions.push(eq(blogPosts.status, statusFilter));
    }
    if (categoryId) {
      conditions.push(eq(blogPosts.categoryId, categoryId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [rows, [totalRow]] = await Promise.all([
      db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          contentHtml: blogPosts.contentHtml,
          featuredImageUrl: blogPosts.featuredImageUrl,
          featuredImageAlt: blogPosts.featuredImageAlt,
          authorId: blogPosts.authorId,
          authorName: users.name,
          categoryId: blogPosts.categoryId,
          categoryName: blogCategories.name,
          status: blogPosts.status,
          publishedAt: blogPosts.publishedAt,
          scheduledFor: blogPosts.scheduledFor,
          seoTitle: blogPosts.seoTitle,
          metaDescription: blogPosts.metaDescription,
          canonicalUrl: blogPosts.canonicalUrl,
          focusKeyword: blogPosts.focusKeyword,
          ogTitle: blogPosts.ogTitle,
          ogDescription: blogPosts.ogDescription,
          ogImageUrl: blogPosts.ogImageUrl,
          noIndex: blogPosts.noIndex,
          sourceUrl: blogPosts.sourceUrl,
          createdAt: blogPosts.createdAt,
          updatedAt: blogPosts.updatedAt,
        })
        .from(blogPosts)
        .leftJoin(users, eq(blogPosts.authorId, users.id))
        .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
        .where(whereClause)
        .orderBy(desc(blogPosts.updatedAt))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(blogPosts).where(whereClause),
    ]);

    const tagsMap = await loadTagsByPostIds(
      db,
      rows.map((r) => r.id)
    );

    return {
      status: 200,
      body: {
        posts: rows.map((r) => ({ ...r, tags: tagsMap.get(r.id) ?? [] })),
        page,
        limit,
        total: Number(totalRow?.value ?? 0),
      },
    };
  }

  if (cleanPath === '/posts' && method === 'POST') {
    if (!hasPermission(staff.role, 'posts:write')) return deny('posts:write');
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid post payload.' } };
    }

    const d = parsed.data;
    if ((d.status === 'published' || d.status === 'scheduled') && !hasPermission(staff.role, 'posts:publish')) {
      return deny('posts:publish');
    }

    const slug = slugify(d.slug || d.title);
    if (!slug) return { status: 400, body: { error: 'Valid article slug is required.' } };

    const [dup] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1);
    if (dup) return { status: 409, body: { error: 'An article with this slug already exists.' } };

    let scheduledDate: Date | null = null;
    if (d.status === 'scheduled') {
      if (!d.scheduledFor) {
        return { status: 400, body: { error: 'scheduledFor timestamp is required for scheduled posts.' } };
      }
      scheduledDate = new Date(d.scheduledFor);
    }

    const cleanHtml = sanitizeEditorialHtml(d.contentHtml);
    const now = new Date();
    const publishedAt = d.status === 'published' ? now : null;

    const [created] = await db
      .insert(blogPosts)
      .values({
        title: d.title,
        slug,
        excerpt: d.excerpt,
        contentHtml: cleanHtml,
        contentJson: d.contentJson ?? null,
        featuredImageUrl: d.featuredImageUrl ?? null,
        featuredImageAlt: d.featuredImageAlt ?? null,
        authorId: staff.id,
        categoryId: d.categoryId ?? null,
        status: d.status,
        publishedAt,
        scheduledFor: scheduledDate,
        seoTitle: d.seoTitle ?? null,
        metaDescription: d.metaDescription ?? null,
        canonicalUrl: d.canonicalUrl ?? null,
        focusKeyword: d.focusKeyword ?? null,
        ogTitle: d.ogTitle ?? null,
        ogDescription: d.ogDescription ?? null,
        ogImageUrl: d.ogImageUrl ?? null,
        noIndex: d.noIndex,
        sourceUrl: d.sourceUrl ?? null,
      })
      .returning();

    await clearSlugRedirect(db, 'post', created.slug);

    const tags = await syncPostTags(db, created.id, d.tags ?? []);

    await db.insert(postRevisions).values({
      postId: created.id,
      editorId: staff.id,
      title: created.title,
      excerpt: created.excerpt,
      contentHtml: created.contentHtml,
      contentJson: created.contentJson,
      status: created.status,
      changeNote: d.changeNote || 'Initial draft created',
    });

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'post.created',
      resourceType: 'blog_posts',
      resourceId: created.id,
      metadata: { slug: created.slug, status: created.status },
      ipAddress: clientIp,
    });

    return { status: 201, body: { post: { ...created, tags } } };
  }

  // Restore revision: POST /posts/:id/restore/:revisionId
  const restoreMatch = cleanPath.match(/^\/posts\/([^/]+)\/restore\/([^/]+)$/);
  if (restoreMatch && method === 'POST') {
    if (!hasPermission(staff.role, 'posts:write')) return deny('posts:write');
    const [, postId, revisionId] = restoreMatch;

    const [rev] = await db
      .select()
      .from(postRevisions)
      .where(and(eq(postRevisions.id, revisionId), eq(postRevisions.postId, postId)))
      .limit(1);
    if (!rev) return { status: 404, body: { error: 'Revision not found.' } };

    const safeHtml = sanitizeEditorialHtml(rev.contentHtml);
    const [updated] = await db
      .update(blogPosts)
      .set({
        title: rev.title,
        excerpt: rev.excerpt,
        contentHtml: safeHtml,
        contentJson: rev.contentJson,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, postId))
      .returning();

    if (!updated) return { status: 404, body: { error: 'Post not found.' } };

    await db.insert(postRevisions).values({
      postId,
      editorId: staff.id,
      title: updated.title,
      excerpt: updated.excerpt,
      contentHtml: safeHtml,
      contentJson: updated.contentJson,
      status: updated.status,
      changeNote: `Restored revision ${revisionId.slice(0, 8)}`,
    });

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'post.revision_restored',
      resourceType: 'blog_posts',
      resourceId: postId,
      metadata: { revisionId },
      ipAddress: clientIp,
    });

    return { status: 200, body: { post: updated } };
  }

  if (cleanPath.startsWith('/posts/')) {
    const id = cleanPath.slice('/posts/'.length).trim();

    if (method === 'GET') {
      if (!hasPermission(staff.role, 'posts:read')) return deny('posts:read');
      const [post] = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          contentHtml: blogPosts.contentHtml,
          contentJson: blogPosts.contentJson,
          featuredImageUrl: blogPosts.featuredImageUrl,
          featuredImageAlt: blogPosts.featuredImageAlt,
          authorId: blogPosts.authorId,
          authorName: users.name,
          categoryId: blogPosts.categoryId,
          categoryName: blogCategories.name,
          status: blogPosts.status,
          publishedAt: blogPosts.publishedAt,
          scheduledFor: blogPosts.scheduledFor,
          seoTitle: blogPosts.seoTitle,
          metaDescription: blogPosts.metaDescription,
          canonicalUrl: blogPosts.canonicalUrl,
          focusKeyword: blogPosts.focusKeyword,
          ogTitle: blogPosts.ogTitle,
          ogDescription: blogPosts.ogDescription,
          ogImageUrl: blogPosts.ogImageUrl,
          noIndex: blogPosts.noIndex,
          sourceUrl: blogPosts.sourceUrl,
          createdAt: blogPosts.createdAt,
          updatedAt: blogPosts.updatedAt,
        })
        .from(blogPosts)
        .leftJoin(users, eq(blogPosts.authorId, users.id))
        .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
        .where(eq(blogPosts.id, id))
        .limit(1);

      if (!post) return { status: 404, body: { error: 'Article not found.' } };

      const [tagsMap, revisions] = await Promise.all([
        loadTagsByPostIds(db, [post.id]),
        db
          .select({
            id: postRevisions.id,
            title: postRevisions.title,
            status: postRevisions.status,
            changeNote: postRevisions.changeNote,
            createdAt: postRevisions.createdAt,
            editorName: users.name,
          })
          .from(postRevisions)
          .leftJoin(users, eq(postRevisions.editorId, users.id))
          .where(eq(postRevisions.postId, post.id))
          .orderBy(desc(postRevisions.createdAt))
          .limit(30),
      ]);

      return {
        status: 200,
        body: {
          post: { ...post, tags: tagsMap.get(post.id) ?? [] },
          revisions,
        },
      };
    }

    if (method === 'PATCH') {
      if (!hasPermission(staff.role, 'posts:write')) return deny('posts:write');
      const parsed = updatePostSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid update payload.' } };
      }

      const [existing] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.id, id))
        .limit(1);
      if (!existing) return { status: 404, body: { error: 'Article not found.' } };

      const d = parsed.data;
      const touchingPublishState =
        d.status !== undefined && d.status !== existing.status &&
        (d.status === 'published' ||
          d.status === 'scheduled' ||
          existing.status === 'published' ||
          existing.status === 'scheduled');

      if (touchingPublishState && !hasPermission(staff.role, 'posts:publish')) {
        return deny('posts:publish');
      }

      const nextSlug = d.slug ? slugify(d.slug) : existing.slug;
      if (nextSlug !== existing.slug) {
        const [dup] = await db
          .select({ id: blogPosts.id })
          .from(blogPosts)
          .where(eq(blogPosts.slug, nextSlug))
          .limit(1);
        if (dup) return { status: 409, body: { error: 'An article with this slug already exists.' } };
      }

      const nextStatus = d.status ?? existing.status;
      let nextScheduled = existing.scheduledFor;
      if (d.scheduledFor !== undefined) {
        nextScheduled = d.scheduledFor ? new Date(d.scheduledFor) : null;
      }
      if (nextStatus === 'scheduled' && !nextScheduled) {
        return { status: 400, body: { error: 'scheduledFor timestamp is required for scheduled posts.' } };
      }

      const nextHtml =
        d.contentHtml !== undefined ? sanitizeEditorialHtml(d.contentHtml) : existing.contentHtml;
      const nextTitle = d.title ?? existing.title;
      const nextExcerpt = d.excerpt ?? existing.excerpt;
      const now = new Date();
      let nextPublishedAt = existing.publishedAt;
      if (nextStatus === 'published' && !nextPublishedAt) {
        nextPublishedAt = now;
      }

      const [updated] = await db
        .update(blogPosts)
        .set({
          title: nextTitle,
          slug: nextSlug,
          excerpt: nextExcerpt,
          contentHtml: nextHtml,
          contentJson: d.contentJson !== undefined ? d.contentJson : existing.contentJson,
          featuredImageUrl:
            d.featuredImageUrl !== undefined ? d.featuredImageUrl : existing.featuredImageUrl,
          featuredImageAlt:
            d.featuredImageAlt !== undefined ? d.featuredImageAlt : existing.featuredImageAlt,
          categoryId: d.categoryId !== undefined ? d.categoryId : existing.categoryId,
          status: nextStatus,
          publishedAt: nextPublishedAt,
          scheduledFor: nextStatus === 'scheduled' ? nextScheduled : null,
          seoTitle: d.seoTitle !== undefined ? d.seoTitle : existing.seoTitle,
          metaDescription:
            d.metaDescription !== undefined ? d.metaDescription : existing.metaDescription,
          canonicalUrl: d.canonicalUrl !== undefined ? d.canonicalUrl : existing.canonicalUrl,
          focusKeyword: d.focusKeyword !== undefined ? d.focusKeyword : existing.focusKeyword,
          ogTitle: d.ogTitle !== undefined ? d.ogTitle : existing.ogTitle,
          ogDescription:
            d.ogDescription !== undefined ? d.ogDescription : existing.ogDescription,
          ogImageUrl: d.ogImageUrl !== undefined ? d.ogImageUrl : existing.ogImageUrl,
          noIndex: d.noIndex !== undefined ? d.noIndex : existing.noIndex,
          sourceUrl: d.sourceUrl !== undefined ? d.sourceUrl : existing.sourceUrl,
          updatedAt: now,
        })
        .where(eq(blogPosts.id, id))
        .returning();

      if (nextSlug !== existing.slug) {
        if (existing.status === 'published' || nextStatus === 'published') {
          await recordSlugRedirect(db, 'post', id, existing.slug, nextSlug);
        } else {
          await clearSlugRedirect(db, 'post', nextSlug);
        }
      }

      let tags;
      if (d.tags !== undefined) {
        tags = await syncPostTags(db, id, d.tags);
      } else {
        tags = (await loadTagsByPostIds(db, [id])).get(id) ?? [];
      }

      const contentChanged =
        nextTitle !== existing.title ||
        nextExcerpt !== existing.excerpt ||
        nextHtml !== existing.contentHtml ||
        nextStatus !== existing.status;

      if (contentChanged) {
        await db.insert(postRevisions).values({
          postId: id,
          editorId: staff.id,
          title: updated.title,
          excerpt: updated.excerpt,
          contentHtml: updated.contentHtml,
          contentJson: updated.contentJson,
          status: updated.status,
          changeNote: d.changeNote || `Updated (${updated.status})`,
        });
      }

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action:
          nextStatus !== existing.status && nextStatus === 'published'
            ? 'post.published'
            : nextStatus !== existing.status && existing.status === 'published'
              ? 'post.unpublished'
              : 'post.updated',
        resourceType: 'blog_posts',
        resourceId: id,
        metadata: { slug: updated.slug, status: updated.status },
        ipAddress: clientIp,
      });

      return { status: 200, body: { post: { ...updated, tags } } };
    }

    if (method === 'DELETE') {
      if (!hasPermission(staff.role, 'posts:delete')) return deny('posts:delete');
      const [deleted] = await db
        .delete(blogPosts)
        .where(eq(blogPosts.id, id))
        .returning({ id: blogPosts.id, slug: blogPosts.slug });
      if (!deleted) return { status: 404, body: { error: 'Article not found.' } };

      await deleteRedirectsForEntity(db, 'post', id);

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'post.deleted',
        resourceType: 'blog_posts',
        resourceId: id,
        metadata: { slug: deleted.slug },
        ipAddress: clientIp,
      });

      return { status: 200, body: { deleted: true } };
    }
  }

  return null;
}
