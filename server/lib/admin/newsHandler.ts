import { and, count, desc, eq, ilike, or } from 'drizzle-orm';
import { z } from 'zod';
import type { AppDatabase } from '../../db/index.js';
import { blogPosts, newsImports, newsSources, postRevisions, users } from '../../db/schema.js';
import type { HandlerResponse } from '../contactHandler.js';
import { hasPermission, writeAuditLog, type Permission } from '../rbac.js';
import {
  assertSafeFeedUrl,
  canonicalizeNewsUrl,
  computeNewsContentHash,
  FeedValidationError,
  fetchAndParseFeed,
} from '../rssParser.js';
import { sanitizeEditorialHtml, slugify } from '../sanitize.js';

export interface NewsRouteContext {
  db: AppDatabase;
  staff: { id: string; email: string; role: string };
  method: string;
  cleanPath: string;
  query?: Record<string, string | string[] | undefined>;
  body: unknown;
  clientIp: string;
}

const createSourceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.string().trim().default('rss'),
  feedUrl: z.string().trim().url().max(600),
  websiteUrl: z.string().trim().url().max(400).nullable().optional(),
  licenseNotes: z.string().trim().max(500).optional(),
  attributionRequired: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const patchSourceSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  licenseNotes: z.string().trim().max(500).optional(),
  attributionRequired: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const manualImportSchema = z.object({
  sourceId: z.string().uuid().nullable().optional(),
  sourceUrl: z.string().trim().url().max(600),
  title: z.string().trim().min(3).max(240),
  rawExcerpt: z.string().trim().max(2000).optional(),
  summary: z.string().trim().max(2000).optional(),
  aiSummary: z.string().trim().max(2000).nullable().optional(),
  authorName: z.string().trim().max(120).nullable().optional(),
  publishedAt: z.string().datetime().nullable().optional(),
});

