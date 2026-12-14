# NEXTLOOP IT (PVT) LTD — Technical & Architectural Audit Report (Phase 01)

**Date:** December 14, 2026  
**Repository:** `/home/kavindu/nextloopitlk` (`origin`: `https://github.com/imkavindu/nextloopitlk.git`)  
**Audited Commit:** `5e6a998` (`main`, working tree clean)  
**Audit Scope:** Full read-only codebase inspection, non-destructive typecheck & production build verification, security/SEO/performance review, and transformation roadmap. No application code, dependencies, git history, or deployments were modified.

---

## Verification Methodology: Verified Facts vs. Assumptions

Throughout this document:
- **[VERIFIED]** indicates facts directly observed in repository files, git metadata, installed `node_modules`, or command output (`tsc --noEmit`, `vite build`).
- **[ASSUMPTION / UNVERIFIED]** indicates items outside the local repository (e.g., live Vercel dashboard settings, DNS/domain config, production environment variables, online `npm audit` advisory database, external product status).

---

## 1. Current Project Status

### Executive Summary
- **Overall Health [VERIFIED]:** The application compiles cleanly (`tsc --noEmit` exits `0`, `vite build` succeeds in `49.49s`). It is a single-page React marketing site with one secondary route (`/privacy-policy`), an Express dev/runtime server (`server.ts`), and one Vercel serverless function (`api/contact.ts`).
- **Brand & Positioning Gap [VERIFIED]:** Although recent commits added polished motion/3D primitives (GSAP, Lenis, Three.js shader blob, custom cursor, Web Audio synth), the copy, structure, and UX still read like an **aggressive solo-agency / direct-response landing page** rather than an established corporate technology company:
  - Copy examples: *"Most websites are digital graveyards"*, *"weaponize conversion psychology"*, *"Stop Dreaming. Start Dominating."*, *"Only 2 project slots available for May."* (`src/data/content.ts`, `src/sections/About.tsx`, `src/sections/Contact.tsx`).
  - Only 1 marketing page + 1 privacy policy page; no About Company page, no individual product/solution pages, no Terms & Conditions, no Blog/CMS, no Free Tools directory, and no light theme (light mode was added in commit `07448a8` and later removed in `fff8c04` in favor of dark-only CSS).
- **Critical Blockers Found [VERIFIED]:**
  1. **Client-side API key exposure:** `GEMINI_API_KEY` is inlined into the browser bundle via `vite.config.ts` and used directly in `src/components/Chatbot.tsx`.
  2. **Missing SPA routing config for Vercel:** No `vercel.json` exists; direct navigation or refresh on `/privacy-policy` (and any future routes) will 404 on Vercel unless configured externally.
  3. **Severe SEO deficit:** `index.html` lacks meta descriptions, Open Graph tags, canonical URLs, structured data, `robots.txt`, and `sitemap.xml`, and the app is a pure client-side SPA.
  4. **Unprotected Contact API:** `POST /api/contact` has HTML injection in email templates, no rate limiting or bot protection, and returns raw server errors.
  5. **Large JS bundles:** Main bundle is `848.54 kB` (`243.78 kB` gzip) and lazy 3D chunk is `891.81 kB` (`240.42 kB` gzip).

### Git & Repository Status [VERIFIED]
- **Active Branch:** `main` (synced with `origin/main`, working tree clean).
- **Remote:** `origin` -> `https://github.com/imkavindu/nextloopitlk.git`.
- **CI/Automation:** `.github/workflows/sync-upstream.yml` runs daily at `02:00 UTC` (and via `workflow_dispatch`) to merge `nextloopit/nextloopit.git` (`main`) into `origin/main` using `--allow-unrelated-histories`.
- **Recent Commit History:**
  - `5e6a998` — Add SalonSync multi-tenant appointment SaaS to portfolio
  - `d03c0b9` — Fix scroll boundary and ResizeObserver for high-resolution monitors
  - `9b9f91b` — Update OmniDesk card, add Xeviocard, fix grid alignment, clean up hero background
  - `fff8c04` — Upgrade UI/UX with GSAP, Lenis smooth scroll, and Three.js 3D canvas
  - `07448a8` — Add light mode support and ChatLoop project *(light mode subsequently removed in `fff8c04`)*
  - `de72250` — Integrate React Router for navigation

---

## 2. Existing Technology Stack

