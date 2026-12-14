# NEXTLOOP IT (PVT) LTD — PHASE 04 REPORT: PRIVATE ADMIN DASHBOARD & CMS

**Branch:** `corporate-website-v2` (Pre-Phase-04 backup checkpoint: tag `backup/pre-phase-04` at `3ed23e0`)  
**Scope:** Private staff authentication, RBAC, PostgreSQL/Drizzle CMS, TipTap rich-text blog, project portfolio manager, media library, public CMS/SEO integration, and Tech News management foundation. Public homepage design (`ConceptCHero`, Pure Dark `#08090B`, Light `#F5F8FC`, original logo, mouse interactions) preserved without changes to public registration or `main`.

---

## 1. Stage Commits

| Stage | Commit Hash | Summary |
| --- | --- | --- |
| Backup Tag | `3ed23e0` | `backup/pre-phase-04` |
| Phase 04A | `e42dc00` | `ArchitectureSystemsVisual.tsx` SVG visual, Neon PostgreSQL + Drizzle schema (19 tables), Better Auth + RBAC, `bootstrapAdmin.ts`, staff overview/users/audit logs, `noindex` security headers |
| Phase 04B | `ffca864` | TipTap rich-text blog CMS, server HTML sanitization, post revisions + restore, scheduled publishing handler, project portfolio CRUD + galleries + reorder, inquiries, website settings |
| Phase 04C | `4ebcd8b` | Initial Media Library UI, public `/api/public/*` CMS endpoints, `/rss.xml`, dynamic `/sitemap.xml`, `SEOHead` enhancements |
| Phase 04D | `25a5012` | SSRF-safe RSS/Atom parser, Tech News sources & human-reviewed draft conversion pipeline, `AdminNewsPage`, security/regression test suite, and Phase 04 report |
| Cloudinary Migration | *(Current commit)* | Replaced Cloudflare R2 & local disk fallback with official `cloudinary` Node.js SDK, streaming `multipart/form-data` binary uploads, Neon metadata columns (`0001_absent_epoch.sql`), folder organization (`nextloopit/{blog,projects,logos,seo,general}`), delivery optimization presets, and interactive TTY password bootstrap |

---

## 2. Implementation Summary

### Phase 04A — Visual Correction, Database, Auth & RBAC
- **Company Intro Visual:** Replaced the stock keyboard photo in `src/components/home/CompanyIntroSection.tsx` with `src/components/home/ArchitectureSystemsVisual.tsx`, a theme-aware SVG architectural diagram aligned with `ConceptCHero`.
- **Database Schema (`server/db/schema.ts`, migration `drizzle/0000_lyrical_justice.sql`):** Provisioned 19 tables in Neon PostgreSQL 17 (`users`, `sessions`, `accounts`, `verifications`, `roles`, `role_permissions`, `media_assets`, `blog_categories`, `blog_tags`, `blog_posts`, `blog_post_tags`, `post_revisions`, `projects`, `project_images`, `news_sources`, `news_imports`, `contact_inquiries`, `audit_logs`, `website_settings`). Configured IPv4-first DNS resolution and disabled happy-eyeballs auto-selection in `server/db/index.ts` for reliable Node.js + Neon pooling.
- **Staff Auth & RBAC (`server/lib/auth.ts`, `server/lib/authHttp.ts`, `server/lib/rbac.ts`):**
  - Better Auth email/password login with `disableSignUp: true` and HTTP `403` hard block on `/api/auth/sign-up*`.
  - Trusted-origin verification for state-changing requests, HTTP-only cookies, 12-hour session expiration, inactive-account session revocation, and login rate limiting (10 attempts / 15 min per IP).
  - Three roles enforced server-side: `super_admin`, `blog_manager`, `project_manager`.
  - Zero admin/login/dashboard links exposed in `index.html`, public navbar, footer, `robots.txt`, or `sitemap.xml`. `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store` enforced via `vercel.json` and `server.ts`.