const reviewImportSchema = z.object({
  reviewStatus: z.enum(['pending', 'approved', 'rejected', 'duplicate']).optional(),
  summary: z.string().trim().max(2000).optional(),
  aiSummary: z.string().trim().max(2000).nullable().optional(),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function forbidden(permission: Permission): HandlerResponse {
  return { status: 403, body: { error: `Forbidden: missing required permission (${permission}).` } };
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function handleNewsRoutes(ctx: NewsRouteContext): Promise<HandlerResponse | null> {
  const { db, staff, method, cleanPath, query, body, clientIp } = ctx;

  if (cleanPath !== '/news' && !cleanPath.startsWith('/news/')) {
    return null;
  }

  const requirePerm = (perm: Permission): HandlerResponse | null => {
    if (!hasPermission(staff.role, perm)) return forbidden(perm);
    return null;
  };

  try {
    // GET /api/admin/news/sources
    if (cleanPath === '/news/sources' && method === 'GET') {
      const denied = requirePerm('news:read');
      if (denied) return denied;

      const rows = await db
        .select()
        .from(newsSources)
        .orderBy(desc(newsSources.createdAt));

      const importCounts = await db
        .select({ sourceId: newsImports.sourceId, value: count() })
        .from(newsImports)
        .groupBy(newsImports.sourceId);

      const countMap = new Map(
        importCounts
          .filter((r) => Boolean(r.sourceId))
          .map((r) => [r.sourceId as string, Number(r.value)])
      );

      return {
        status: 200,
        body: {
          sources: rows.map((s) => ({ ...s, importCount: countMap.get(s.id) ?? 0 })),
        },
      };
    }

    // POST /api/admin/news/sources
    if (cleanPath === '/news/sources' && method === 'POST') {
      const denied = requirePerm('news:manage');
      if (denied) return denied;

      const parsed = createSourceSchema.safeParse(body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: parsed.error.issues[0]?.message || 'Invalid RSS source payload.' },
        };
      }

      if (parsed.data.type.toLowerCase() !== 'rss') {
        return {
          status: 400,
          body: {
            error:
              'External paid news APIs are disabled in this phase. Only verified RSS/Atom feeds (type: "rss") are permitted.',
          },
        };
      }

      await assertSafeFeedUrl(parsed.data.feedUrl, { requireHttps: true });
      if (parsed.data.websiteUrl) {
        await assertSafeFeedUrl(parsed.data.websiteUrl, { requireHttps: false, skipDns: true });
      }

      const [existing] = await db
        .select({ id: newsSources.id })
        .from(newsSources)
        .where(eq(newsSources.feedUrl, parsed.data.feedUrl))
        .limit(1);

      if (existing) {
        return { status: 409, body: { error: 'This RSS feed URL is already registered.' } };
      }

      const [created] = await db
        .insert(newsSources)
        .values({
          name: parsed.data.name,
          type: 'rss',
          feedUrl: parsed.data.feedUrl,
          websiteUrl: parsed.data.websiteUrl ?? null,
          licenseNotes: parsed.data.licenseNotes ?? '',
          attributionRequired: parsed.data.attributionRequired ?? true,
          isActive: parsed.data.isActive ?? true,
        })
        .returning();

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.source_created',
        resourceType: 'news_sources',
        resourceId: created.id,
        metadata: { name: created.name, feedUrl: created.feedUrl },
        ipAddress: clientIp,
      });

      return { status: 201, body: { source: { ...created, importCount: 0 } } };
    }

    // PATCH /api/admin/news/sources/:id
    if (cleanPath.startsWith('/news/sources/') && !cleanPath.endsWith('/fetch') && method === 'PATCH') {
      const denied = requirePerm('news:manage');
      if (denied) return denied;

      const sourceId = cleanPath.slice('/news/sources/'.length).trim();
      const parsed = patchSourceSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: 'Invalid source update payload.' } };
      }

      const updates: Partial<typeof newsSources.$inferInsert> = { updatedAt: new Date() };
      if (parsed.data.name !== undefined) updates.name = parsed.data.name;
      if (parsed.data.licenseNotes !== undefined) updates.licenseNotes = parsed.data.licenseNotes;
      if (parsed.data.attributionRequired !== undefined) {
        updates.attributionRequired = parsed.data.attributionRequired;
      }
      if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;

      const [updated] = await db
        .update(newsSources)
        .set(updates)
        .where(eq(newsSources.id, sourceId))
        .returning();

      if (!updated) return { status: 404, body: { error: 'News source not found.' } };

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.source_updated',
        resourceType: 'news_sources',
        resourceId: updated.id,
        ipAddress: clientIp,
      });

      return { status: 200, body: { source: updated } };
    }

    // DELETE /api/admin/news/sources/:id
    if (cleanPath.startsWith('/news/sources/') && !cleanPath.endsWith('/fetch') && method === 'DELETE') {
      const denied = requirePerm('news:manage');
      if (denied) return denied;

      const sourceId = cleanPath.slice('/news/sources/'.length).trim();
      const [deleted] = await db
        .delete(newsSources)
        .where(eq(newsSources.id, sourceId))
        .returning({ id: newsSources.id, name: newsSources.name });

      if (!deleted) return { status: 404, body: { error: 'News source not found.' } };

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.source_deleted',
        resourceType: 'news_sources',
        resourceId: deleted.id,
        metadata: { name: deleted.name },
        ipAddress: clientIp,
      });

      return { status: 200, body: { deleted: true } };
    }

    // POST /api/admin/news/sources/:id/fetch
    if (cleanPath.startsWith('/news/sources/') && cleanPath.endsWith('/fetch') && method === 'POST') {
      const denied = requirePerm('news:manage');
      if (denied) return denied;

      const sourceId = cleanPath.slice('/news/sources/'.length, -'/fetch'.length).trim();
      const [source] = await db
        .select()
        .from(newsSources)
        .where(eq(newsSources.id, sourceId))
        .limit(1);

      if (!source) return { status: 404, body: { error: 'News source not found.' } };
      if (!source.isActive) {
        return { status: 400, body: { error: 'Enable this feed source before fetching items.' } };
      }

      const items = await fetchAndParseFeed(source.feedUrl);
      let importedCount = 0;
      let duplicateCount = 0;

      for (const item of items) {
        const contentHash = computeNewsContentHash(item.title, item.sourceUrl);
        const [dup] = await db
          .select({ id: newsImports.id })
          .from(newsImports)
          .where(
            or(
              eq(newsImports.sourceUrl, item.sourceUrl),
              eq(newsImports.contentHash, contentHash)
            )
          )
          .limit(1);

        if (dup) {
          duplicateCount += 1;
          continue;
        }

        // Imported items NEVER publish automatically; they always enter the editorial review queue as pending.
        await db.insert(newsImports).values({
          sourceId: source.id,
          externalId: item.externalId,
          sourceUrl: item.sourceUrl,
          contentHash,
          title: item.title,
          summary: item.rawExcerpt,
          rawExcerpt: item.rawExcerpt,
          authorName: item.authorName,
          publishedAt: item.publishedAt,
          reviewStatus: 'pending',
        });
        importedCount += 1;
      }

      await db
        .update(newsSources)
        .set({ lastFetchedAt: new Date(), updatedAt: new Date() })
        .where(eq(newsSources.id, source.id));

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.source_fetched',
        resourceType: 'news_sources',
        resourceId: source.id,
        metadata: { scanned: items.length, importedCount, duplicateCount },
        ipAddress: clientIp,
      });

      return {
        status: 200,
        body: { scanned: items.length, importedCount, duplicateCount },
      };
    }

    // GET /api/admin/news/imports
    if (cleanPath === '/news/imports' && method === 'GET') {
      const denied = requirePerm('news:read');
      if (denied) return denied;

      const status = firstQuery(query?.status).trim();
      const sourceId = firstQuery(query?.sourceId).trim();
      const q = firstQuery(query?.q).trim();
      const page = Math.max(1, Number(firstQuery(query?.page)) || 1);
      const limit = Math.min(40, Math.max(1, Number(firstQuery(query?.limit)) || 15));
      const offset = (page - 1) * limit;

      const conditions = [];
      if (status && status !== 'all') conditions.push(eq(newsImports.reviewStatus, status));
      if (sourceId) conditions.push(eq(newsImports.sourceId, sourceId));
      if (q) {
        conditions.push(
          or(ilike(newsImports.title, `%${q}%`), ilike(newsImports.summary, `%${q}%`))
        );
      }
      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [rows, [totalRow]] = await Promise.all([
        db
          .select({
            id: newsImports.id,
            sourceId: newsImports.sourceId,
            sourceName: newsSources.name,
            attributionRequired: newsSources.attributionRequired,
            licenseNotes: newsSources.licenseNotes,
            sourceUrl: newsImports.sourceUrl,
            contentHash: newsImports.contentHash,
            title: newsImports.title,
            summary: newsImports.summary,
            aiSummary: newsImports.aiSummary,
            rawExcerpt: newsImports.rawExcerpt,
            authorName: newsImports.authorName,
            publishedAt: newsImports.publishedAt,
            reviewStatus: newsImports.reviewStatus,
            convertedPostId: newsImports.convertedPostId,
            reviewedById: newsImports.reviewedById,
            reviewerName: users.name,
            reviewedAt: newsImports.reviewedAt,
            createdAt: newsImports.createdAt,
          })
          .from(newsImports)
          .leftJoin(newsSources, eq(newsImports.sourceId, newsSources.id))
          .leftJoin(users, eq(newsImports.reviewedById, users.id))
          .where(whereClause)
          .orderBy(desc(newsImports.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(newsImports).where(whereClause),
      ]);

      return {
        status: 200,
        body: {
          imports: rows,
          page,
          limit,
          total: Number(totalRow?.value ?? 0),
        },
      };
    }

    // POST /api/admin/news/imports/manual
    if (cleanPath === '/news/imports/manual' && method === 'POST') {
      const denied = requirePerm('news:review');
      if (denied) return denied;

      const parsed = manualImportSchema.safeParse(body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: parsed.error.issues[0]?.message || 'Invalid news import payload.' },
        };
      }

      await assertSafeFeedUrl(parsed.data.sourceUrl, { requireHttps: false });
      const canonUrl = canonicalizeNewsUrl(parsed.data.sourceUrl);
      const contentHash = computeNewsContentHash(parsed.data.title, canonUrl);

      const [dup] = await db
        .select({ id: newsImports.id, reviewStatus: newsImports.reviewStatus })
        .from(newsImports)
        .where(
          or(eq(newsImports.sourceUrl, canonUrl), eq(newsImports.contentHash, contentHash))
        )
        .limit(1);

      if (dup) {
        return {
          status: 409,
          body: { error: 'Duplicate news item detected (matching URL or content hash).' },
        };
      }

      const [created] = await db
        .insert(newsImports)
        .values({
          sourceId: parsed.data.sourceId ?? null,
          sourceUrl: canonUrl,
          contentHash,
          title: parsed.data.title,
          rawExcerpt: parsed.data.rawExcerpt ?? '',
          summary: parsed.data.summary ?? parsed.data.rawExcerpt ?? '',
          aiSummary: parsed.data.aiSummary ?? null,
          authorName: parsed.data.authorName ?? null,
          publishedAt: parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : null,
          reviewStatus: 'pending',
        })
        .returning();

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.import_queued',
        resourceType: 'news_imports',
        resourceId: created.id,
        metadata: { sourceUrl: created.sourceUrl },
        ipAddress: clientIp,
      });

      return { status: 201, body: { import: created } };
    }

    // POST /api/admin/news/imports/:id/convert -> ALWAYS converts to draft post (never published)
    if (
      cleanPath.startsWith('/news/imports/') &&
      cleanPath.endsWith('/convert') &&
      method === 'POST'
    ) {
      const deniedReview = requirePerm('news:review');
      if (deniedReview) return deniedReview;
      const deniedWrite = requirePerm('posts:write');
      if (deniedWrite) return deniedWrite;

      const importId = cleanPath.slice('/news/imports/'.length, -'/convert'.length).trim();
      const [item] = await db
        .select({
          id: newsImports.id,
          title: newsImports.title,
          summary: newsImports.summary,
          aiSummary: newsImports.aiSummary,
          rawExcerpt: newsImports.rawExcerpt,
          sourceUrl: newsImports.sourceUrl,
          convertedPostId: newsImports.convertedPostId,
          sourceName: newsSources.name,
        })
        .from(newsImports)
        .leftJoin(newsSources, eq(newsImports.sourceId, newsSources.id))
        .where(eq(newsImports.id, importId))
        .limit(1);

      if (!item) return { status: 404, body: { error: 'Imported news item not found.' } };
      if (item.convertedPostId) {
        return {
          status: 409,
          body: { error: 'This item has already been converted into a blog draft.' },
        };
      }

      const baseSlug = slugify(item.title) || `tech-brief-${Date.now()}`;
      let uniqueSlug = baseSlug;
      const [existingSlug] = await db
        .select({ id: blogPosts.id })
        .from(blogPosts)
        .where(eq(blogPosts.slug, uniqueSlug))
        .limit(1);
      if (existingSlug) {
        uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;
      }

      const summaryText = (item.aiSummary || item.summary || item.rawExcerpt || item.title).trim();
      const sourceLabel = item.sourceName || item.sourceUrl;
      const draftRawHtml = [
        `<p>${escapeHtmlText(summaryText)}</p>`,
        `<blockquote><p>Source Attribution: <a href="${escapeHtmlText(item.sourceUrl)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtmlText(sourceLabel)}</a>. Editorial summary prepared by NextLoop IT for human review prior to publication.</p></blockquote>`,
      ].join('\n');

      const sanitizedHtml = sanitizeEditorialHtml(draftRawHtml);

      // Strictly enforce status: 'draft' — never auto-publish imported news.
      const [draftPost] = await db
        .insert(blogPosts)
        .values({
          title: item.title,
          slug: uniqueSlug,
          excerpt: summaryText.slice(0, 320),
          contentHtml: sanitizedHtml,
          authorId: staff.id,
          status: 'draft',
          sourceUrl: item.sourceUrl,
          metaDescription: summaryText.slice(0, 155),
        })
        .returning();

      await db.insert(postRevisions).values({
        postId: draftPost.id,
        editorId: staff.id,
        title: draftPost.title,
        excerpt: draftPost.excerpt,
        contentHtml: draftPost.contentHtml,
        status: 'draft',
        changeNote: 'Converted from Tech News review queue (draft pending editorial approval)',
      });

      await db
        .update(newsImports)
        .set({
          reviewStatus: 'converted',
          convertedPostId: draftPost.id,
          reviewedById: staff.id,
          reviewedAt: new Date(),
        })
        .where(eq(newsImports.id, item.id));

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.import_converted',
        resourceType: 'news_imports',
        resourceId: item.id,
        metadata: { convertedPostId: draftPost.id, slug: draftPost.slug },
        ipAddress: clientIp,
      });

      return { status: 201, body: { post: draftPost } };
    }

    // PATCH /api/admin/news/imports/:id
    if (cleanPath.startsWith('/news/imports/') && method === 'PATCH') {
      const denied = requirePerm('news:review');
      if (denied) return denied;

      const importId = cleanPath.slice('/news/imports/'.length).trim();
      const parsed = reviewImportSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: 'Invalid review update payload.' } };
      }

      const updates: Partial<typeof newsImports.$inferInsert> = {
        reviewedById: staff.id,
        reviewedAt: new Date(),
      };
      if (parsed.data.reviewStatus !== undefined) updates.reviewStatus = parsed.data.reviewStatus;
      if (parsed.data.summary !== undefined) updates.summary = parsed.data.summary;
      if (parsed.data.aiSummary !== undefined) updates.aiSummary = parsed.data.aiSummary;

      const [updated] = await db
        .update(newsImports)
        .set(updates)
        .where(eq(newsImports.id, importId))
        .returning();

      if (!updated) return { status: 404, body: { error: 'Imported news item not found.' } };

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'news.import_reviewed',
        resourceType: 'news_imports',
        resourceId: updated.id,
        metadata: { reviewStatus: updated.reviewStatus },
        ipAddress: clientIp,
      });

      return { status: 200, body: { import: updated } };
    }
  } catch (err) {
    if (err instanceof FeedValidationError) {
      return { status: err.status, body: { error: err.message } };
    }
    throw err;
  }

  return null;
}