### Runtime & Tooling [VERIFIED]
| Layer | Tool / Package | Declared Range | Installed Version | Notes |
|---|---|---|---|---|
| Runtime | Node.js | — | `v24.18.0` | Local environment |
| Package Manager | npm (`package-lock.json`) | — | `11.16.0` | Lockfile present (245 KB) |
| Frontend Framework | React / React DOM | `^19.0.0` | `19.2.5` | React 19 with `StrictMode` |
| Bundler | Vite (`@vitejs/plugin-react`) | `^6.2.0` | `6.4.2` | SPA mode; `package.json` name is still `"react-example"` |
| Language | TypeScript | `~5.8.2` | `5.8.3` | `strict` mode is **NOT** enabled in `tsconfig.json` |
| Styling | Tailwind CSS (`@tailwindcss/vite`) | `^4.1.14` | `4.2.2` | Tailwind v4 `@theme` syntax in `src/index.css` |
| Routing | `react-router-dom` | `^7.15.0` | `7.15.0` | Client-side `BrowserRouter` only |
| 3D Graphics | `three`, `@react-three/fiber`, `@react-three/drei` | `0.185.1`, `9.7.0`, `10.7.7` | `0.185.1`, `9.7.0`, `10.7.7` | React 19 compatible R3F v9 |
| Motion & Scroll | `gsap`, `lenis`, `motion` | `^3.15.0`, `1.3.25`, `^12.23.24` | `3.15.0`, `1.3.25`, `12.38.0` | Two animation engines (`gsap` + `motion`) loaded together |
| Icons | `lucide-react` | `^0.546.0` | `0.546.0` | Used across UI |
| AI SDK | `@google/genai` | `^1.29.0` | `1.49.0` | **Imported client-side in `Chatbot.tsx`** |
| Backend / Serverless | `express`, `@vercel/node`, `tsx`, `dotenv` | `^4.21.2`, `^3.0.0`, `^4.21.0`, `^17.2.3` | `4.22.1`, `3.2.29` | Dual Express + Vercel handler setup |
| Email | `nodemailer`, `@getbrevo/brevo` | `^8.0.5`, `^5.0.4` | `8.0.5`, `5.0.4` | `nodemailer` used with Gmail; `@getbrevo/brevo` is **unused** |
| Unused / Misplaced Deps | `@types/nodemailer`, `autoprefixer` | `^8.0.0`, `^10.4.21` | Installed | `@types/nodemailer` is in `dependencies` instead of `devDependencies`; `autoprefixer` is unnecessary with Tailwind v4 |

### Project Directory Structure [VERIFIED]
```text
.
├── api/
│   └── contact.ts              # Vercel serverless POST /api/contact (Nodemailer/Gmail)
├── public/
│   └── favicon.svg             # Brand SVG favicon (blue-to-emerald gradient, brackets + loop)
├── src/
│   ├── components/
│   │   ├── AuroraBackground.tsx  # GSAP-animated floating blurred gradient orbs
│   │   ├── Chatbot.tsx           # Gemini AI chat widget (client-side API key usage!)
│   │   ├── CustomCursor.tsx      # GSAP magnetic dot + ring cursor (fine pointer only)
│   │   ├── Footer.tsx            # Single-row footer with brand, social links, privacy link
│   │   ├── LiquidCanvas.tsx      # Lazy-loaded R3F WebGL canvas with capability/visibility guards
│   │   ├── Navbar.tsx            # Fixed nav, scroll progress bar, mobile menu, SoundToggle
│   │   ├── NoiseOverlay.tsx      # Full-screen inline SVG feTurbulence film grain
│   │   ├── ScrollToTopButton.tsx # Circular SVG scroll-progress back-to-top button
│   │   ├── SectionHeading.tsx    # Reusable GSAP ScrollTrigger section header
│   │   ├── SoundToggle.tsx       # 4-bar equalizer toggle for Web Audio UI sounds
│   │   ├── SplitText.tsx         # Accessible word/char/clip GSAP text reveal
│   │   └── TiltCard.tsx          # Glassmorphic 3D pointer-tilt card wrapper
│   ├── data/
│   │   └── content.ts            # Hardcoded services, 5 projects/products, 6 verticals
│   ├── hooks/
│   │   ├── useGsap.ts            # useGsapContext, useRevealOnScroll, useParallax
│   │   ├── useInteractions.ts    # useTilt, useMagnetic, useCountUp
│   │   ├── useSmoothScroll.ts    # Lenis + ScrollTrigger lifecycle & ResizeObserver
│   │   └── useSound.ts           # useSound, useGlobalSoundFx (delegated pointer audio)
│   ├── lib/
│   │   ├── audio.ts              # Zero-asset Web Audio API oscillator synth
│   │   ├── gsap.ts               # GSAP + ScrollTrigger registration, easing/duration tokens
│   │   └── lenis.ts              # Lenis smooth scroll synced to GSAP ticker
│   ├── pages/
│   │   └── PrivacyPolicy.tsx     # Static privacy policy page
│   ├── sections/
│   │   ├── About.tsx             # Competitive pitch section + 100% Commitment counter
│   │   ├── Contact.tsx           # Contact form + WhatsApp/email aside
│   │   ├── Hero.tsx              # Headline, CTAs, verticals marquee, scroll cue
│   │   ├── Portfolio.tsx         # 5-card project grid with parallax & tilt
│   │   ├── RiskReversal.tsx      # 3 trust pillars panel
│   │   └── Services.tsx          # 4-card service grid
│   ├── three/
│   │   ├── LiquidScene.tsx       # R3F icosphere liquid blob + 340-point ParticleField
│   │   └── liquidShader.ts       # Custom GLSL simplex-noise vertex & Fresnel fragment shader
│   ├── App.tsx                   # Router, global overlays, layout shell
│   ├── index.css                 # Tailwind v4 theme, glass/glow/cursor/noise/reduced-motion CSS
│   └── main.tsx                  # React root mount
├── .github/workflows/sync-upstream.yml
├── .env.example
├── .gitignore
├── index.html
├── metadata.json                 # AI Studio app metadata
├── package.json
├── server.ts                     # Express dev/prod server (Vite middleware + /api/health + /api/contact)
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Route Inventory

### Frontend Routes [VERIFIED]
| Path | Component | Type | Anchors / Notes |
|---|---|---|---|
| `/` | `Home` (`src/App.tsx`) | Client-side SPA | Sections: Hero, `#services`, `#portfolio`, `#about`, RiskReversal, `#contact` |
| `/privacy-policy` | `PrivacyPolicy` (`src/pages/PrivacyPolicy.tsx`) | Client-side SPA | Static legal text ("Last Updated: May 2026") |
| `*` (404) | **None** | Missing | Unmatched routes render blank `<main>` inside Navbar/Footer |