### Phase 04B — Admin Dashboard, Blog CMS, Projects, Inquiries & Settings
- **Blog CMS (`server/lib/admin/postsHandler.ts`, `server/lib/sanitize.ts`, `src/pages/admin/AdminPostsPage.tsx`, `src/admin/components/RichTextEditor.tsx`):**
  - TipTap editor (headings, formatting, lists, blockquote, code block, safe links, media picker image insertion, undo/redo) with local draft autosave.
  - Strict server-side sanitization via `sanitizeEditorialHtml` (`sanitize-html`) stripping scripts, inline event handlers, and unsafe protocols (`javascript:`, `data:`) while enforcing `noopener noreferrer` on external links.
  - Supports `draft`, `published`, `scheduled`, and `archived` states, category & tag assignment, SEO overrides, source attribution URLs, revision history snapshots (`post_revisions`) with one-click restore, and scheduled publishing via `/api/admin/cron/publish-scheduled` (`CRON_SECRET` bearer token or `posts:publish` session).
- **Project Portfolio Manager (`server/lib/admin/projectsHandler.ts`, `src/pages/admin/AdminProjectsPage.tsx`):**
  - Supports create, edit, publish/unpublish toggle, delete with confirmation, dragless up/down ordering (`/projects/reorder`), optional logo/cover/gallery (`project_images`), tech stack tags, and SEO fields.
  - Existing unapproved projects (`omnidesk`, `salonsync`, `xeviocard`, `shopx-lk`, `chatloop`) were migrated exclusively as `draft` (`featured: false`).
- **Inquiries & Settings (`server/lib/admin/inquiriesSettingsHandler.ts`, `src/pages/admin/AdminInquiriesPage.tsx`, `src/pages/admin/AdminSettingsPage.tsx`):**
  - Persists validated `/api/contact` submissions into `contact_inquiries` for triage (`new`, `reviewed`, `replied`, `archived`) and manages `website_settings` entries (`site_profile`).

### Phase 04C — Media Library (Cloudinary Integration), Public Content & Dynamic SEO
- **Cloudinary Media Storage (`server/lib/mediaValidation.ts`, `server/lib/storage.ts`, `server/lib/admin/mediaHandler.ts`, `api/admin/media/upload.ts`, `src/pages/admin/AdminMediaPage.tsx`, `src/admin/components/MediaPickerModal.tsx`, `src/lib/cloudinaryUrl.ts`):**
  - Validates magic-byte file signatures exclusively for JPEG, PNG, WebP, and AVIF (rejecting SVG, HTML, scripts, executables, and MIME spoofing), caps decoded uploads at 3 MB, inspects image dimensions, and enforces authenticated staff upload rate limiting (`30 uploads / 10 min`).
  - Streams binary `multipart/form-data` directly to `POST /api/admin/media/upload` without Base64 overhead (`bodyParser: false` on Vercel). Uses authenticated server-side Cloudinary SDK uploads organized into `nextloopit/blog`, `nextloopit/projects`, `nextloopit/logos`, `nextloopit/seo`, and `nextloopit/general` with unique UUID public IDs and orphan cleanup on DB failures.
  - Persists Cloudinary metadata in Neon PostgreSQL (`0001_absent_epoch.sql`: `provider`, `cloudinary_asset_id`, `format`, `folder`, plus `storage_key` for `public_id` and `url` for `secure_url`). Never silently falls back to local disk in production.
  - Applies controlled Cloudinary delivery presets (`f_auto, q_auto`, bounded widths for thumbnails/cards/articles/OG cards) while keeping project logos and screenshots at `'original'` quality.
  - Reference-checked deletion (`DELETE /media/:id`) returns `409` with blocking post/project references unless explicitly forced, and destroys Cloudinary assets via stored `public_id` with CDN invalidation.
