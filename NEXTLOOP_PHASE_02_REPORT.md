# NEXTLOOP IT (PVT) LTD — Phase 02 Implementation Report

**Branch:** `corporate-website-v2` (branched from `5e6a998`; `main` untouched)  
**Backup Checkpoint:** Annotated tag `backup/pre-phase-02` at `5e6a998`  
**Status:** Phase 02A (Security & Infrastructure) and Phase 02B (Corporate Website Redesign) implemented and build-verified on `corporate-website-v2`. Not merged into `main` or deployed to production.

---

## 1. Security Fixes (Phase 02A)

Detailed security documentation is also recorded in [NEXTLOOP_PHASE_02A.md](file:///home/kavindu/nextloopitlk/NEXTLOOP_PHASE_02A.md).

- **Eliminated Client-Side `GEMINI_API_KEY` Exposure:**
  - Removed `'process.env.GEMINI_API_KEY'` injection from [vite.config.ts](file:///home/kavindu/nextloopitlk/vite.config.ts).
  - Removed `@google/genai` from client code in [src/components/Chatbot.tsx](file:///home/kavindu/nextloopitlk/src/components/Chatbot.tsx) and routed chat requests to `POST /api/chat`.
  - Created server-only handler [server/lib/chatHandler.ts](file:///home/kavindu/nextloopitlk/server/lib/chatHandler.ts) + Vercel entry [api/chat.ts](file:///home/kavindu/nextloopitlk/api/chat.ts) + Express route in [server.ts](file:///home/kavindu/nextloopitlk/server.ts) with message sanitization, length caps, 15s timeout, 20 req / 10 min sliding-window rate limiting, and safe error responses.
  - **Bundle Verification:** Scanned all 19 generated JS chunks in `dist/assets/` — **0 occurrences** of `GEMINI_API_KEY`, `GoogleGenAI`, or `AIzaSy`.
  - **Manual Action Required:** Rotate any `GEMINI_API_KEY` that was previously built or deployed to Vercel prior to Phase 02A.
- **Hardened Contact API (`/api/contact`):**
  - Unified Vercel ([api/contact.ts](file:///home/kavindu/nextloopitlk/api/contact.ts)) and Express ([server.ts](file:///home/kavindu/nextloopitlk/server.ts)) around [server/lib/contactHandler.ts](file:///home/kavindu/nextloopitlk/server/lib/contactHandler.ts) and [server/lib/security.ts](file:///home/kavindu/nextloopitlk/server/lib/security.ts).
  - Added field normalization/length validation, HTML entity escaping (`escapeHtml`), SMTP header-injection sanitization (`sanitizeHeader`), anti-spam honeypot (`website`) + submission-speed filter, rate limiting (5 req / 15 min per IP), and safe error responses.
  - Sanitized `GET /api/health` in [server.ts](file:///home/kavindu/nextloopitlk/server.ts) to return only `{ "status": "ok" }`.
- **Vercel Routing & Security Headers:**
  - Added [vercel.json](file:///home/kavindu/nextloopitlk/vercel.json) with SPA fallback rewrites (preserving `/api/*`, `/assets/*`, `favicon.svg`, `robots.txt`, `sitemap.xml`), immutable asset caching, and HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- **Upstream Sync Workflow:**
  - Inspected [.github/workflows/sync-upstream.yml](file:///home/kavindu/nextloopitlk/.github/workflows/sync-upstream.yml): merges `nextloopit/nextloopit.git` into `main` only (cannot touch `corporate-website-v2`). Left enabled without modification pending approval.

---

## 2. Architecture Decisions

- **Preserved Approved Stack (Zero Framework Migration):** Kept React 19, Vite 6, TypeScript, Tailwind CSS 4, React Router 7, Three.js, React Three Fiber, GSAP, Lenis, and Vercel serverless architecture. Did **not** install Neon PostgreSQL, Drizzle ORM, or Better Auth in Phase 02.
- **Route-Level Code Splitting & Vendor Chunking:** Configured `manualChunks` in [vite.config.ts](file:///home/kavindu/nextloopitlk/vite.config.ts) (`vendor-react`, `vendor-motion`, `vendor-icons`, `vendor-three`) and lazy-loaded all 12 secondary pages in [src/App.tsx](file:///home/kavindu/nextloopitlk/src/App.tsx).
- **Removed `framer-motion` from Active Frontend Bundle:** Replaced 3 simple transitions (`Navbar`, `ScrollToTopButton`, `Chatbot`) with lightweight CSS transitions, cutting substantial JS weight from initial load.
- **Debounced `ResizeObserver`:** Updated [src/hooks/useSmoothScroll.ts](file:///home/kavindu/nextloopitlk/src/hooks/useSmoothScroll.ts) to debounce `lenis.resize()` and `ScrollTrigger.refresh()` by 160ms.
- **SEO & Future Blog Rendering Evaluation (No Framework Migration):**
  - Implemented `index.html` defaults, `Organization` JSON-LD (verified data only), dynamic per-route `SEOHead`, `public/robots.txt`, and `public/sitemap.xml`.
  - **Client-Side SPA Limitation:** Because this app is currently a client-side SPA, social crawlers and non-JS bots inspecting dynamic `/insights/:slug` or `/products/:slug` URLs will read static `index.html` meta tags rather than route-specific HTML.
  - **Recommended Future Path (Phase 04):** Enable **React Router 7 Framework/SSR mode** (same Vite + React 19 + React Router 7 stack) or Vercel Edge Middleware HTML meta-tag injection + dynamic `/sitemap.xml` and `/rss.xml` serverless endpoints when the database-backed CMS launches.

---

## 3. Design System & Redesigned Components

### Corporate Design System (`src/index.css`, `src/context/ThemeContext.tsx`)
- **Dual Theme Support (Dark Default + Light Mode):** Semantic CSS tokens (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent-primary`, `--accent-secondary`, `--border-subtle`, `--border-strong`) with zero-flash theme initialization in [index.html](file:///home/kavindu/nextloopitlk/index.html) and toggle in [src/components/Navbar.tsx](file:///home/kavindu/nextloopitlk/src/components/Navbar.tsx).
- **Palette:** Graphite & deep navy (`#070A12`, `#0D1322`, `#131B2E`) with refined electric blue (`#3B82F6` / `#2563EB`) and violet (`#8B5CF6` / `#6D28D9`) accents; crisp alabaster/slate light theme (`#F8FAFC`, `#FFFFFF`, `#0F172A`).
- **Typography:** Non-blocking Google Fonts (`Outfit`, `Inter`, `JetBrains Mono`) loaded via `<link rel="preconnect">` in [index.html](file:///home/kavindu/nextloopitlk/index.html).

### Redesigned Components & Pages
- **3D Hero Centerpiece:** [src/three/NextLoopCoreScene.tsx](file:///home/kavindu/nextloopitlk/src/three/NextLoopCoreScene.tsx) + [src/components/HeroCanvas.tsx](file:///home/kavindu/nextloopitlk/src/components/HeroCanvas.tsx) — custom metallic torus-knot loop with dual counter-rotating orbital rings and precision nodes; lazy-loaded after `requestIdleCallback`, paused when offscreen (`IntersectionObserver`) or backgrounded, with an architectural SVG fallback for mobile (`< 768px`), low-core devices, non-WebGL browsers, and `prefers-reduced-motion`.
- **Corporate Shell:** [src/components/Navbar.tsx](file:///home/kavindu/nextloopitlk/src/components/Navbar.tsx) (8 primary items, accessible Products dropdown, theme toggle, Consultation CTA, mobile drawer, scroll progress bar), [src/components/Footer.tsx](file:///home/kavindu/nextloopitlk/src/components/Footer.tsx), [src/components/ContactFormCard.tsx](file:///home/kavindu/nextloopitlk/src/components/ContactFormCard.tsx), [src/components/ScrollToTopButton.tsx](file:///home/kavindu/nextloopitlk/src/components/ScrollToTopButton.tsx).
- **12-Section Homepage:** [src/pages/HomePage.tsx](file:///home/kavindu/nextloopitlk/src/pages/HomePage.tsx) covering Corporate Navigation, Cinematic 3D Hero, Company Introduction, 6 Technology Solutions, Product Ecosystem, Featured Case Studies, Technology Capabilities, NextLoop Studio Showcase (`studio.nextloopit.com` — Upcoming), NextLoop Tools Preview (`tools.nextloopit.com` — Upcoming), NextLoop Insights Preview, Corporate Contact CTA, and Footer.
- **Dedicated Corporate Routes:**
  - `/company` ([CompanyPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/CompanyPage.tsx))
  - `/solutions` ([SolutionsPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/SolutionsPage.tsx))
  - `/products` & `/products/:slug` ([ProductsPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/ProductsPage.tsx), [ProductDetailPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/ProductDetailPage.tsx))
  - `/case-studies` ([CaseStudiesPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/CaseStudiesPage.tsx))
  - `/insights` & `/insights/:slug` (plus `/blog` aliases) with reusable blog UI ([InsightsUI.tsx](file:///home/kavindu/nextloopitlk/src/components/insights/InsightsUI.tsx), [InsightsPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/InsightsPage.tsx), [InsightDetailPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/InsightDetailPage.tsx)) — no fabricated news articles
  - `/tools` ([ToolsPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/ToolsPage.tsx))
  - `/contact` ([ContactPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/ContactPage.tsx))
  - `/privacy-policy` ([PrivacyPolicy.tsx](file:///home/kavindu/nextloopitlk/src/pages/PrivacyPolicy.tsx)) & `/terms` ([TermsPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/TermsPage.tsx))
  - `*` 404 ([NotFoundPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/NotFoundPage.tsx))

---

## 4. Preserved Functionality

- All verified live products & case studies preserved: `shopx.lk`, `OmniDesk`, `Xeviocard`, `SalonSync`, and `ChatLoop` (*In Development*).
- Verified corporate details preserved (`NextLoop IT (Pvt) Ltd`, Sri Lanka, founded April 6, 2026, `hello@nextloopit.com`, `+94 78 892 0777`, LinkedIn, X, Facebook). Zero fabricated stats, registration numbers, team members, or testimonials.
- Contact form email delivery preserved (Nodemailer/Gmail via `EMAIL_USER`/`EMAIL_PASS`) with security hardening.
- AI Chatbot widget preserved and upgraded to call server-side `/api/chat`.
- Existing `/privacy-policy` route preserved, plus backward-compatible aliases (`/about`, `/services`, `/portfolio`, `/blog`, `/terms-and-conditions`).

---

## 5. Bundle Size & Build Comparison (Verified)

| Metric | Phase 01 Baseline | Phase 02B Result | Change |
|---|---:|---:|---:|
| Modules Transformed | `2,687` | `1,739` | **-35.3%** |
| Build Duration (`vite build`) | `49.49s` | `17.37s` | **-64.9%** |
| **Total Initial JS (Raw)** | `848.54 kB` | `452.47 kB` *(app `71.3` + react `230.9` + motion `134.5` + icons `15.8`)* | **-46.7% (-396.07 kB)** |
| **Total Initial JS (Gzip)** | `243.78 kB` | `146.64 kB` *(app `18.49` + react `73.74` + motion `50.73` + icons `3.68`)* | **-39.8% (-97.14 kB)** |
| CSS Bundle (Gzip) | `10.82 kB` | `10.43 kB` | **-3.6%** |
| Secondary Page Chunks | Bundled in main | `0.51 kB – 5.41 kB` each (lazy-loaded) | Code-split |
| Lazy 3D Chunk (`vendor-three` + scene) | `905.07 kB` (`245.79 kB` gz) | `900.03 kB` (`243.39 kB` gz) — deferred via idle callback & paused offscreen | Viewport-paused |

---

## 6. Test Results & Browser Screenshot Status

| Verification Check | Result | Notes |
|---|---|---|
| TypeScript Check (`npm run lint`) | **PASS** | 0 errors |
| Production Build (`npm run build`) | **PASS** | Built in `17.37s`; `robots.txt`, `sitemap.xml`, JSON-LD verified in `dist/` |
| Bundle Secret & SDK Scan (19 JS chunks) | **PASS** | 0 occurrences of `GEMINI_API_KEY`, `GoogleGenAI`, or `AIzaSy` |
| Security Handler Assertions | **PASS** | HTML escaping, header-injection strip, email validation, honeypot, rate limits (`429` + `Retry-After`), safe `503` verified |
| **Live Browser Screenshots & Interactive UI Check** | **BLOCKED (Environment)** | Chrome remote debugging was unavailable (`ENOENT` for `/home/kavindu/.config/google-chrome/DevToolsActivePort`). Once Chrome is launched with remote debugging enabled (`chrome://inspect/#remote-debugging`), re-run the browser visual verification across Desktop (1440px), Tablet (768px), Mobile (390px, 320px), Dark/Light themes, and reduced-motion. |

---

## 7. Known Limitations & Remaining Issues

1. **Before/After Screenshots Pending:** Automated browser screenshots could not be captured because Chrome DevTools remote debugging was not active in the host environment.
2. **Distributed Rate Limiting:** `server/lib/security.ts` falls back to in-memory sliding windows until `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured in Vercel.
3. **Offline `npm audit`:** Run `npm audit` in a networked environment before merging to `main`.
4. **Legacy Unused Files:** Old Phase 01 single-page section files (`src/sections/*`, `src/components/LiquidCanvas.tsx`, `src/three/LiquidScene.tsx`, etc.) remain in the repository untouched so rollback/reference is effortless; they are tree-shaken out of the production build and can be cleaned up in a dedicated housekeeping commit after visual approval.
5. **Credential Rotation:** Rotate any previously deployed `GEMINI_API_KEY`.

---

## 8. Recommended Next Steps

1. **Enable Chrome Remote Debugging & Run Visual QA:** Inspect Desktop, Tablet, Mobile (320px/390px), Dark & Light themes, 3D Hero, WebGL fallback, and console output on `corporate-website-v2`.
2. **Rotate `GEMINI_API_KEY` & Configure Vercel Env Vars:** Set server-only `GEMINI_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, and optionally `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`.
3. **Decide on `sync-upstream.yml`:** Confirm whether to keep or retire daily upstream merges into `main`.
4. **Phase 03 / Phase 04 (Upon Approval):** Provision Neon PostgreSQL + Drizzle ORM + Better Auth, implement NextLoop Insights CMS with RBAC (`SUPER_ADMIN`, `BLOG_MANAGER`, `CONTENT_WRITER`), dynamic `/sitemap.xml` & `/rss.xml`, SSR/Edge meta-injection for SEO, and the human-reviewed Technology News ingestion pipeline.