### Backend / API Routes [VERIFIED]
| Endpoint | File(s) | Method | Behavior |
|---|---|---|---|
| `/api/contact` | `api/contact.ts` (Vercel) & `server.ts` (Express) | `POST` | Sends contact inquiry via Gmail SMTP (`nodemailer`) to `nextloopit@gmail.com` |
| `/api/health` | `server.ts` only | `GET` | Returns `{ status: "ok", env: { hasEmailUser, hasEmailPass, userHasSpaces, passHasSpaces, userHasQuotes } }` |

### Target Structure Gap (Compared to Long-Term Vision)
Missing routes to be introduced in future phases: `/about`, `/solutions` (or `/services`), `/products`, `/products/:slug`, `/portfolio` (and `/case-studies/:slug`), `/blog`, `/blog/:slug`, `/tools`, `/contact`, `/terms-and-conditions`, `/admin/*`, `/sitemap.xml`, `/rss.xml`, `/robots.txt`, and a dedicated 404 page.

---

## 4. Existing Functionality & Verified Business Data

### Verified Company & Contact Information (from codebase)
- **Brand Name:** NextLoop IT (`NextLoop IT (Pvt) Ltd` per corporate vision)
- **Domain:** `nextloopit.com` (`https://www.nextloopit.com/`)
- **Founded Date:** April 6, 2026 *(verified in `src/components/Chatbot.tsx` system prompt)*
- **Location:** Sri Lanka *(verified in `src/components/Chatbot.tsx`)*
- **Phone / WhatsApp:** `+94 78 892 0777` (`https://wa.me/94788920777`)
- **Public Email:** `hello@nextloopit.com` *(Contact section & Privacy Policy)*
- **Form Recipient Email:** `nextloopit@gmail.com` *(hardcoded in `server.ts` and `api/contact.ts`)*
- **Social Links:**
  - Facebook: `https://web.facebook.com/nextloopit`
  - X: `https://x.com/NextloopIT`
  - LinkedIn: `https://www.linkedin.com/company/nextloopit/`

### Verified Existing Products & Projects (`src/data/content.ts`)
| Name | Current Category | Current Status | External URL |
|---|---|---|---|
| **shopx.lk** | High-Traffic Marketplace | Live / Case Study | `https://shopx.lk` |
| **OmniDesk** | Autonomous Commerce Engine | Live | `https://omnidesksl.vercel.app` |
| **Xeviocard.com** | NFC Digital Hardware & Commerce | Live | `https://xeviocard.com` |
| **SalonSync** | Multi-Tenant SaaS Platform | Live | `https://salonsync-three.vercel.app/` |
| **ChatLoop** | Conversational AI Suite | `isComingSoon: true` | `#contact` (Early Access) |

*(Note: Live availability of external product URLs was not probed during this offline sandbox audit — **[UNVERIFIED]**.)*

### Existing Interactive & Technical Features [VERIFIED]
- **WebGL Liquid 3D Background (`LiquidCanvas` + `LiquidScene` + `liquidShader`):** Simplex-noise displaced icosphere + 340-point particle field reacting to cursor and scroll; lazy-loaded via `requestIdleCallback`, paused when tab is hidden, capped at `dpr={[1, 1.5]}`, disabled on viewports `< 768px`, and renders a static mesh under `prefers-reduced-motion`.
- **Smooth Scroll & Scroll Choreography:** Lenis synchronized to GSAP's ticker (`src/lib/lenis.ts`, `src/hooks/useSmoothScroll.ts`), ScrollTrigger reveals, parallax, scroll-progress bar in Navbar, and circular progress ring on `ScrollToTopButton`.
- **Micro-Interactions:** `TiltCard` / `useTilt`, `useMagnetic`, `useCountUp`, `CustomCursor` with `data-cursor` context labels, and opt-in Web Audio API UI sound effects (`SoundToggle` + `src/lib/audio.ts`).
- **AI Chatbot (`Chatbot.tsx`):** Floating dialog using Gemini (`gemini-3-flash-preview`), Escape-to-close, conversation history in component state.
- **Contact Form (`Contact.tsx`):** Submits `{ name, email, service, message }` to `/api/contact` with loading/success/error states.
- **Database, Auth, Admin Dashboard:** **None** currently exist.

---

## 5. Problems, Risks & Vulnerabilities

