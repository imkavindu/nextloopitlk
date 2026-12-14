import type { IncomingHttpHeaders } from 'node:http';
import { and, asc, count, desc, eq, ilike, inArray, ne, or } from 'drizzle-orm';
import { DatabaseUnavailableError, getDb } from '../db/index.js';
import {
  blogCategories,
  blogPosts,
  blogPostTags,
  blogTags,
  projectImages,
  projects,
  users,
} from '../db/schema.js';
import { getAuthenticatedStaff } from './auth.js';
import { hasPermission } from './rbac.js';
import { publishDueScheduledPosts } from './scheduler.js';
import { resolvePublishedRedirectTarget } from './slugRedirects.js';

export interface PublicRequestInput {
  method: string;
  subPath: string;
  query?: Record<string, string | string[] | undefined>;
  headers: IncomingHttpHeaders;
}

export interface PublicResponse {
  status: number;
  body?: unknown;
  rawBody?: string;
  headers?: Record<string, string>;
}

const SITE_BASE_URL = (process.env.APP_ORIGIN?.trim() || 'https://www.nextloopit.com').replace(/\/+$/, '');
const STATIC_SITEMAP_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/company', changefreq: 'monthly', priority: '0.8' },
  { path: '/solutions', changefreq: 'monthly', priority: '0.9' },
  { path: '/products', changefreq: 'weekly', priority: '0.9' },
  { path: '/products/nextloop-studio', changefreq: 'monthly', priority: '0.7' },
  { path: '/products/nextloop-tools', changefreq: 'monthly', priority: '0.7' },
  { path: '/case-studies', changefreq: 'monthly', priority: '0.8' },
  { path: '/insights', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.4' },
  { path: '/terms', changefreq: 'yearly', priority: '0.4' },
];

let lastSchedulerCheckMs = 0;

