# NEXTLOOP IT (PVT) LTD — Three Hero Design Concepts (Preview Documentation)

**Branch:** `corporate-website-v2` (`main` untouched, not pushed or deployed)  
**Current Homepage `/` Status:** Unchanged (`05e2912` preserved until you select a concept)  
**Directory Route:** `/preview/concepts`

---

## Creative Principles Across All Three Concepts

- **Original NextLoopIT Logo & Brand Palette:** Integrates [NextLoopLogo.tsx](file:///home/kavindu/nextloopitlk/src/components/NextLoopLogo.tsx) (blue-to-teal `#078CE5 -> #00B69B` squircle with white `</>` + `NextLoopIT` wordmark) across navigation, Dark Mode (`#06182F` deep navy canvas), and Light Mode (`#F5F8FC` off-white canvas).
- **Zero Generic SaaS Clutter:** No centered headline + two buttons + fake dashboard underneath, no gradient headline text, no random floating UI widgets, no decorative 3D orbs, no excessive pills/badges, and no fabricated company metrics or testimonials.
- **Original Editorial Photography & Vector Geometry:** Commissioned four unbranded editorial photographs (`editorial-studio.jpg`, `editorial-craft.jpg`, `studio-dusk.jpg`, `studio-day.jpg`) in [public/images/hero/](file:///home/kavindu/nextloopitlk/public/images/hero/) plus bespoke vector architectural geometry in Concept C.
- **Typography:** `Schibsted Grotesk` (editorial display headings, natural sentence case) paired with `Inter` (body) in [index.html](file:///home/kavindu/nextloopitlk/index.html) and [src/index.css](file:///home/kavindu/nextloopitlk/src/index.css).

---

## Concept A — Editorial Corporate (Asymmetric Swiss Monograph)
- **Preview Route:** `/preview/concept-a` ([ConceptAPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/preview/ConceptAPage.tsx))
- **Navigation:** `ConceptNav` (`variant="editorial"`) with underlined `Start a project` CTA.
- **Visual Composition:** Asymmetric 12-column editorial layout — bottom-aligned solid sentence-case headline (`"Software built to carry what comes next."`) and restrained facts on the left; `4:5` dusk studio portrait (`editorial-studio.jpg`) with an overlapping `4:3` matte keyboard/wireframe inset (`editorial-craft.jpg`) on the right.
- **Hero-to-Next Scroll Transition:** As you scroll into *"Engineering clarity across three disciplines"*, the portrait expands (`scale: 1 -> 1.07`) and subtly masks via `clip-path`, the craft inset glides down with contrasting parallax, and a `1px` architectural rule sweeps across left-to-right above the 3 disciplines and verified NextLoop platforms (`OmniDesk`, `SalonSync`, `Xeviocard`, `shopx.lk`).
- **Verified Visuals:**
  - Desktop Dark Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-a-desktop-dark-hero.png`
  - Desktop Light Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-a-desktop-light-hero.png`
  - Desktop Scrolled Section 2: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-a-desktop-dark-next.png`
  - Mobile Dark & Light (`390×844`): `concept-a-mobile-dark.png`, `concept-a-mobile-light.png`
  - **30 FPS Normal-Speed Scroll Video (6.0s, 180 frames):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-a-scroll-30fps.mp4`

---

## Concept B — Immersive Architectural Story (Full-Width & Curtain Reveal)
- **Preview Route:** `/preview/concept-b` ([ConceptBPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/preview/ConceptBPage.tsx))
- **Navigation:** `ConceptNav` (`variant="overlay"`) transparent over hero photography, transitioning smoothly on scroll.
- **Visual Composition:** Full-viewport theme-matched architectural studio photography — `studio-dusk.jpg` with deep navy gradient scrim in Dark mode, and `studio-day.jpg` with airy off-white scrim in Light mode — anchored by lower-left solid editorial typography (`"Engineering digital platforms with lasting craft."`) and subtle pointer optical drift.
- **Hero-to-Next Scroll Transition:** Desktop sticky runway (`185vh`) smoothly frames the full-bleed photograph inward (`scale: 1 -> 0.9`, `borderRadius: 0 -> 24px`) while the hero copy recedes upward and Section 2 (*"Built to run in production"*) rises over the framed hero with a masked heading reveal.
- **Verified Visuals:**
  - Desktop Dark Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-b-desktop-dark-hero.png`
  - Desktop Light Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-b-desktop-light-hero.png`
  - Desktop Scrolled Curtain Section 2: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-b-desktop-dark-next.png`
  - Mobile Dark & Light (`390×844`): `concept-b-mobile-dark.png`, `concept-b-mobile-light.png`
  - **30 FPS Normal-Speed Scroll Video (6.0s, 180 frames):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-b-scroll-30fps.mp4`

---

## Concept C — Minimal Typographic & Architectural Line-Form
- **Preview Route:** `/preview/concept-c` ([ConceptCPage.tsx](file:///home/kavindu/nextloopitlk/src/pages/preview/ConceptCPage.tsx))
- **Navigation:** `ConceptNav` (`variant="minimal"`) with thin-bordered `Get in touch` CTA.
- **Visual Composition:** Gallery-grade whitespace with zero photographs or heavy graphics: monumental left-aligned solid headline (`"Quietly engineered software for ambitious teams."`) above a full-width `1px` horizon rule, paired below with concise narrative on the left and a bespoke Continuity Loop SVG architectural vector drawing (`Architect · Engineer · Evolve`) in brand blue-to-teal (`#078CE5 -> #00B69B`) on the right.
- **Hero-to-Next Scroll Transition:** As you scroll down, the Continuity Loop SVG stroke completes its path draw and rotates gently (`16deg`), transitioning into a growing vertical architectural spine beside Section 2 (*"Four disciplines, one cohesive standard"*) while each discipline's hairline divider sweeps across left-to-right.
- **Verified Visuals:**
  - Desktop Dark Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-c-desktop-dark-hero.png`
  - Desktop Light Hero: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-c-desktop-light-hero.png`
  - Desktop Scrolled Section 2: `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-c-desktop-dark-next.png`
  - Mobile Dark & Light (`390×844`): `concept-c-mobile-dark.png`, `concept-c-mobile-light.png`
  - **30 FPS Normal-Speed Scroll Video (6.0s, 180 frames):** `/home/kavindu/.gemini/antigravity/brain/9dec1334-6160-41f3-b167-c18340a7fed9/scratch/qa-concepts/concept-c-scroll-30fps.mp4`

---

## Verification Summary (After Final Polish)
- **TypeScript (`tsc --noEmit`):** PASS (0 errors).
- **Production Build (`vite build`):** PASS (`5.35s`; each concept page chunk is ~2.7–2.8 kB gzip).
- **Responsive Overflow Check (`1440×900`, `768×1024`, `390×844`, `320×568`):** `overflowX: false` across all 3 concepts and all viewports.
- **Existing `/` Homepage & `/api/health`:** Verified intact with `0` console errors.
- **Comparison vs. Reference:** Matches Metrio's clean typography (`Schibsted Grotesk` + `Inter`), restrained editorial whitespace, natural sentence-case hierarchy, and scroll-linked storytelling without copying Metrio's content or resorting to generic SaaS dashboard templates.