- **Public Content API & Dynamic SEO (`server/lib/publicRouter.ts`, `api/public/[...route].ts`, `src/lib/publicApi.ts`, `src/components/SEOHead.tsx`):**
  - `/api/public/posts`, `/api/public/posts/:slug`, `/api/public/projects`, `/api/public/projects/:slug` strictly filter for `published` records (`draft`/`scheduled`/`archived` return `404` anonymously; `?preview=1` works only with verified staff cookies + `posts:read` / `projects:read` and sets `Cache-Control: no-store`).
  - Integrated into `InsightsPage.tsx`, `InsightDetailPage.tsx` (with `Article` JSON-LD and OG/Twitter image tags), `InsightsPreviewSection.tsx`, `ProductEcosystemSection.tsx`, `SelectedWorkSection.tsx`, `ProductsPage.tsx`, `ProductDetailPage.tsx`, and `CaseStudiesPage.tsx`.
  - Replaced static `public/sitemap.xml` with dynamic Neon-backed `/sitemap.xml` and `/rss.xml` (rewritten in `vercel.json` and mounted directly in `server.ts`), excluding all `/admin*` and `/api*` paths.

### Phase 04D — Tech News Management Foundation
- **SSRF-Safe RSS/Atom Ingestion & Review Queue (`server/lib/rssParser.ts`, `server/lib/admin/newsHandler.ts`, `src/pages/admin/AdminNewsPage.tsx`):**
  - Validates feed URLs (`https://` required; rejects localhost, `.local`, `.internal`, RFC1918/loopback/CGNAT/link-local/metadata IPs both lexically and after `dns.lookup(..., { all: true })`).
  - Rejects external paid news APIs cleanly (`type: "rss"` only).
  - Deduplicates imported and manually queued items by canonicalized `sourceUrl` and SHA-256 `contentHash` (`409` on duplicates).
  - Human review workflow (`pending`, `approved`, `rejected`, `duplicate`, `converted`) with attribution/license display and editable summary/AI-summary draft notes.
  - `POST /api/admin/news/imports/:id/convert` enforces `status: 'draft'` unconditionally, attaches source attribution blockquote, links `sourceUrl`, creates a `post_revisions` snapshot, and never auto-publishes.

---

## 3. Required Environment Variables

Configure these server-only variables in `.env` (local) or Vercel Project Settings (Production/Preview). Never expose any of them with a `VITE_` prefix:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=verify-full` recommended) |
| `BETTER_AUTH_SECRET` | Cryptographic signing secret for sessions (at least 32 hex chars, e.g. `openssl rand -hex 32`) |
| `BETTER_AUTH_URL` | Canonical application base URL (e.g. `https://www.nextloopit.com` or `http://localhost:3000`) |
| `APP_ORIGIN` | Allowed CORS/origin URL and sitemap/RSS canonical base |
| `BOOTSTRAP_ADMIN_EMAIL` | One-time Super Admin email used only when running `npm run admin:bootstrap` |
| `BOOTSTRAP_ADMIN_PASSWORD` | One-time Super Admin password (>=10 chars) used only during initial bootstrap |
| `BOOTSTRAP_ADMIN_NAME` | Optional display name for initial Super Admin account |
| `CRON_SECRET` | Bearer secret protecting `/api/admin/cron/publish-scheduled` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for server-side media uploads & delivery |
| `CLOUDINARY_API_KEY` | Cloudinary API key (server-only) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (server-only, never exposed to client bundles) |
| `CLOUDINARY_FOLDER` | Root Cloudinary asset folder (defaults to `nextloopit`) |
| `GEMINI_API_KEY` | Server-only Google Gemini API key used by `/api/chat` |
| `GEMINI_MODEL` | Optional Gemini model override (defaults to `gemini-2.5-flash`) |
| `EMAIL_USER` | SMTP/Gmail username for `/api/contact` outbound notifications |
| `EMAIL_PASS` | SMTP app password for `/api/contact` |
| `CONTACT_RECIPIENT_EMAIL` | Destination inbox for contact inquiries |
| `UPSTASH_REDIS_REST_URL` | Optional (strongly recommended in production) Upstash Redis REST URL for shared serverless rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Optional Upstash Redis REST token |

---

## 4. Database Migration, Bootstrap & Cron Instructions

1. **Apply Database Migrations:**
   ```bash
   npm run db:migrate
   ```
   (If modifying `server/db/schema.ts` in future phases, run `npm run db:generate` first, inspect generated SQL in `drizzle/`, then run `npm run db:migrate`.)