async function runThrottledScheduler() {
  const now = Date.now();
  if (now - lastSchedulerCheckMs < 60_000) return;
  lastSchedulerCheckMs = now;
  try {
    const db = getDb();
    await publishDueScheduledPosts(db);
  } catch {
    // Non-fatal on public read paths
  }
}

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function estimateReadingMinutes(html: string): number {
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

async function loadPostTagsMap(postIds: string[]) {
  const db = getDb();
  const map = new Map<string, Array<{ id: string; name: string; slug: string }>>();
  if (postIds.length === 0) return map;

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

  for (const r of rows) {
    const arr = map.get(r.postId) || [];
    arr.push({ id: r.id, name: r.name, slug: r.slug });
    map.set(r.postId, arr);
  }
  return map;
}

export async function handlePublicRequest(req: PublicRequestInput): Promise<PublicResponse> {
  const method = req.method.toUpperCase();
  const cleanPath = ('/' + req.subPath.replace(/^\/+/, '').replace(/\/+$/, '')) || '/';

  if (method !== 'GET' && method !== 'HEAD') {
    return { status: 405, body: { error: 'Method not allowed.' } };
  }

  try {
    // GET /api/public/sitemap.xml (or /sitemap.xml)
    if (cleanPath === '/sitemap.xml') {
      await runThrottledScheduler();
      const urlMap = new Map<string, { loc: string; lastmod?: string; changefreq: string; priority: string }>();
      for (const r of STATIC_SITEMAP_ROUTES) {
        const loc = `${SITE_BASE_URL}${r.path}`;
        urlMap.set(loc, { loc, changefreq: r.changefreq, priority: r.priority });
      }

      try {
        const db = getDb();
        const [pubPosts, pubProjects] = await Promise.all([
          db
            .select({
              slug: blogPosts.slug,
              updatedAt: blogPosts.updatedAt,
              publishedAt: blogPosts.publishedAt,
            })
            .from(blogPosts)
            .where(and(eq(blogPosts.status, 'published'), eq(blogPosts.noIndex, false)))
            .orderBy(desc(blogPosts.publishedAt)),
          db
            .select({ slug: projects.slug, updatedAt: projects.updatedAt })
            .from(projects)
            .where(eq(projects.publicationStatus, 'published'))
            .orderBy(asc(projects.displayOrder)),
        ]);

        for (const p of pubPosts) {
          const loc = `${SITE_BASE_URL}/insights/${encodeURIComponent(p.slug)}`;
          const mod = (p.updatedAt || p.publishedAt)?.toISOString().slice(0, 10);
          urlMap.set(loc, { loc, lastmod: mod, changefreq: 'weekly', priority: '0.7' });
        }
        if (pubPosts[0]) {
          const latestPostMod = (pubPosts[0].updatedAt || pubPosts[0].publishedAt)?.toISOString().slice(0, 10);
          const insightsEntry = urlMap.get(`${SITE_BASE_URL}/insights`);
          if (insightsEntry && latestPostMod) insightsEntry.lastmod = latestPostMod;
        }
        for (const prj of pubProjects) {
          const loc = `${SITE_BASE_URL}/products/${encodeURIComponent(prj.slug)}`;
          const mod = prj.updatedAt?.toISOString().slice(0, 10);
          urlMap.set(loc, { loc, lastmod: mod, changefreq: 'monthly', priority: '0.7' });
        }
        if (pubProjects[0]?.updatedAt) {
          const productsEntry = urlMap.get(`${SITE_BASE_URL}/products`);
          if (productsEntry) productsEntry.lastmod = pubProjects[0].updatedAt.toISOString().slice(0, 10);
        }
      } catch {
        // Fallback to static routes if DB is unavailable
      }

      const itemsXml = Array.from(urlMap.values())
        .map(
          (u) =>
            `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n${
              u.lastmod ? `    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n` : ''
            }    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        )
        .join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itemsXml}\n</urlset>\n`;
      return {
        status: 200,
        rawBody: xml,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
        },
      };
    }

    // GET /api/public/rss.xml (or /rss.xml)
    if (cleanPath === '/rss.xml') {
      await runThrottledScheduler();
      let items: Array<{
        title: string;
        slug: string;
        excerpt: string;
        publishedAt: Date | null;
        createdAt: Date;
        categoryName: string | null;
      }> = [];

      try {
        const db = getDb();
        items = await db
          .select({
            title: blogPosts.title,
            slug: blogPosts.slug,
            excerpt: blogPosts.excerpt,
            publishedAt: blogPosts.publishedAt,
            createdAt: blogPosts.createdAt,
            categoryName: blogCategories.name,
          })
          .from(blogPosts)
          .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
          .where(and(eq(blogPosts.status, 'published'), eq(blogPosts.noIndex, false)))
          .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
          .limit(30);
      } catch {
        items = [];
      }

      const itemsXml = items
        .map((item) => {
          const link = `${SITE_BASE_URL}/insights/${encodeURIComponent(item.slug)}`;
          const pubDate = (item.publishedAt || item.createdAt).toUTCString();
          return [
            '    <item>',
            `      <title>${escapeXml(item.title)}</title>`,
            `      <link>${escapeXml(link)}</link>`,
            `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
            `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
            item.categoryName ? `      <category>${escapeXml(item.categoryName)}</category>` : '',
            `      <description>${escapeXml(item.excerpt)}</description>`,
            '    </item>',
          ]
            .filter(Boolean)
            .join('\n');
        })
        .join('\n');

      const rssXml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>NextLoop Insights — NextLoop IT (Pvt) Ltd</title>\n    <link>${escapeXml(SITE_BASE_URL)}/insights</link>\n    <description>Engineering articles, software architecture notes, AI system insights, and human-reviewed technology briefings from NextLoop IT (Pvt) Ltd.</description>\n    <language>en</language>\n    <atom:link href="${escapeXml(SITE_BASE_URL)}/rss.xml" rel="self" type="application/rss+xml" />\n${itemsXml}\n  </channel>\n</rss>\n`;

      return {
        status: 200,
        rawBody: rssXml,
        headers: {
          'Content-Type': 'application/rss+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
        },
      };
    }

    const db = getDb();

    // GET /api/public/posts
    if (cleanPath === '/posts') {
      await runThrottledScheduler();

      const q = firstQuery(req.query?.q).trim();
      const categoryFilter = firstQuery(req.query?.category).trim();
      const tagFilter = firstQuery(req.query?.tag).trim();
      const page = Math.max(1, Number(firstQuery(req.query?.page)) || 1);
      const limit = Math.min(24, Math.max(1, Number(firstQuery(req.query?.limit)) || 12));
      const offset = (page - 1) * limit;

      const conditions = [eq(blogPosts.status, 'published')];

      if (q) {
        const searchCond = or(ilike(blogPosts.title, `%${q}%`), ilike(blogPosts.excerpt, `%${q}%`));
        if (searchCond) conditions.push(searchCond);
      }

      if (categoryFilter && categoryFilter !== 'all' && categoryFilter !== 'All Topics') {
        const [cat] = await db
          .select({ id: blogCategories.id })
          .from(blogCategories)
          .where(
            or(
              eq(blogCategories.slug, categoryFilter),
              ilike(blogCategories.name, categoryFilter)
            )
          )
          .limit(1);

        if (!cat) {
          const allCats = await db
            .select({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug })
            .from(blogCategories)
            .orderBy(asc(blogCategories.displayOrder), asc(blogCategories.name));
          return {
            status: 200,
            body: { posts: [], categories: allCats, page, limit, total: 0 },
          };
        }
        conditions.push(eq(blogPosts.categoryId, cat.id));
      }

      if (tagFilter) {
        const tagRows = await db
          .select({ postId: blogPostTags.postId })
          .from(blogPostTags)
          .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
          .where(or(eq(blogTags.slug, tagFilter), ilike(blogTags.name, tagFilter)));

        const matchingIds = tagRows.map((r) => r.postId);
        if (matchingIds.length === 0) {
          const allCats = await db
            .select({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug })
            .from(blogCategories)
            .orderBy(asc(blogCategories.displayOrder), asc(blogCategories.name));
          return {
            status: 200,
            body: { posts: [], categories: allCats, page, limit, total: 0 },
          };
        }
        conditions.push(inArray(blogPosts.id, matchingIds));
      }

      const whereClause = and(...conditions);

      const [rows, [totalRow], categories] = await Promise.all([
        db
          .select({
            id: blogPosts.id,
            title: blogPosts.title,
            slug: blogPosts.slug,
            excerpt: blogPosts.excerpt,
            contentHtml: blogPosts.contentHtml,
            featuredImageUrl: blogPosts.featuredImageUrl,
            featuredImageAlt: blogPosts.featuredImageAlt,
            categoryId: blogPosts.categoryId,
            categoryName: blogCategories.name,
            categorySlug: blogCategories.slug,
            authorName: users.name,
            publishedAt: blogPosts.publishedAt,
            createdAt: blogPosts.createdAt,
            sourceUrl: blogPosts.sourceUrl,
            ogImageUrl: blogPosts.ogImageUrl,
          })
          .from(blogPosts)
          .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
          .leftJoin(users, eq(blogPosts.authorId, users.id))
          .where(whereClause)
          .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(blogPosts).where(whereClause),
        db
          .select({ id: blogCategories.id, name: blogCategories.name, slug: blogCategories.slug })
          .from(blogCategories)
          .orderBy(asc(blogCategories.displayOrder), asc(blogCategories.name)),
      ]);

      const tagMap = await loadPostTagsMap(rows.map((r) => r.id));

      return {
        status: 200,
        body: {
          posts: rows.map((r) => ({
            id: r.id,
            title: r.title,
            slug: r.slug,
            excerpt: r.excerpt,
            featuredImageUrl: r.featuredImageUrl,
            featuredImageAlt: r.featuredImageAlt,
            ogImageUrl: r.ogImageUrl,
            categoryName: r.categoryName || 'Engineering',
            categorySlug: r.categorySlug || 'engineering',
            authorName: r.authorName || 'NextLoop IT Editorial',
            publishedAt: (r.publishedAt || r.createdAt).toISOString(),
            readingTimeMinutes: estimateReadingMinutes(r.contentHtml),
            sourceUrl: r.sourceUrl,
            tags: tagMap.get(r.id) || [],
          })),
          categories,
          page,
          limit,
          total: Number(totalRow?.value ?? 0),
        },
        headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' },
      };
    }

    // GET /api/public/posts/:slug
    if (cleanPath.startsWith('/posts/')) {
      await runThrottledScheduler();
      const slug = decodeURIComponent(cleanPath.slice('/posts/'.length)).trim();
      if (!slug) return { status: 404, body: { error: 'Article not found.' } };

      const [row] = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          contentHtml: blogPosts.contentHtml,
          featuredImageUrl: blogPosts.featuredImageUrl,
          featuredImageAlt: blogPosts.featuredImageAlt,
          categoryId: blogPosts.categoryId,
          categoryName: blogCategories.name,
          categorySlug: blogCategories.slug,
          authorName: users.name,
          status: blogPosts.status,
          publishedAt: blogPosts.publishedAt,
          createdAt: blogPosts.createdAt,
          updatedAt: blogPosts.updatedAt,
          seoTitle: blogPosts.seoTitle,
          metaDescription: blogPosts.metaDescription,
          canonicalUrl: blogPosts.canonicalUrl,
          ogTitle: blogPosts.ogTitle,
          ogDescription: blogPosts.ogDescription,
          ogImageUrl: blogPosts.ogImageUrl,
          noIndex: blogPosts.noIndex,
          sourceUrl: blogPosts.sourceUrl,
        })
        .from(blogPosts)
        .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
        .leftJoin(users, eq(blogPosts.authorId, users.id))
        .where(eq(blogPosts.slug, slug))
        .limit(1);

      if (!row) {
        const redirectTarget = await resolvePublishedRedirectTarget(db, 'post', slug);
        if (redirectTarget) {
          return {
            status: 301,
            headers: {
              Location: `/api/public/posts/${encodeURIComponent(redirectTarget)}`,
              'Cache-Control': 'public, max-age=0, s-maxage=300',
            },
            body: { redirectSlug: redirectTarget },
          };
        }
        return { status: 404, body: { error: 'Article not found.' } };
      }

      const wantPreview =
        firstQuery(req.query?.preview) === '1' || firstQuery(req.query?.preview) === 'true';
      let isPreview = false;

      if (row.status !== 'published') {
        if (!wantPreview) {
          return { status: 404, body: { error: 'Article not found.' } };
        }
        const authResult = await getAuthenticatedStaff(req.headers);
        if ('error' in authResult || !hasPermission(authResult.user.role, 'posts:read')) {
          return { status: 404, body: { error: 'Article not found.' } };
        }
        isPreview = true;
      }

      const tagMap = await loadPostTagsMap([row.id]);
      const relatedRows = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          contentHtml: blogPosts.contentHtml,
          featuredImageUrl: blogPosts.featuredImageUrl,
          categoryName: blogCategories.name,
          categorySlug: blogCategories.slug,
          authorName: users.name,
          publishedAt: blogPosts.publishedAt,
          createdAt: blogPosts.createdAt,
          categoryId: blogPosts.categoryId,
        })
        .from(blogPosts)
        .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
        .leftJoin(users, eq(blogPosts.authorId, users.id))
        .where(and(eq(blogPosts.status, 'published'), ne(blogPosts.id, row.id)))
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
        .limit(8);

      const prioritizedRelated = [
        ...relatedRows.filter((r) => row.categoryId && r.categoryId === row.categoryId),
        ...relatedRows.filter((r) => !row.categoryId || r.categoryId !== row.categoryId),
      ].slice(0, 3);

      return {
        status: 200,
        body: {
          isPreview,
          post: {
            id: row.id,
            title: row.title,
            slug: row.slug,
            excerpt: row.excerpt,
            contentHtml: row.contentHtml,
            featuredImageUrl: row.featuredImageUrl,
            featuredImageAlt: row.featuredImageAlt,
            categoryName: row.categoryName || 'Engineering',
            categorySlug: row.categorySlug || 'engineering',
            authorName: row.authorName || 'NextLoop IT Editorial',
            status: row.status,
            publishedAt: (row.publishedAt || row.createdAt).toISOString(),
            updatedAt: row.updatedAt.toISOString(),
            readingTimeMinutes: estimateReadingMinutes(row.contentHtml),
            seoTitle: row.seoTitle,
            metaDescription: row.metaDescription,
            canonicalUrl: row.canonicalUrl,
            ogTitle: row.ogTitle,
            ogDescription: row.ogDescription,
            ogImageUrl: row.ogImageUrl || row.featuredImageUrl,
            noIndex: row.noIndex,
            sourceUrl: row.sourceUrl,
            tags: tagMap.get(row.id) || [],
          },
          related: prioritizedRelated.map((r) => ({
            id: r.id,
            title: r.title,
            slug: r.slug,
            excerpt: r.excerpt,
            featuredImageUrl: r.featuredImageUrl,
            categoryName: r.categoryName || 'Engineering',
            categorySlug: r.categorySlug || 'engineering',
            authorName: r.authorName || 'NextLoop IT Editorial',
            publishedAt: (r.publishedAt || r.createdAt).toISOString(),
            readingTimeMinutes: estimateReadingMinutes(r.contentHtml),
            tags: [],
          })),
        },
        headers: isPreview || row.noIndex
          ? { 'Cache-Control': 'no-store' }
          : { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' },
      };
    }

    // GET /api/public/projects
    if (cleanPath === '/projects') {
      const featuredOnly = firstQuery(req.query?.featured) === 'true';
      const whereClause = featuredOnly
        ? and(eq(projects.publicationStatus, 'published'), eq(projects.featured, true))
        : eq(projects.publicationStatus, 'published');

      const rows = await db
        .select()
        .from(projects)
        .where(whereClause)
        .orderBy(asc(projects.displayOrder), desc(projects.updatedAt));

      const projectIds = rows.map((p) => p.id);
      const imgs =
        projectIds.length > 0
          ? await db
              .select()
              .from(projectImages)
              .where(inArray(projectImages.projectId, projectIds))
              .orderBy(asc(projectImages.displayOrder))
          : [];

      const imgMap = new Map<string, typeof imgs>();
      for (const img of imgs) {
        const arr = imgMap.get(img.projectId) || [];
        arr.push(img);
        imgMap.set(img.projectId, arr);
      }

      return {
        status: 200,
        body: {
          projects: rows.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            logoUrl: p.logoUrl,
            category: p.category,
            shortDescription: p.shortDescription,
            fullDescription: p.fullDescription,
            technologies: p.technologies || [],
            coverImageUrl: p.coverImageUrl,
            websiteUrl: p.websiteUrl,
            developmentStatus: p.developmentStatus,
            featured: p.featured,
            displayOrder: p.displayOrder,
            seoTitle: p.seoTitle,
            metaDescription: p.metaDescription,
            ogImageUrl: p.ogImageUrl,
            gallery: (imgMap.get(p.id) || []).map((g) => ({
              id: g.id,
              imageUrl: g.imageUrl,
              altText: g.altText,
              caption: g.caption,
              displayOrder: g.displayOrder,
            })),
          })),
        },
        headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' },
      };
    }

    // GET /api/public/projects/:slug
    if (cleanPath.startsWith('/projects/')) {
      const slug = decodeURIComponent(cleanPath.slice('/projects/'.length)).trim();
      if (!slug) return { status: 404, body: { error: 'Project not found.' } };

      const [project] = await db
        .select()
        .from(projects)
        .where(eq(projects.slug, slug))
        .limit(1);

      if (!project) {
        const redirectTarget = await resolvePublishedRedirectTarget(db, 'project', slug);
        if (redirectTarget) {
          return {
            status: 301,
            headers: {
              Location: `/api/public/projects/${encodeURIComponent(redirectTarget)}`,
              'Cache-Control': 'public, max-age=0, s-maxage=300',
            },
            body: { redirectSlug: redirectTarget },
          };
        }
        return { status: 404, body: { error: 'Project not found.' } };
      }

      const wantPreview =
        firstQuery(req.query?.preview) === '1' || firstQuery(req.query?.preview) === 'true';
      let isPreview = false;

      if (project.publicationStatus !== 'published') {
        if (!wantPreview) {
          return { status: 404, body: { error: 'Project not found.' } };
        }
        const authResult = await getAuthenticatedStaff(req.headers);
        if ('error' in authResult || !hasPermission(authResult.user.role, 'projects:read')) {
          return { status: 404, body: { error: 'Project not found.' } };
        }
        isPreview = true;
      }

      const gallery = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, project.id))
        .orderBy(asc(projectImages.displayOrder));

      return {
        status: 200,
        body: {
          isPreview,
          project: {
            id: project.id,
            name: project.name,
            slug: project.slug,
            logoUrl: project.logoUrl,
            category: project.category,
            shortDescription: project.shortDescription,
            fullDescription: project.fullDescription,
            technologies: project.technologies || [],
            coverImageUrl: project.coverImageUrl,
            websiteUrl: project.websiteUrl,
            developmentStatus: project.developmentStatus,
            featured: project.featured,
            seoTitle: project.seoTitle,
            metaDescription: project.metaDescription,
            ogImageUrl: project.ogImageUrl || project.coverImageUrl,
            gallery: gallery.map((g) => ({
              id: g.id,
              imageUrl: g.imageUrl,
              altText: g.altText,
              caption: g.caption,
              displayOrder: g.displayOrder,
            })),
          },
        },
        headers: isPreview
          ? { 'Cache-Control': 'no-store' }
          : { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' },
      };
    }

    return { status: 404, body: { error: 'Public API endpoint not found.' } };
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      return { status: 503, body: { error: err.message } };
    }
    console.error('[public-api] Error:', err instanceof Error ? err.message : 'UnknownError');
    return { status: 500, body: { error: 'Internal server error.' } };
  }
}