### A. Security Vulnerabilities [VERIFIED]
| Severity | Issue | Location | Impact & Remediation |
|---|---|---|---|
| **CRITICAL** | **Client-Side `GEMINI_API_KEY` Exposure** | `vite.config.ts:11`, `src/components/Chatbot.tsx:49-61` | `vite.config.ts` inlines `GEMINI_API_KEY` into the public JS bundle. Any user can extract the key from DevTools and abuse quota/billing. **Fix:** Move Gemini calls to a server-side endpoint (`/api/chat`) with rate limiting, input length caps, and server-only env vars; remove `define` in `vite.config.ts`. |
| **HIGH** | **HTML Injection & Header Injection in Contact Email** | `api/contact.ts:37-52`, `server.ts:65-80` | `name`, `email`, `service`, `message` are interpolated raw into HTML email markup and `subject`. **Fix:** Escape all HTML entities, strip CR/LF from subject/headers, and validate with Zod. |
| **HIGH** | **No Rate Limiting or Bot Protection on `/api/contact`** | `api/contact.ts`, `server.ts` | Anyone can flood `POST /api/contact`, exhausting Gmail SMTP limits and spamming `nextloopit@gmail.com`. **Fix:** Add IP/sliding-window rate limiting (e.g., Upstash Redis or edge rate-limit), honeypot field, and/or Turnstile. |
| **MEDIUM** | **Weak Input Validation & Error Leakage** | `api/contact.ts:14-60`, `server.ts:35-88` | Only checks truthiness (no email regex, no max length). Returns raw `error.message` on 500s. `GET /api/health` leaks env var formatting details (`hasEmailPass`, `passHasSpaces`). **Fix:** Validate payload schemas strictly, return generic client error messages, and remove env metadata from `/api/health`. |
| **MEDIUM** | **Missing HTTP Security Headers** | Deployment / `server.ts` | No `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, or `Referrer-Policy`. **Fix:** Configure headers in `vercel.json` and Express middleware. |
| **LOW** | **Fragile Gmail SMTP Setup** | `api/contact.ts`, `server.ts` | Uses Gmail App Password with 5s timeouts and hardcoded `to: "nextloopit@gmail.com"`. **Fix:** Migrate to transactional email API (Brevo is already in `package.json`, or Resend) with verified domain (`hello@nextloopit.com`) and env-configured recipient. |
| **UNVERIFIED** | **Dependency CVE Audit (`npm audit`)** | `package-lock.json` | Offline sandbox prevented querying the npm advisory registry. **Action:** Run `npm audit` in a networked environment before Phase 02. |

### B. Performance & Bundle Issues [VERIFIED]
1. **Oversized Initial JS Bundle (`848.54 kB` / `243.78 kB` gzip):**
   - `@google/genai` is bundled into the main chunk even if the user never opens the chatbot.
   - Both `gsap` **and** `motion` (Framer Motion) are loaded on initial paint, even though `motion` is only used for 3 simple mount/unmount transitions (`Navbar` mobile drawer, `ScrollToTopButton`, `Chatbot` dialog).
2. **Oversized Lazy 3D Chunk (`891.81 kB` / `240.42 kB` gzip):**
   - Importing `<Float>` from `@react-three/drei` pulls in substantial transitive modules (`three-mesh-bvh`, etc.) when a 5-line sine wave in `useFrame` would achieve the same float effect with zero `@react-three/drei` overhead.
3. **Render-Blocking Font Import:**
   - `@import url('https://fonts.googleapis.com/...')` in `src/index.css:1` blocks CSS parsing until Google Fonts responds. Should use `<link rel="preconnect">` + `<link rel="stylesheet">` in `index.html` or self-hosted `@fontsource` fonts.
4. **Unthrottled `ResizeObserver` on `document.body`:**
   - `src/hooks/useSmoothScroll.ts:31-35` runs `lenis.resize()` and `ScrollTrigger.refresh()` synchronously on every body resize without debouncing, risking layout thrashing when forms, accordions, or chat panels resize.
5. **Unoptimized External Images:**
   - All portfolio/about images are hotlinked Unsplash URLs without explicit `width`/`height` (CLS risk), responsive `srcset`, or local/CDN WebP/AVIF assets.
6. **GPU Compositing Load:**
   - Simultaneous `.glass` (`backdrop-filter: blur(18px)`), `.orb` (`filter: blur(110px)`), `.noise-overlay` (`feTurbulence` SVG + `mix-blend-mode: overlay`), and WebGL `<Canvas>` can cause frame drops on integrated GPUs.

### C. SEO & Discoverability Deficits [VERIFIED]
- `index.html` contains only `<title>`, charset, viewport, and favicon.
- Missing `<meta name="description">`, Open Graph (`og:title`, `og:description`, `og:image`, `og:url`), Twitter Cards, canonical tags, JSON-LD structured data, `public/robots.txt`, and `sitemap.xml`.
- Client-side SPA rendering means social link previews and search crawlers for future `/blog/:slug` and `/products/:slug` pages will see an empty `<div id="root"></div>` unless SSR/prerendering or edge meta-injection is added.

### D. Mobile Responsiveness, Accessibility & UX Gaps [VERIFIED]
- **No Light Mode:** `src/index.css` is hardcoded dark-only (`--color-void: #05070d`), conflicting with the requirement for professional dark and light themes.
- **Hover-Only Affordances:** In `Services.tsx:92`, *"Learn more"* only appears on hover and is a non-clickable `<span>`. On touch devices, hover overlays in `Portfolio.tsx` are inaccessible.
- **Fixed Control Overlap Risk:** `ScrollToTopButton.tsx:53` hardcodes `style={{ bottom: '5.5rem' }}` (overriding Tailwind classes), which can crowd the `Chatbot` button/dialog on small mobile viewports.
- **Stale / Non-Corporate Copy:** Hardcoded *"Only 2 project slots available for May."* (`Contact.tsx:242`) and *"Last Updated: May 2026"* (`PrivacyPolicy.tsx:91`).
- **Missing `vercel.json`:** Direct visits to `/privacy-policy` or future routes will fail on Vercel without SPA fallback rewrites.
- **No Automated Tests & Loose TypeScript Config:** Zero test files/runners; `tsconfig.json` lacks `"strict": true`; no ESLint/Prettier setup.