2. **Bootstrap Initial Super Admin (One-Time Setup):**
   Ensure `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` are set, then run:
   ```bash
   npm run admin:bootstrap
   ```
   The script seeds all 3 roles/permissions, seeds `site_profile` settings, migrates legacy unpublished portfolio items as `draft` if absent, and creates the Super Admin account idempotently (existing accounts are preserved and passwords are never overwritten).

3. **Scheduled Blog Publishing Setup:**
   Add a Vercel Cron entry (or external scheduler) hitting `POST /api/admin/cron/publish-scheduled` every 5–15 minutes with `Authorization: Bearer $CRON_SECRET`. Public `/api/public/posts` and `/sitemap.xml` requests also run a 60-second throttled opportunistic check (`publishDueScheduledPosts`).

---

## 5. Evaluation of SSR / Prerendering Options for `/insights/:slug` SEO

NextLoop IT currently runs as a client-rendered Vite + React 19 SPA deployed to Vercel (`vercel.json`) with Node/Express functions (`api/`). To ensure search engines and social link unfurlers (Slack, LinkedIn, X, WhatsApp) receive article-specific `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:title`, `og:description`, `og:image`), and `Article` JSON-LD on `/insights/:slug` **without migrating to Next.js or rewriting the router**, three architectures were evaluated:

1. **Vercel Edge / Serverless HTML Meta-Injection (Recommended Next Step):**
   - Route `/insights/:slug` (and optionally `/products/:slug`) in `vercel.json` to a lightweight serverless or Edge handler that reads the built `dist/index.html` shell, fetches only the published article's SEO columns (`title`, `seoTitle`, `excerpt`, `metaDescription`, `ogImageUrl`, `featuredImageUrl`, `publishedAt`) from Neon (with short CDN cache `s-maxage=300, stale-while-revalidate=600`), and replaces `<title>`, meta tags, canonical `<link>`, and JSON-LD before returning `index.html`.
   - *Pros:* Zero framework migration, dynamic instant updates when an article publishes or changes, full social card support for crawlers that do not execute JavaScript, preserves existing client SPA hydration.
2. **Build-Time Static Prerendering (Playwright / Vite SSG Script):**
   - Query Neon during `vercel build` to emit static HTML files per published post.
   - *Cons:* Newly published or scheduled CMS posts would require triggering a Vercel Deploy Hook (`VERCEL_DEPLOY_HOOK_URL`) after each publish/unpublish action to appear in static HTML.
3. **Full Vite SSR Server Middleware:**
   - Render the React tree on every request via `renderToString` in a Vercel function.
   - *Cons:* Higher cold-start complexity and maintenance overhead across GSAP/Lenis browser-only animation modules compared to lightweight meta-injection.

**Recommendation:** Adopt **Option 1 (Vercel HTML Meta-Injection for `/insights/:slug`)** in a lightweight follow-up if social unfurl previews on non-JS crawlers become a priority, while `/sitemap.xml` and `/rss.xml` already provide complete server-rendered XML discovery today.

---

## 6. Verification Results & Bundle Measurements

### Build, Typecheck & Secret Exposure (`npm run lint && npm run build`)
- `tsc --noEmit`: **Passed (0 errors)**.
- `vite build`: **Passed in 6.35s**.
- **Public Initial JS Bundle:** `495.48 kB` raw / **`156.29 kB` gzip** (`vendor-react` `74.25 kB` + `vendor-motion` `50.73 kB` + `vendor-icons` `6.28 kB` + `index` `25.03 kB` gzip).
- **Lazy Code-Split Admin & Editor Chunks (zero impact on public routes):**
  - `vendor-editor` (TipTap + ProseMirror): `424.96 kB` raw / `135.56 kB` gzip
  - `AdminPostsPage`: `27.89 kB` / `6.52 kB` gzip
  - `AdminProjectsPage`: `19.76 kB` / `4.62 kB` gzip
  - `AdminNewsPage`: `17.74 kB` / `4.32 kB` gzip
  - `AdminMediaPage`: `11.49 kB` / `3.57 kB` gzip
