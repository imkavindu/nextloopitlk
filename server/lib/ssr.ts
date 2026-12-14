import fs from 'node:fs';
import type { IncomingHttpHeaders } from 'node:http';
import path from 'node:path';
import { and, asc, desc, eq, ne } from 'drizzle-orm';
import { DatabaseUnavailableError, getDb, isDatabaseConfigured } from '../db/index.js';
import {
  blogCategories,
  blogPosts,
  projects,
  users,
  websiteSettings,
} from '../db/schema.js';
import { getAuthenticatedStaff } from './auth.js';
import { hasPermission } from './rbac.js';
import { sanitizeEditorialHtml } from './sanitize.js';
import { publishDueScheduledPosts } from './scheduler.js';
import { resolvePublishedRedirectTarget } from './slugRedirects.js';
import { COMPILED_APP_HTML } from '../generated/appTemplate.js';
import {
  breadcrumbJsonLd,
  findStaticRouteSeo,
  SITE_ORIGIN,
} from './ssrData.js';

export interface SsrResponse {
  status: number;
  headers: Record<string, string>;
  html?: string;
}

interface VerificationTokens {
  google?: string;
  bing?: string;
  fetchedAt: number;
}

let cachedTemplateHtml: string | null = null;
let verificationCache: VerificationTokens = { fetchedAt: 0 };

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj: Record<string, unknown>): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function resolveAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const clean = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${SITE_ORIGIN}${clean}`;
}

function optimizeCloudinaryOg(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  const marker = '/image/upload/';
  if (trimmed.startsWith('https://res.cloudinary.com/') && trimmed.includes(marker)) {
    const idx = trimmed.indexOf(marker);
    const prefix = trimmed.slice(0, idx + marker.length);
    const suffix = trimmed.slice(idx + marker.length);
    const firstSegment = suffix.split('/')[0] || '';
    if (!firstSegment.includes('f_auto') && !firstSegment.includes('w_')) {
      return `${prefix}f_auto,q_auto,w_1200,h_630,c_fill,g_auto/${suffix}`;
    }
  }
  return resolveAbsoluteUrl(trimmed);
}

function estimateReadingMinutes(html: string): number {
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}

function getBaseTemplateHtml(): string {
  if (cachedTemplateHtml && process.env.NODE_ENV === 'production') {
    return cachedTemplateHtml;
  }
  if (COMPILED_APP_HTML) {
    cachedTemplateHtml = COMPILED_APP_HTML;
    return cachedTemplateHtml;
  }
  for (const rel of ['dist/app.html', 'dist/index.html', 'index.html']) {
    const candidate = path.join(process.cwd(), rel);
    if (fs.existsSync(candidate)) {
      cachedTemplateHtml = fs.readFileSync(candidate, 'utf8');
      return cachedTemplateHtml;
    }
  }
  return '<!doctype html><html lang="en"><body><div id="root"></div></body></html>';
}

async function getSearchVerificationTokens(): Promise<{ google?: string; bing?: string }> {
  const envGoogle = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const envBing = process.env.BING_SITE_VERIFICATION?.trim();
  const now = Date.now();

  if (now - verificationCache.fetchedAt > 60_000 && isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [row] = await db
        .select({ value: websiteSettings.value })
        .from(websiteSettings)
        .where(eq(websiteSettings.key, 'seo_defaults'))
        .limit(1);
      const val = (row?.value ?? {}) as Record<string, unknown>;
      verificationCache = {
        google: typeof val.googleSiteVerification === 'string' ? val.googleSiteVerification.trim() : '',
        bing: typeof val.bingSiteVerification === 'string' ? val.bingSiteVerification.trim() : '',
        fetchedAt: now,
      };
    } catch {
      verificationCache = { ...verificationCache, fetchedAt: now };
    }
  }

  return {
    google: envGoogle || verificationCache.google || undefined,
    bing: envBing || verificationCache.bing || undefined,
  };
}

function buildSsrShell(innerMainHtml: string): string {
  return [
    '<div id="root" data-ssr="true">',
    '  <div class="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">',
    '    <header class="border-b border-[var(--border-subtle)]">',
    '      <nav aria-label="Primary navigation" class="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-6 text-sm">',
    '        <a href="/" class="font-semibold tracking-tight text-[var(--text-primary)]">NextLoopIT</a>',
    '        <div class="hidden md:flex items-center gap-6 text-[var(--text-secondary)]">',
    '          <a href="/company">Company</a>',
    '          <a href="/solutions">Solutions</a>',
    '          <a href="/products">Products</a>',
    '          <a href="/case-studies">Case Studies</a>',
    '          <a href="/insights">Insights</a>',
    '          <a href="/tools">Free Tools</a>',
    '          <a href="/contact">Contact</a>',
    '        </div>',
    '      </nav>',
    '    </header>',
    `    <main class="flex-1 w-full">${innerMainHtml}</main>`,
    '    <footer class="border-t border-[var(--border-subtle)] py-10 text-xs text-[var(--text-muted)]">',
    '      <div class="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-4">',
    '        <span>NextLoop IT (Pvt) Ltd · hello@nextloopit.com · +94 78 892 0777</span>',
    '        <div class="flex gap-5">',
    '          <a href="/privacy-policy">Privacy Policy</a>',
    '          <a href="/terms">Terms &amp; Conditions</a>',
    '        </div>',
    '      </div>',
    '    </footer>',
    '  </div>',
    '</div>',
  ].join('\n');
}

interface HeadMetaSpec {
  title: string;
  description: string;
  canonicalHref: string | null;
  robots: string;
  ogType: 'website' | 'article';
  ogTitle: string;
  ogDescription: string;
  ogImage?: string | null;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: Array<Record<string, unknown>>;
  verification?: { google?: string; bing?: string };
}

function buildHeadMetaBlock(spec: HeadMetaSpec): string {
  const fullTitle = spec.title.includes('NextLoop IT')
    ? spec.title
    : `${spec.title} | NextLoop IT (Pvt) Ltd`;
  const lines: string[] = [
    `<title>${escapeHtmlAttr(fullTitle)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(spec.description)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(spec.robots)}" />`,
  ];

  if (spec.verification?.google) {
    lines.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(spec.verification.google)}" />`
    );
  }
  if (spec.verification?.bing) {
    lines.push(`<meta name="msvalidate.01" content="${escapeHtmlAttr(spec.verification.bing)}" />`);
  }

  if (spec.canonicalHref) {
    lines.push(`<link rel="canonical" href="${escapeHtmlAttr(spec.canonicalHref)}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${spec.ogType}" />`,
    '<meta property="og:site_name" content="NextLoop IT (Pvt) Ltd" />',
    `<meta property="og:title" content="${escapeHtmlAttr(spec.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(spec.ogDescription)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(spec.canonicalHref || `${SITE_ORIGIN}/`)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:site" content="@NextloopIT" />',
    `<meta name="twitter:title" content="${escapeHtmlAttr(spec.ogTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(spec.ogDescription)}" />`
  );

  if (spec.ogImage) {
    const absImg = resolveAbsoluteUrl(spec.ogImage);
    lines.push(
      `<meta property="og:image" content="${escapeHtmlAttr(absImg)}" />`,
      `<meta name="twitter:image" content="${escapeHtmlAttr(absImg)}" />`
    );
  }

  if (spec.ogType === 'article' && spec.publishedTime) {
    lines.push(
      `<meta property="article:published_time" content="${escapeHtmlAttr(spec.publishedTime)}" />`
    );
  }
  if (spec.ogType === 'article' && spec.modifiedTime) {
    lines.push(
      `<meta property="article:modified_time" content="${escapeHtmlAttr(spec.modifiedTime)}" />`
    );
  }

  if (spec.jsonLd && spec.jsonLd.length > 0) {
    for (const schema of spec.jsonLd) {
      lines.push(
        `<script type="application/ld+json" data-seo-jsonld="true">${safeJsonLd(schema)}</script>`
      );
    }
  }

  return lines.join('\n    ');
}

function injectIntoTemplate(templateHtml: string, metaBlock: string, rootHtml: string): string {
  let out = templateHtml;
  const metaStart = out.indexOf('<!-- SSR_META_START -->');
  const metaEnd = out.indexOf('<!-- SSR_META_END -->');
  if (metaStart !== -1 && metaEnd !== -1 && metaEnd > metaStart) {
    out =
      out.slice(0, metaStart + '<!-- SSR_META_START -->'.length) +
      '\n    ' +
      metaBlock +
      '\n    ' +
      out.slice(metaEnd);
  } else {
    out = out.replace(/<title>[\s\S]*?<\/title>/i, metaBlock);
  }

  if (out.includes('<div id="root"></div>')) {
    out = out.replace('<div id="root"></div>', rootHtml);
  } else {
    out = out.replace(/<div id="root">[\s\S]*?<\/div>/i, rootHtml);
  }
  return out;
}

export async function renderSsrPage(input: {
  pathname: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: IncomingHttpHeaders;
  templateHtml?: string;
}): Promise<SsrResponse> {
  const cleanPath =
    (input.pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const templateHtml = input.templateHtml || getBaseTemplateHtml();
  const verification = await getSearchVerificationTokens();
  const wantPreview =
    input.query?.preview === '1' || input.query?.preview === 'true';

  // Normalize /blog/:slug permanently to /insights/:slug
  if (cleanPath.startsWith('/blog/') && cleanPath.length > '/blog/'.length) {
    const slug = cleanPath.slice('/blog/'.length);
    return {
      status: 301,
      headers: {
        Location: `${SITE_ORIGIN}/insights/${encodeURIComponent(slug)}`,
        'Cache-Control': 'public, max-age=0, s-maxage=300',
      },
    };
  }

  // 1. Dynamic Blog Article SSR: /insights/:slug
  if (cleanPath.startsWith('/insights/') && cleanPath.length > '/insights/'.length) {
    const rawSlug = decodeURIComponent(cleanPath.slice('/insights/'.length)).trim();

    if (!isDatabaseConfigured()) {
      return renderNotFoundSsr(templateHtml, verification);
    }

    try {
      const db = getDb();
      await publishDueScheduledPosts(db).catch(() => []);

      const [row] = await db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
          contentHtml: blogPosts.contentHtml,
          featuredImageUrl: blogPosts.featuredImageUrl,
          featuredImageAlt: blogPosts.featuredImageAlt,
          categoryName: blogCategories.name,
          categoryId: blogPosts.categoryId,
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
        .where(eq(blogPosts.slug, rawSlug))
        .limit(1);

      if (!row) {
        const redirectTarget = await resolvePublishedRedirectTarget(db, 'post', rawSlug);
        if (redirectTarget) {
          return {
            status: 301,
            headers: {
              Location: `${SITE_ORIGIN}/insights/${encodeURIComponent(redirectTarget)}`,
              'Cache-Control': 'public, max-age=0, s-maxage=300',
            },
          };
        }
        return renderNotFoundSsr(templateHtml, verification);
      }

      let isPreview = false;
      if (row.status !== 'published') {
        if (!wantPreview || !input.headers) {
          return renderNotFoundSsr(templateHtml, verification);
        }
        const authResult = await getAuthenticatedStaff(input.headers);
        if (!authResult.ok || !hasPermission(authResult.user.role, 'posts:read')) {
          return renderNotFoundSsr(templateHtml, verification);
        }
        isPreview = true;
      }

      const relatedRows = await db
        .select({
          title: blogPosts.title,
          slug: blogPosts.slug,
          excerpt: blogPosts.excerpt,
        })
        .from(blogPosts)
        .where(and(eq(blogPosts.status, 'published'), ne(blogPosts.id, row.id)))
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
        .limit(3);

      const publishedIso = (row.publishedAt || row.createdAt).toISOString();
      const modifiedIso = row.updatedAt.toISOString();
      const seoTitle = (row.seoTitle || row.title).trim();
      const metaDesc = (row.metaDescription || row.excerpt || '').trim();
      const canonicalHref = row.canonicalUrl?.trim()
        ? resolveAbsoluteUrl(row.canonicalUrl.trim())
        : `${SITE_ORIGIN}/insights/${encodeURIComponent(row.slug)}`;
      const ogTitle = (row.ogTitle || seoTitle).trim();
      const ogDesc = (row.ogDescription || metaDesc).trim();
      const ogImg = optimizeCloudinaryOg(row.ogImageUrl || row.featuredImageUrl);
      const shouldNoIndex = isPreview || row.noIndex;
      const sanitizedHtml = sanitizeEditorialHtml(row.contentHtml || '');
      const readMins = estimateReadingMinutes(sanitizedHtml);
      const authorName = row.authorName || 'NextLoop IT Editorial';

      const jsonLd = shouldNoIndex
        ? undefined
        : [
            {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: seoTitle,
              description: metaDesc,
              datePublished: publishedIso,
              dateModified: modifiedIso,
              mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalHref },
              author: { '@type': 'Person', name: authorName },
              publisher: {
                '@type': 'Organization',
                name: 'NextLoop IT (Pvt) Ltd',
                url: `${SITE_ORIGIN}/`,
                logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon.svg` },
              },
              ...(ogImg ? { image: ogImg } : {}),
            },
            breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'NextLoop Insights', path: '/insights' },
              { name: row.title, path: `/insights/${row.slug}` },
            ]),
          ];

      const metaBlock = buildHeadMetaBlock({
        title: seoTitle,
        description: metaDesc,
        canonicalHref: shouldNoIndex ? null : canonicalHref,
        robots: shouldNoIndex ? 'noindex, nofollow, noarchive' : 'index, follow',
        ogType: 'article',
        ogTitle,
        ogDescription: ogDesc,
        ogImage: ogImg,
        publishedTime: publishedIso,
        modifiedTime: modifiedIso,
        jsonLd,
        verification,
      });

      const relatedHtml =
        relatedRows.length > 0
          ? `<section class="pt-8 border-t border-[var(--border-subtle)] space-y-4"><h2 class="text-lg font-semibold">Related Articles</h2><ul class="space-y-3">${relatedRows
              .map(
                (r) =>
                  `<li><a href="/insights/${escapeHtmlAttr(encodeURIComponent(r.slug))}" class="font-medium underline">${escapeHtmlAttr(r.title)}</a><p class="text-sm text-[var(--text-secondary)]">${escapeHtmlAttr(r.excerpt)}</p></li>`
              )
              .join('')}</ul></section>`
          : '';

      const articleMain = [
        `<article class="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-20 space-y-6">`,
        `  <nav aria-label="Breadcrumb" class="text-xs text-[var(--text-muted)]"><a href="/">Home</a> / <a href="/insights">Insights</a> / <span>${escapeHtmlAttr(row.title)}</span></nav>`,
        `  <header class="space-y-3 pb-6 border-b border-[var(--border-subtle)]">`,
        `    <span class="text-xs font-mono uppercase tracking-[0.14em] text-[#078CE5]">${escapeHtmlAttr(row.categoryName || 'Engineering')}</span>`,
        `    <h1 class="text-3xl sm:text-4xl font-bold leading-tight">${escapeHtmlAttr(row.title)}</h1>`,
        row.excerpt ? `    <p class="text-base text-[var(--text-secondary)]">${escapeHtmlAttr(row.excerpt)}</p>` : '',
        `    <div class="text-xs text-[var(--text-muted)]">${escapeHtmlAttr(authorName)} · <time datetime="${escapeHtmlAttr(publishedIso)}">${escapeHtmlAttr(publishedIso.slice(0, 10))}</time> · ${readMins} min read</div>`,
        `  </header>`,
        row.featuredImageUrl
          ? `  <div><img src="${escapeHtmlAttr(resolveAbsoluteUrl(row.featuredImageUrl))}" alt="${escapeHtmlAttr(row.featuredImageAlt || row.title)}" class="w-full rounded-xl" /></div>`
          : '',
        `  <div class="nl-prose">${sanitizedHtml}</div>`,
        row.sourceUrl
          ? `  <p class="text-xs text-[var(--text-muted)]">Source: <a href="${escapeHtmlAttr(row.sourceUrl)}" rel="noopener noreferrer nofollow">${escapeHtmlAttr(row.sourceUrl)}</a></p>`
          : '',
        relatedHtml,
        `</article>`,
      ].join('\n');

      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          ...(shouldNoIndex
            ? {
                'Cache-Control': 'no-store',
                'X-Robots-Tag': 'noindex, nofollow, noarchive',
              }
            : { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' }),
        },
        html: injectIntoTemplate(templateHtml, metaBlock, buildSsrShell(articleMain)),
      };
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        return renderNotFoundSsr(templateHtml, verification);
      }
      throw err;
    }
  }

  // 2. Dynamic DB Project SSR: /products/:slug (unless static upcoming studio/tools)
  if (
    cleanPath.startsWith('/products/') &&
    cleanPath.length > '/products/'.length &&
    cleanPath !== '/products/nextloop-studio' &&
    cleanPath !== '/products/nextloop-tools'
  ) {
    const rawSlug = decodeURIComponent(cleanPath.slice('/products/'.length)).trim();
    if (!isDatabaseConfigured()) {
      return renderNotFoundSsr(templateHtml, verification);
    }

    const db = getDb();
    const [prj] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, rawSlug))
      .limit(1);

    if (!prj) {
      const redirectTarget = await resolvePublishedRedirectTarget(db, 'project', rawSlug);
      if (redirectTarget) {
        return {
          status: 301,
          headers: {
            Location: `${SITE_ORIGIN}/products/${encodeURIComponent(redirectTarget)}`,
            'Cache-Control': 'public, max-age=0, s-maxage=300',
          },
        };
      }
      return renderNotFoundSsr(templateHtml, verification);
    }

    let isPreview = false;
    if (prj.publicationStatus !== 'published') {
      if (!wantPreview || !input.headers) {
        return renderNotFoundSsr(templateHtml, verification);
      }
      const authResult = await getAuthenticatedStaff(input.headers);
      if (!authResult.ok || !hasPermission(authResult.user.role, 'projects:read')) {
        return renderNotFoundSsr(templateHtml, verification);
      }
      isPreview = true;
    }

    const seoTitle = (prj.seoTitle || prj.name).trim();
    const metaDesc = (prj.metaDescription || prj.shortDescription).trim();
    const canonicalHref = `${SITE_ORIGIN}/products/${encodeURIComponent(prj.slug)}`;
    const ogImg = optimizeCloudinaryOg(prj.ogImageUrl || prj.coverImageUrl);

    const jsonLd = isPreview
      ? undefined
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: prj.name,
            applicationCategory: prj.category,
            operatingSystem: 'Web',
            description: metaDesc,
            url: canonicalHref,
            publisher: { '@type': 'Organization', name: 'NextLoop IT (Pvt) Ltd' },
            ...(ogImg ? { image: ogImg } : {}),
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
            { name: prj.name, path: `/products/${prj.slug}` },
          ]),
        ];

    const metaBlock = buildHeadMetaBlock({
      title: seoTitle,
      description: metaDesc,
      canonicalHref: isPreview ? null : canonicalHref,
      robots: isPreview ? 'noindex, nofollow, noarchive' : 'index, follow',
      ogType: 'website',
      ogTitle: seoTitle,
      ogDescription: metaDesc,
      ogImage: ogImg,
      jsonLd,
      verification,
    });

    const projectMain = [
      `<article class="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 space-y-6">`,
      `  <nav aria-label="Breadcrumb" class="text-xs text-[var(--text-muted)]"><a href="/">Home</a> / <a href="/products">Products</a> / <span>${escapeHtmlAttr(prj.name)}</span></nav>`,
      `  <span class="text-xs font-mono uppercase tracking-[0.14em] text-[#078CE5]">${escapeHtmlAttr(prj.category)}</span>`,
      `  <h1 class="text-3xl sm:text-5xl font-bold">${escapeHtmlAttr(prj.name)}</h1>`,
      `  <p class="text-base text-[var(--text-secondary)]">${escapeHtmlAttr(prj.shortDescription)}</p>`,
      prj.fullDescription
        ? `  <p class="text-sm text-[var(--text-secondary)] whitespace-pre-line">${escapeHtmlAttr(prj.fullDescription)}</p>`
        : '',
      prj.coverImageUrl
        ? `  <img src="${escapeHtmlAttr(resolveAbsoluteUrl(prj.coverImageUrl))}" alt="${escapeHtmlAttr(prj.name)}" class="w-full rounded-xl" />`
        : '',
      `</article>`,
    ].join('\n');

    return {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        ...(isPreview
          ? { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive' }
          : { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' }),
      },
      html: injectIntoTemplate(templateHtml, metaBlock, buildSsrShell(projectMain)),
    };
  }

  // 3. Static Public Routes (+ live DB links for /insights, /products, /case-studies)
  const staticRoute = findStaticRouteSeo(cleanPath);
  if (staticRoute) {
    let dynamicListingHtml = '';
    if (
      isDatabaseConfigured() &&
      (staticRoute.path === '/insights' ||
        staticRoute.path === '/products' ||
        staticRoute.path === '/case-studies')
    ) {
      try {
        const db = getDb();
        if (staticRoute.path === '/insights') {
          await publishDueScheduledPosts(db).catch(() => []);
          const pubPosts = await db
            .select({
              title: blogPosts.title,
              slug: blogPosts.slug,
              excerpt: blogPosts.excerpt,
              publishedAt: blogPosts.publishedAt,
              createdAt: blogPosts.createdAt,
            })
            .from(blogPosts)
            .where(eq(blogPosts.status, 'published'))
            .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt))
            .limit(12);
          if (pubPosts.length > 0) {
            dynamicListingHtml = `<section class="space-y-4"><h2>Published Articles</h2><ul class="space-y-4">${pubPosts
              .map(
                (p) =>
                  `<li><a href="/insights/${escapeHtmlAttr(encodeURIComponent(p.slug))}" class="font-semibold underline">${escapeHtmlAttr(p.title)}</a><p class="text-sm text-[var(--text-secondary)]">${escapeHtmlAttr(p.excerpt)}</p></li>`
              )
              .join('')}</ul></section>`;
          }
        } else {
          const pubProjects = await db
            .select({
              name: projects.name,
              slug: projects.slug,
              shortDescription: projects.shortDescription,
            })
            .from(projects)
            .where(eq(projects.publicationStatus, 'published'))
            .orderBy(asc(projects.displayOrder), desc(projects.updatedAt));
          if (pubProjects.length > 0) {
            dynamicListingHtml = `<section class="space-y-4"><h2>Published Platforms</h2><ul class="space-y-4">${pubProjects
              .map(
                (p) =>
                  `<li><a href="/products/${escapeHtmlAttr(encodeURIComponent(p.slug))}" class="font-semibold underline">${escapeHtmlAttr(p.name)}</a><p class="text-sm text-[var(--text-secondary)]">${escapeHtmlAttr(p.shortDescription)}</p></li>`
              )
              .join('')}</ul></section>`;
          }
        }
      } catch {
        // Fallback safely to static intro HTML
      }
    }

    const canonicalHref = `${SITE_ORIGIN}${staticRoute.canonicalPath === '/' ? '/' : staticRoute.canonicalPath}`;
    const jsonLd = [
      ...(staticRoute.jsonLd || []),
      ...(staticRoute.path !== '/'
        ? [
            breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: staticRoute.title.split('|')[0].trim(), path: staticRoute.canonicalPath },
            ]),
          ]
        : []),
    ];

    const metaBlock = buildHeadMetaBlock({
      title: staticRoute.title,
      description: staticRoute.description,
      canonicalHref,
      robots: 'index, follow',
      ogType: 'website',
      ogTitle: staticRoute.title,
      ogDescription: staticRoute.description,
      ogImage: staticRoute.ogImage || null,
      jsonLd,
      verification,
    });

    const sectionsHtml = staticRoute.sections
      .map(
        (sec) =>
          `<section class="space-y-2"><h2 class="text-xl font-semibold">${escapeHtmlAttr(sec.heading)}</h2><p class="text-sm text-[var(--text-secondary)]">${escapeHtmlAttr(sec.body)}</p>${
            sec.links
              ? `<div class="flex flex-wrap gap-4 text-sm">${sec.links
                  .map((l) => `<a href="${escapeHtmlAttr(l.href)}" class="underline">${escapeHtmlAttr(l.label)}</a>`)
                  .join('')}</div>`
              : ''
          }</section>`
      )
      .join('\n');

    const mainHtml = [
      `<div class="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-20 space-y-8">`,
      `  <span class="text-xs font-mono uppercase tracking-[0.14em] text-[#078CE5]">${escapeHtmlAttr(staticRoute.eyebrow)}</span>`,
      `  <h1 class="text-3xl sm:text-5xl font-bold leading-tight">${escapeHtmlAttr(staticRoute.h1)}</h1>`,
      `  <p class="text-base text-[var(--text-secondary)] max-w-3xl">${escapeHtmlAttr(staticRoute.lead)}</p>`,
      sectionsHtml,
      dynamicListingHtml,
      `</div>`,
    ].join('\n');

    return {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
      },
      html: injectIntoTemplate(templateHtml, metaBlock, buildSsrShell(mainHtml)),
    };
  }

  // 4. Unknown route -> Real HTTP 404 + noindex
  return renderNotFoundSsr(templateHtml, verification);
}