---

## 6. Features & Assets That Must Be Preserved

1. **Verified Product & Case Study Portfolio:** `shopx.lk`, `OmniDesk`, `Xeviocard.com`, `SalonSync`, and `ChatLoop` (explicitly marked *Coming Soon*).
2. **Brand Identity Core:** `public/favicon.svg` motif, blue/cyan/emerald corporate tech palette (refined and extended for light + dark themes), `Outfit` + `Inter` typography foundation.
3. **Working Integrations & Contact Channels:**
   - Contact form delivery pipeline (`/api/contact` -> hardened and migrated cleanly).
   - Direct WhatsApp (`+94 78 892 0777`), direct email (`hello@nextloopit.com`), and verified social links (Facebook, X, LinkedIn).
   - AI Assistant widget (`Chatbot.tsx` UI preserved, backend moved to secure `/api/chat`).
4. **High-Value Reusable Engineering Primitives:**
   - `src/lib/gsap.ts` & `src/hooks/useGsap.ts` (StrictMode-safe `gsap.context()` + `prefersReducedMotion()` guards).
   - `src/lib/lenis.ts` & `src/hooks/useSmoothScroll.ts` (single rAF loop sync, after debouncing `ResizeObserver`).
   - `src/components/LiquidCanvas.tsx` performance guards (WebGL check, `requestIdleCallback`, visibility pause, DPR cap, mobile fallback).
   - `src/components/SplitText.tsx` (accessible `aria-label` + hidden visual spans), `TiltCard.tsx`, `useMagnetic`, `useCountUp`, and optional `SoundToggle` / `src/lib/audio.ts`.
5. **Existing Route Continuity:** `/` and `/privacy-policy` URLs preserved with zero SEO regression.

---

## 7. Recommended Design Direction

### Corporate Positioning & Brand Tone
- Evolve from **"high-pressure sales agency"** to **"established enterprise & product-engineering technology company — NextLoop IT (Pvt) Ltd"**.
- Replace hype/scarcity copy (*"digital graveyards"*, *"weaponize"*, *"Only 2 slots for May"*) with authoritative, outcome-focused engineering language highlighting the 6 core pillars: Custom Software Development, Web & E-Commerce, AI Solutions & Automation, SaaS Product Development, Digital Business Solutions, and Technology Consulting.
- Never fabricate metrics, client logos, employee counts, or testimonials; emphasize verified products (`shopx.lk`, `OmniDesk`, `Xeviocard`, `SalonSync`), engineering standards, architecture transparency, and clear consultation workflows.

### Visual & Interaction System
- **Dual Theme Architecture (Dark + Light):**
  - **Dark Theme (Default / Signature):** Deep slate-obsidian surfaces (`#05070D`, `#0B1120`, `#111827`), crisp slate typography, restrained electric blue (`#2563EB` / `#3B82F6`) and cyan (`#06B6D4`) technical accents.
  - **Light Theme (Corporate Daylight):** Crisp alabaster/cool-gray surfaces (`#F8FAFC`, `#FFFFFF`, `#F1F5F9`), deep ink typography (`#0F172A`), subtle hairline borders, high-contrast WCAG AA+ accents.
  - Managed via semantic CSS custom properties (`--bg-canvas`, `--bg-surface`, `--text-primary`, `--border-subtle`) and `data-theme` / `class="dark"` with `localStorage` + `prefers-color-scheme` sync.