- **Dist Secret & Public Link Scan:** Verified `CLEAN_DIST_NO_SECRET_VALUES` across `dist/` and `CLEAN_PUBLIC_NO_ADMIN_LINKS` across `index.html`, `src/components/Navbar.tsx`, and `src/components/Footer.tsx`.

### Database, Security, API & Browser E2E Verification (Against Live Neon DB & Headless Chrome)
All checks executed against the live Neon `nextloop-it-cms` database and production server (`server.ts` with `NODE_ENV=production`) and cleaned up afterwards:
- **Phase 04B (`qa_phase_04b.mjs`):** Category creation (`201`), post creation with server-side XSS stripping (`<script>` & `javascript:` href removed, `rel="noopener noreferrer"` enforced), revision creation + restore (`200`), scheduled post auto-publish trigger (`200`), Project Manager vs Blog Manager RBAC (`403` cross-role denial), project gallery persistence + publish + reorder (`200`), contact submission persisted to `contact_inquiries` (`200`), TipTap `.ProseMirror` + 5 legacy draft rows verified in Chrome (`overflowX: false`, `consoleErrors: []`).
- **Phase 04C (`qa_phase_04c.mjs`):** Spoofed SVG upload rejected (`400`), oversized payload rejected (`400`), 2×2 PNG upload (`201`, extracted `2x2` dims), `/uploads/` serving (`200`), referenced media delete blocked (`409`), unauthenticated draft `/api/public/posts/:slug` & `?preview=1` blocked (`404`), staff `?preview=1` allowed (`200`, `isPreview: true`), published post visible on `/api/public/posts`, `/sitemap.xml`, and `/rss.xml`, all 5 legacy projects (`omnidesk`, `salonsync`, `xeviocard`, `shopx-lk`, `chatloop`) verified `404` publicly and absent from `/sitemap.xml`, unreferenced media clean delete (`200`), `AdminMediaPage` & `InsightDetailPage` rendered with `overflowX: false` and `consoleErrors: []`.
- **Phase 04D (`qa_phase_04d.ts`):**
  - Unauthenticated `/api/admin/me` -> `401`, `/api/auth/sign-up/email` -> `403`, `/admin` `X-Robots-Tag: noindex, nofollow, noarchive`, unauthenticated browser `/admin` redirects to `/admin/login`.
  - Logout invalidates session (`401`), repeated failed logins trigger `429` rate limit.
  - Strict RBAC: Blog Manager denied `403` on `/users`, `DELETE /media/:id`, and `POST /news/sources`; Project Manager denied `403` on `/news/imports`.
  - SSRF rejected (`400`) on `127.0.0.1` and `169.254.169.254`; paid news API source rejected (`400`).
  - Manual queue (`201`), duplicate canonical URL / SHA-256 `contentHash` rejected (`409`), human review approval (`200`), draft-only conversion (`201`, `status === 'draft'`, `sourceUrl` preserved, `404` anonymously).
  - `/admin/news` dark & light themes + `390px` mobile viewports on `/admin/news` and `/insights` verified with `overflowX: false` and `consoleErrors: []`.

---

## 7. Remaining Limitations & Production Readiness Checklist

1. **Cloudinary Credentials Required:** Media uploads require `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_FOLDER` (`nextloopit`) in `.env` (local) and Vercel environment settings (production). Unconfigured environments return HTTP `503` with guidance rather than falling back to local filesystem storage. Also note that Cloudinary `upload` delivery URLs are public CDN URLs, so confidential or unapproved client assets must not be uploaded before approval.
2. **Distributed Rate Limiting:** In-memory rate limiting resets across serverless cold starts unless `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured in Vercel.
3. **Production Staff Provisioning:** Neon currently contains 0 staff user rows (`users: 0`) and only the 5 legacy projects in `draft` state. Run `npm run admin:bootstrap` with production credentials prior to first login, and change the password or rotate secrets as needed.
4. **Vercel Cron:** Add a `crons` entry in `vercel.json` or an external cron caller targeting `/api/admin/cron/publish-scheduled` with `CRON_SECRET` when scheduled publishing cadence tighter than opportunistic public traffic triggers is desired.