function renderNotFoundSsr(
  templateHtml: string,
  verification: { google?: string; bing?: string }
): SsrResponse {
  const metaBlock = buildHeadMetaBlock({
    title: 'Page Not Found | NextLoop IT (Pvt) Ltd',
    description: 'The requested page could not be found on NextLoop IT (Pvt) Ltd.',
    canonicalHref: null,
    robots: 'noindex, nofollow, noarchive',
    ogType: 'website',
    ogTitle: 'Page Not Found | NextLoop IT (Pvt) Ltd',
    ogDescription: 'The requested page could not be found on NextLoop IT (Pvt) Ltd.',
    verification,
  });

  const mainHtml = [
    '<div class="max-w-2xl mx-auto px-4 sm:px-6 pt-24 pb-24 text-center space-y-5">',
    '  <span class="text-xs font-mono uppercase tracking-[0.14em] text-[#078CE5]">404 · Route Not Found</span>',
    '  <h1 class="text-3xl sm:text-5xl font-bold">This page does not exist.</h1>',
    '  <p class="text-sm text-[var(--text-secondary)]">The URL may have moved or is not currently published.</p>',
    '  <div><a href="/" class="underline">Return to Homepage</a></div>',
    '</div>',
  ].join('\n');

  return {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
    html: injectIntoTemplate(templateHtml, metaBlock, buildSsrShell(mainHtml)),
  };
}