- **Cinematic 3D & Scroll Storytelling:**
  - Replace the generic floating blob with a **purpose-built architectural 3D hero scene** (e.g., an interactive precision-engineered geometric core / interconnected node lattice or modular glass-metallic prism representing NextLoop's software & AI ecosystem) that responds smoothly to pointer and scroll chapters.
  - Use **Bento grids** for Capabilities, Product Ecosystem (`NextLoop Studio` [Coming Soon], `NextLoop Tools` [Coming Soon], `OmniDesk`, `SalonSync`, `ChatLoop` [Coming Soon]), and Engineering Architecture.
  - Keep glass effects subtle (`backdrop-filter: blur(12px)` on key surfaces only) and disable custom cursor/sound by default or keep them refined and unobtrusive for corporate users.
  - Enforce `prefers-reduced-motion` across CSS, GSAP, Lenis, and WebGL.

---

## 8. Recommended Architecture (No Unapproved Framework Migration)

### Principle: Evolve the Existing Stack Rather Than Rewriting
Because the repository already runs on **React 19.2.5 + Vite 6.4.2 + React Router 7.15.0 + Tailwind CSS 4.2.2 + Vercel Serverless**, we do **not** need to migrate to Next.js.

| Layer | Recommended Choice | Rationale |
|---|---|---|
| **Frontend Core** | Keep **React 19 + Vite 6 + Tailwind CSS v4** | Zero rewrite cost; already modern and fast. Enable `strict: true` in `tsconfig.json` and add ESLint + Prettier. |
| **Routing & SEO/SSR** | Keep **React Router 7** + add `vercel.json` rewrites, per-route head metadata, static prerendering for marketing routes, and **Serverless/Edge HTML meta injection or React Router 7 SSR** when the Blog launches | Preserves the existing codebase while delivering full crawlable HTML, dynamic OG tags, JSON-LD, `/sitemap.xml`, and `/rss.xml` for Blog & Product pages. |
| **API & Backend** | **Vercel Serverless Functions (`/api/*`)** (with shared handlers mounted in `server.ts` for local dev) | Unifies local dev and production without maintaining duplicated route logic (`api/contact.ts` vs `server.ts`). |
| **Database** | **Neon Serverless PostgreSQL** + **Drizzle ORM** | Serverless-native Postgres (zero idle cost, branching for safe staging/migrations, fast cold starts with Drizzle HTTP driver). |
| **Authentication & RBAC** | **Better Auth** (TypeScript-native, PostgreSQL/Drizzle adapter, built-in RBAC/admin plugin, HTTP-only secure cookies) | Framework-agnostic (works seamlessly with Express & Vercel Serverless), avoids vendor lock-in, supports `SUPER_ADMIN`, `BLOG_MANAGER`, and `CONTENT_WRITER` roles natively. |
| **Media Storage** | **Cloudflare R2** or **Vercel Blob** | Fast CDN-backed image/media library for CMS uploads with signed upload URLs and WebP/AVIF delivery. |
| **Transactional Email** | **Brevo API** (`@getbrevo/brevo` is already installed) or **Resend** | Replaces fragile Gmail SMTP; supports verified domain `hello@nextloopit.com` and reliable delivery. |
| **Rate Limiting** | **Upstash Redis (`@upstash/ratelimit`)** (or PostgreSQL-backed fallback) | Protects `/api/contact`, `/api/chat`, and `/api/auth/*` across stateless serverless invocations. |
| **Validation** | **Zod** | Shared request/response validation for Contact, Chat, CMS, and News APIs. |

*(Alternative Note: Migrating to Next.js App Router is **not recommended** unless explicitly requested, as React Router 7 + Vite + Neon/Drizzle + Better Auth achieves the exact same SEO, SSR, CMS, and security capabilities with significantly lower migration risk.)*

---

## 9. Recommended 3D & Animation Libraries (Compatible with React 19 + Vite 6)

| Category | Recommended Library | Compatibility Status | Recommendation |
|---|---|---|---|
| **3D Engine** | `three` (`0.185.1`) + `@react-three/fiber` (`9.7.0`) | **[VERIFIED]** Already installed and building cleanly on React 19 | **Keep.** Primary engine for Hero 3D centerpiece and interactive product showcases. |
| **3D Helpers** | `@react-three/drei` (`10.7.7`) | **[VERIFIED]** Installed, but currently inflates chunk to `891 kB` | **Optimize.** Import only lightweight subpaths or replace simple `<Float>` with custom `useFrame` logic; use `useGLTF` with Draco/Meshopt only if/when loading `.glb` models. |
| **Scroll & Timeline Choreography** | `gsap` (`3.15.0`) + `ScrollTrigger` | **[VERIFIED]** Installed and wired cleanly via `useGsapContext` | **Keep as primary motion engine** for scroll-driven storytelling, section transitions, and parallax. |
| **Smooth Scroll** | `lenis` (`1.3.25`) | **[VERIFIED]** Synced to GSAP ticker | **Keep.** Debounce `ResizeObserver` in `useSmoothScroll.ts`. |
| **UI State Transitions** | `motion` (`12.38.0`) | **[VERIFIED]** Installed alongside GSAP | **Evaluate removal or strict lazy-loading.** Replacing 3 simple drawer/modal transitions with CSS/GSAP removes ~40–50 kB gzip from the initial bundle. |
| **3D Asset Pipeline (Future)** | `gltf-transform` (CLI, build-time only) + Draco/KTX2 | N/A (build-time) | Compress any custom `.glb` models to `< 300 kB` with instanced meshes and lazy `Suspense` boundaries. |

---

## 10. Proposed CMS & News Automation Architecture

### CMS Architecture (Phase 05)
- **Admin Area:** Dedicated lazy-loaded `/admin/*` route group (code-split completely out of the public marketing bundle).
- **Rich Text Editor:** **TipTap** (ProseMirror-based, React 19 compatible, outputs structured JSON + sanitized HTML, supports code blocks, callouts, embedded images, and SEO heading validation).
- **Role-Based Access Control (Server-Side Enforced):**
  - **Super Admin:** Full system access, user/role management, site/SEO settings, audit logs, publish/delete any content, news source config.
  - **Blog Manager:** Review/approve/reject drafts, manage categories/tags/featured posts, schedule publishing, review & approve news queue items, manage media library.
  - **Content Writer:** Create/edit own drafts, upload media, submit articles for approval (cannot self-publish or modify others' published articles).
- **Publishing Workflow:** `DRAFT` -> `IN_REVIEW` -> `APPROVED` / `SCHEDULED` -> `PUBLISHED` -> `ARCHIVED`, with server-side validation and automatic `audit_logs` entries on every state transition.
- **Scheduled Publishing:** Vercel Cron Job (`/api/cron/publish-scheduled`, authenticated via `CRON_SECRET`) running every 5–15 minutes to flip `SCHEDULED` articles where `scheduled_at <= NOW()` to `PUBLISHED`.

### Technology News Automation Pipeline (Phase 06)
1. **Ingestion Worker (`/api/cron/ingest-news`):** Scheduled Vercel Cron fetches whitelisted official RSS feeds and approved News APIs.
2. **Deduplication:** Computes canonical URL hash + title/content similarity check against `news_queue_items` and `articles` to skip duplicates.
3. **AI-Assisted Summarization:** Server-side Gemini call generates an *original* summary, key takeaways, suggested category/tags, and SEO draft — strictly preserving source URL, publisher name, and publication timestamp.
4. **Human Approval Gate (Mandatory):** All ingested items enter `news_queue_items` with status `PENDING_REVIEW`. **Zero auto-publishing** — a Blog Manager or Super Admin must review, edit, verify attribution, and explicitly convert to a scheduled/published article.

---

## 11. Proposed Database Schema (PostgreSQL / Drizzle ORM)

No database currently exists. The following normalized schema supports the CMS, RBAC, News Automation, and Lead/Contact persistence:

```text
users
  - id (uuid, PK), email (unique), name, password_hash, role (enum: SUPER_ADMIN | BLOG_MANAGER | CONTENT_WRITER)
  - avatar_url, bio, is_active, created_at, updated_at

sessions (managed by Better Auth)
  - id, user_id (FK -> users.id), token_hash, expires_at, ip_address, user_agent, created_at

categories
  - id (uuid, PK), name, slug (unique), description, created_at

tags
  - id (uuid, PK), name, slug (unique), created_at

articles
  - id (uuid, PK), title, slug (unique), excerpt, content_json (jsonb), content_html (text)
  - cover_image_id (FK -> media_assets.id), author_id (FK -> users.id), reviewer_id (FK -> users.id, nullable)
  - category_id (FK -> categories.id), status (enum: DRAFT | IN_REVIEW | SCHEDULED | PUBLISHED | ARCHIVED)
  - is_featured (boolean), reading_time_minutes (int)
  - seo_title, seo_description, canonical_url, og_image_url, structured_data_json (jsonb)
  - source_attribution_name, source_attribution_url (nullable, for curated news)
  - scheduled_at (timestamptz, nullable), published_at (timestamptz, nullable), created_at, updated_at

article_tags (composite PK)
  - article_id (FK -> articles.id), tag_id (FK -> tags.id)

media_assets
  - id (uuid, PK), url, storage_key, filename, mime_type, size_bytes, width, height, alt_text
  - uploaded_by (FK -> users.id), created_at

news_sources
  - id (uuid, PK), name, type (enum: RSS | API), endpoint_url (unique), is_active, last_fetched_at, created_at

news_queue_items
  - id (uuid, PK), source_id (FK -> news_sources.id), external_url (unique), url_hash (indexed)
  - original_title, source_name, published_at_source
  - ai_summary, ai_draft_json (jsonb), status (enum: PENDING_REVIEW | APPROVED | REJECTED | CONVERTED)
  - reviewed_by (FK -> users.id, nullable), converted_article_id (FK -> articles.id, nullable), created_at

contact_inquiries
  - id (uuid, PK), name, email, company (nullable), service, message, source_page
  - status (enum: NEW | CONTACTED | ARCHIVED), ip_hash, created_at

audit_logs
  - id (uuid, PK), actor_id (FK -> users.id), action (text), entity_type (text), entity_id (uuid)
  - metadata_json (jsonb), ip_address, created_at
```

---

## 12. Detailed Implementation Phases

### Phase 02 — Security Hardening, Foundation & Corporate Design System
- Move Gemini chatbot to server-side `/api/chat` with rate limiting and remove `GEMINI_API_KEY` from `vite.config.ts`.
- Harden `/api/contact` (Zod validation, HTML escaping, rate limiting, Brevo/Resend migration, unified handler shared with `server.ts`, sanitize `/api/health`).
- Add `vercel.json` (SPA rewrites + security headers), `robots.txt`, base SEO meta/OG tags, and TypeScript `strict: true` + ESLint.
- Implement Dark + Light theme token system, fix render-blocking font import, debounce `ResizeObserver`, and split/optimize JS bundles.

### Phase 03 — Corporate Website Architecture & Premium 3D Experience
- Build complete multi-page navigation and corporate pages:
  - **Homepage** (Cinematic 3D architectural Hero, scroll-driven storytelling, Bento capabilities, Verified Products & Ecosystem showcase, Case Studies preview, Insights preview, Consultation CTA)
  - **About Company** (`/about` — NextLoop IT (Pvt) Ltd corporate identity, engineering philosophy, Sri Lanka HQ)
  - **Solutions & Services** (`/solutions` — Custom Software, Web & E-Commerce, AI & Automation, SaaS, Digital Business, Consulting)
  - **Products & Ecosystem** (`/products` + `/products/:slug` for verified products `OmniDesk`, `SalonSync`, `Xeviocard`, `ChatLoop [Coming Soon]`, plus ecosystem previews for `NextLoop Studio [Coming Soon]` and `NextLoop Tools [Coming Soon]`)
  - **Portfolio & Case Studies** (`/portfolio` + `/case-studies/shopx-lk`, etc.)
  - **Free Tools Directory** (`/tools` — curated preview & integration point for `tools.nextloopit.com`, clearly labeled without claiming unreleased tools as live)
  - **Contact & Consultation** (`/contact`), **Privacy Policy** (`/privacy-policy`), **Terms & Conditions** (`/terms-and-conditions`), and **404 Page**.
- Replace heavy `@react-three/drei` usage where unneeded, optimize WebGL memory/FPS, and verify mobile & reduced-motion accessibility.

### Phase 04 — NextLoop Insights (Public Blog & SEO Infrastructure)
- Provision Neon PostgreSQL + Drizzle ORM migrations.
- Build public Blog routes: `/blog` (featured articles, category/tag filters, search, pagination), `/blog/:slug` (article detail, author profile, related articles, JSON-LD `Article` schema, reading time).
- Add dynamic `/sitemap.xml`, `/rss.xml`, and SSR/Edge meta-tag rendering for crawlers and social cards.

### Phase 05 — Secure CMS Dashboard & RBAC
- Integrate Better Auth with PostgreSQL and RBAC (`SUPER_ADMIN`, `BLOG_MANAGER`, `CONTENT_WRITER`).
- Build lazy-loaded `/admin/*` dashboard: TipTap rich text editor, draft/review/approval workflow, scheduled publishing cron, media library (R2/Blob), SEO manager, user/role management, contact inquiries inbox, and audit logs.

### Phase 06 — Technology News Automation Pipeline
- Build `news_sources` configuration UI and `/api/cron/ingest-news` ingestion worker (RSS + approved News APIs).
- Add duplicate detection, server-side AI summarization with strict source attribution, and the human-in-the-loop News Review Queue in `/admin/news`.

### Phase 07 — Performance Tuning, Automated Testing & Launch Readiness
- Lighthouse CI budgets (Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95).
- Full E2E test suite, security headers verification, load/rate-limit testing, and staged production rollout.

---

## 13. Testing Strategy

Currently **no tests exist [VERIFIED]**. Introduce a layered test suite starting in Phase 02:
1. **Static Analysis:** `tsc --noEmit` (with `strict: true`), ESLint, Prettier, and `npm audit` in CI.
2. **Unit & Validation Tests (Vitest):** Zod schemas, HTML sanitization, RBAC permission guards, news deduplication, RSS/sitemap generators, and audio/reduced-motion utilities.
3. **API & Integration Tests (Vitest + Supertest):** `/api/contact`, `/api/chat`, `/api/blog/*`, `/api/admin/*` (including unauthorized role denial tests and rate-limit tests) against a Neon test branch.
4. **End-to-End & Visual/A11y Tests (Playwright):** Critical flows (navigation across all corporate routes, dark/light theme toggle, contact form submission, chatbot interaction, blog search/read, CMS login + draft-to-publish flow, mobile viewport checks, `prefers-reduced-motion` checks, and axe-core accessibility scans).
5. **Performance & WebGL Checks:** Bundle size budgets (`< 180 kB` gzip initial JS), Lighthouse audits on mobile & desktop profiles, WebGL fallback verification when WebGL is unavailable.

---

## 14. Deployment & Rollback Strategy

### Branching & Deployment Pipeline
- **Important Note on Upstream Sync [VERIFIED]:** `.github/workflows/sync-upstream.yml` currently auto-merges `nextloopit/nextloopit.git` into `main` daily. Before Phase 02 begins, coordinate whether this workflow should be paused or pointed to a dedicated branch so automated upstream merges do not conflict with transformation work.
- **Branch Strategy:**
  - `main` -> Production (`www.nextloopit.com`). Protected; requires PR + passing CI + explicit approval.
  - `staging` (or `develop`) -> Vercel Preview / Staging URL with a dedicated Neon database branch (`staging`).
  - `feat/phase-XX-*` -> Short-lived feature branches with automatic Vercel Preview deployments.
- **Environment Management:** Separate secrets for Preview vs. Production (`GEMINI_API_KEY`, `DATABASE_URL`, `AUTH_SECRET`, `BREVO_API_KEY`, `CRON_SECRET`, `R2_*`). Never prefix server secrets with `VITE_` or expose them in `vite.config.ts`.

### Rollback Strategy
1. **Application Rollback (Instant):** Use Vercel's immutable deployment history to promote the previous known-good production deployment in one click (< 30 seconds).
2. **Database Rollback (Expand-and-Contract):** All Drizzle schema migrations must be backward-compatible (additive first; drop deprecated columns only in a later release). Take a Neon point-in-time snapshot/branch before every production migration so data can be restored cleanly if needed.
3. **Feature Flags / Safe Degrade:** Gate high-risk features (AI Chat, News Ingestion Cron, 3D Hero) behind environment flags or graceful fallbacks so an external API outage never breaks core corporate pages.

---

**Audit Complete.** Ready for review and approval before beginning **Phase 02**.
