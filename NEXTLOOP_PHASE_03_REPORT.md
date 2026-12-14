# NEXTLOOP IT (PVT) LTD — Phase 03 Cinematic 3D & Visual QA Report

**Branch:** `corporate-website-v2` (`main` untouched, not pushed or deployed)  
**Baseline Commit:** `1a96a31` (Phase 02A + 02B)  
**Verification Environment:** Local production Express server (`NODE_ENV=production`) + Headless Google Chrome CDP automation (`/usr/bin/google-chrome --headless=new` with SwiftShader WebGL)

---

## 1. Visual Improvements (Driven by Real Browser Inspection)

### What Initial Browser Inspection Caught (Before Phase 03)
Inspecting the rendered Phase 02B screenshots revealed three visual defects that code-only inspection could not catch:
1. **Pitch-Black Metallic 3D Loop:** High-metalness `MeshStandardMaterial` had no `scene.environment` map, causing the central NextLoop knot to render near-black in both Dark and Light modes.
2. **Boxy Hero Frame & Technical Label:** The 3D scene sat inside a bordered box with a debug-like `NEXTLOOP CORE // WEBGL + FALLBACK` footer strip.
3. **Text-Only Product Cards:** Product Ecosystem cards (`OmniDesk`, `SalonSync`, `Xeviocard`, `ChatLoop`) and upcoming platform showcases lacked visual product interfaces.

### Phase 03 Visual Upgrades Implemented & Visually Verified
- **True Metallic Studio Reflections (`src/three/NextLoopCoreScene.tsx`):** Added a zero-dependency GPU procedural studio `PMREMGenerator` environment map with cool-white overhead softbox, electric-blue left key strip, and violet right rim strip, paired with `MeshPhysicalMaterial` (`metalness: 0.86`, `roughness: 0.22`, `clearcoat: 0.65`) adapted to both Dark and Light themes.
- **Borderless Floating Hero Stage (`src/components/HeroCanvas.tsx`, `src/pages/HomePage.tsx`):** Removed the boxed frame and technical status strip so the metallic 3D loop floats cleanly beside editorial typography.
- **Interactive Product Showcase Mockups (`src/components/ProductShowcaseMockup.tsx`):** Added theme-aware browser and device mockups tailored to each verified product's real functional domain (`OmniDesk`, `SalonSync`, `Xeviocard`, `ChatLoop`, `NextLoop Studio`, `NextLoop Tools`, `shopx.lk`) with subtle hover lift and zero fabricated metrics or customer counts.

---

## 2. Scroll Animation & 3D Scene Implementation

- **Hero Entrance & Scroll-Linked 3D Choreography:**
  - Coordinated GSAP stagger entrance (`[data-hero-stagger]`) on headline, supporting copy, CTAs, and capability strip (immediately visible with zero animation under `prefers-reduced-motion`).
  - Scroll-linked 3D camera dolly (`camera.position.z`, `camera.position.y`) + smooth pointer tilt + dual counter-rotating metallic orbital rings in [NextLoopCoreScene.tsx](file:///home/kavindu/nextloopitlk/src/three/NextLoopCoreScene.tsx).
  - Controlled scroll-linked drift on the hero studio ambient glow (`ScrollTrigger` scrub), with zero scroll hijacking and no pinned sections.
- **Cohesive Multi-Chapter Journey (`HomePage.tsx`):** Numbered editorial chapters (`01 / Company Identity` -> `02 / Technology Solutions` -> `03 / Product Ecosystem` -> `04 / Featured Case Studies` -> `05 / Engineering Capabilities` -> `06 / Upcoming Platforms` -> `07 / NextLoop Insights` -> Corporate Contact CTA) with scoped `useRevealOnScroll` (`gsap.context()` cleanup on unmount).
- **Resource & Memory Hygiene:** Geometries, materials, and `PMREMGenerator` render targets are explicitly disposed on unmount/theme switch; WebGL `frameloop` switches to `"never"` when scrolled offscreen (`IntersectionObserver`) or when the browser tab is hidden (`visibilitychange`).

---

## 3. Verified Browser Screenshots (Inspected Visually)

All screenshots were rendered by live headless Chrome against the built Phase 03 server and visually inspected:
- **Desktop Dark Hero (1440×900):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/desktop-dark-hero.png`
- **Desktop Light Hero (1440×900):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/desktop-light-hero.png`
- **Desktop Dark Products & Mockups (1440×900):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/desktop-dark-products.png`
- **Tablet Dark (768×1024):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/tablet-dark.png`
- **Mobile Dark (390×844):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/mobile-390-dark.png`
- **Small Mobile Dark (320×568):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-after/mobile-320-dark.png`
- **Pre-Phase-03 Comparison Baseline:** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-before/`

---

## 4. Actual Browser Performance & Bundle Size Comparison

### Bundle Size Comparison (Verified via `vite build`)
| Metric | Phase 01 Baseline | Phase 02B | Phase 03 Final | Change vs Phase 01 |
|---|---:|---:|---:|---:|
| Build Time | `49.49s` | `17.37s` | **`16.17s`** | **-67.3%** |
| Modules Transformed | `2,687` | `1,739` | **`1,740`** | **-35.2%** |
| Initial JS (Raw) | `848.54 kB` | `452.47 kB` | **`462.93 kB`** | **-45.4%** |
| Initial JS (Gzip) | `243.78 kB` | `146.64 kB` | **`148.52 kB`** | **-39.1%** |
| CSS (Gzip) | `10.82 kB` | `10.43 kB` | **`10.67 kB`** | **-1.4%** |
| Lazy 3D Scene Chunk | `905.07 kB` (`245.79 kB` gz) | `900.03 kB` (`243.39 kB` gz) | **`901.36 kB` (`243.97 kB` gz)** | Deferred + offscreen-paused |

### Actual Headless Chrome Telemetry (Software SwiftShader WebGL)
| Metric | Phase 02B (Before) | Phase 03 (After) |
|---|---:|---:|
| WebGL `<canvas>` Mounted on Desktop | Delayed past 2.6s | **Mounted (`hasCanvas: true`)** |
| First Paint (`first-paint`) | `704 ms` | `1028 ms` |
| DOMContentLoaded | `495 ms` | `1068 ms` |
| Page Load (`loadEventEnd`) | `7098 ms` | **`4496 ms`** |
| Horizontal Overflow (`1440 / 768 / 390 / 320px`) | `false` across all | **`false` across all** |
| Console / Runtime Exceptions | `0` | **`0`** |

*(Note: Timings were measured under CPU-emulated SwiftShader WebGL inside a local container; hardware-accelerated desktop GPUs and Vercel Edge CDN will paint significantly faster.)*

---

## 5. Security & Regression Test Results

| Check | Result |
|---|---|
| `npm run lint` (`tsc --noEmit`) | **PASS** (0 errors) |
| `npm run build` (`vite build`) | **PASS** (`16.17s`) |
| Production Bundle Secret & SDK Scan (19 JS chunks) | **PASS** (0 occurrences of `GEMINI_API_KEY`, `GoogleGenAI`, `AIzaSy`) |
| Direct Route Visits (`/company`, `/solutions`, `/products/omnidesk`, `/case-studies`, `/insights`, `/tools`, `/contact`, `/privacy-policy`, `/terms`) | **PASS** (all 9 rendered exact `<h1>`, dynamic `<title>`, and zero horizontal overflow) |
| Dark & Light Theme Toggle | **PASS** (verified visually in rendered screenshots) |
| `prefers-reduced-motion: reduce` Emulation | **PASS** (`hasCanvas: false`, `hasFallbackSvg: true`) |
| Live API Checks (`/api/health`, `/api/contact` 400 validation, `/api/chat` 400 validation) | **PASS** |
| Browser Console Errors | **PASS** (0 errors) |

### Production Rate Limiting Note (Upstash Redis)
- [server/lib/security.ts](file:///home/kavindu/nextloopitlk/server/lib/security.ts) implements a sliding-window rate limiter with an automatic in-memory fallback for local development and single warm serverless instances.
- **For multi-instance Vercel production deployments, configuring Upstash Redis (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) in Vercel Environment Variables is strongly recommended** so rate limits are enforced globally across all serverless regions and cold starts.

---

## 6. Known Limitations & Remaining Issues

1. **Manual `GEMINI_API_KEY` Rotation:** Still required in Google AI Studio / Cloud Console for any key built prior to Phase 02A.
2. **Offline `npm audit`:** Run `npm audit` in a networked environment before merging `corporate-website-v2` to `main`.
3. **Real Product Screenshots (Optional Future Polish):** Product cards currently use accurate architectural UI mockups because live external product URLs could not be fetched from this offline sandbox; real high-resolution screenshots of `OmniDesk`, `SalonSync`, `Xeviocard`, and `shopx.lk` can be dropped into `public/images/` once provided.
4. **Legacy Unused Files:** Phase 01 section files (`src/sections/*`, `src/components/LiquidCanvas.tsx`, etc.) remain tree-shaken out of the bundle and can be removed in a housekeeping PR after final approval.
5. **Upstream Sync Workflow:** [.github/workflows/sync-upstream.yml](file:///home/kavindu/nextloopitlk/.github/workflows/sync-upstream.yml) remains enabled on `main` pending approval.
