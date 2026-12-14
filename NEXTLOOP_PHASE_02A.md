# NEXTLOOP IT (PVT) LTD — Phase 02A Security & Infrastructure Report

**Branch:** `corporate-website-v2`  
**Backup Checkpoint:** Annotated tag `backup/pre-phase-02` at commit `5e6a998` (`main` untouched)  
**Status:** Verified — `tsc --noEmit`, `vite build`, and targeted security checks all passed.

---

## 1. Git Safety & Upstream Sync Investigation

- **Backup Checkpoint Created:** Annotated tag `backup/pre-phase-02` points to `5e6a998` (`main`).
- **Feature Branch Created:** All work is isolated on `corporate-website-v2`. `main` has not been modified or pushed.
- **Upstream Sync Workflow (`.github/workflows/sync-upstream.yml`) Analysis:**
  - **Behavior:** Runs daily at `02:00 UTC` (and via `workflow_dispatch`), fetches `upstream/main` from `nextloopit/nextloopit.git`, checks out `main`, merges `upstream/main` with `--allow-unrelated-histories`, and pushes to `origin main`.
  - **Impact on `corporate-website-v2`:** None — the workflow explicitly checks out and pushes only `main`, so it will **not** overwrite or unexpectedly merge into `corporate-website-v2`.
  - **Action Taken:** Left intact without disabling (per approval rules).
  - **Recommendation:** Before merging `corporate-website-v2` into `main`, confirm whether `nextloopit/nextloopit.git` is still actively maintained or if `sync-upstream.yml` should be retired/updated after approval so upstream merges do not conflict with the v2 site.

---

## 2. Gemini API Security Remediation

- **Removed Client-Side Exposure:**
  - Removed `'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)` from [vite.config.ts](file:///home/kavindu/nextloopitlk/vite.config.ts).
  - Removed `@google/genai` client import and `process.env.GEMINI_API_KEY` usage from [src/components/Chatbot.tsx](file:///home/kavindu/nextloopitlk/src/components/Chatbot.tsx).
- **Added Secure Server-Side Endpoint (`/api/chat`):**
  - Shared handler: [server/lib/chatHandler.ts](file:///home/kavindu/nextloopitlk/server/lib/chatHandler.ts)
  - Vercel serverless entry: [api/chat.ts](file:///home/kavindu/nextloopitlk/api/chat.ts)
  - Express dev/runtime route: [server.ts](file:///home/kavindu/nextloopitlk/server.ts)
  - **Controls Implemented:**
    - Reads `process.env.GEMINI_API_KEY` exclusively on the server (never shipped to browsers).
    - Validates and sanitizes message history (role allowlist, max 16 messages, max 1,200 chars/message).
    - Sliding-window rate limit: 20 requests per 10 minutes per IP (`X-RateLimit-*` and `Retry-After` headers).
    - Strict 15-second upstream timeout + 18-second client `AbortController` timeout.
    - Safe generic error messages (never leaks keys, stack traces, or env var names).
- **Bundle Verification:** Scanned all 6 generated JavaScript chunks in `dist/assets/` — confirmed **0 occurrences** of `GEMINI_API_KEY`, `GoogleGenAI`, or Google API key prefixes (`AIzaSy`).

> **MANUAL ACTION REQUIRED — CREDENTIAL ROTATION:**  
> Because `vite.config.ts` previously inlined `GEMINI_API_KEY` into built frontend bundles, any `GEMINI_API_KEY` that was ever built or deployed to Vercel before this fix must be considered exposed and **manually rotated in Google AI Studio / Google Cloud Console** and updated in Vercel Environment Variables (server-only, never prefixed with `VITE_`).

---

## 3. Contact API Hardening

- **Unified Backend Logic:** Extracted shared handler [server/lib/contactHandler.ts](file:///home/kavindu/nextloopitlk/server/lib/contactHandler.ts) and shared security module [server/lib/security.ts](file:///home/kavindu/nextloopitlk/server/lib/security.ts), consumed by both [api/contact.ts](file:///home/kavindu/nextloopitlk/api/contact.ts) and [server.ts](file:///home/kavindu/nextloopitlk/server.ts).
- **Controls Implemented:**
  - Field normalization and length limits (`name`: 2–100, `email`: valid RFC-aligned format <= 254, `company`: <= 120, `service`: <= 100, `message`: 10–3000).
  - Full HTML entity escaping (`escapeHtml`) for all user-supplied fields in the HTML email template.
  - SMTP header injection prevention (`sanitizeHeader` strips `\r`, `\n`, `\0` from `subject`, `replyTo`, and metadata).
  - Anti-spam honeypot field (`website`) + submission-speed filter (`formStartedAt < 1200ms`).
  - Sliding-window rate limiting: 5 inquiries per 15 minutes per IP (`429` + `Retry-After`).
  - Safe error responses (no raw Nodemailer error strings returned to clients).
  - Sanitized `GET /api/health` in [server.ts](file:///home/kavindu/nextloopitlk/server.ts) to return only `{ "status": "ok" }` (removed env var diagnostics), disabled `x-powered-by`, and added `32kb` JSON body limit.

---

## 4. Vercel Routing & Security Headers

Created [vercel.json](file:///home/kavindu/nextloopitlk/vercel.json):
- **SPA Fallback Rewrite:** Routes all non-API, non-static paths (`/privacy-policy`, `/company`, `/solutions`, `/products/*`, `/case-studies/*`, `/insights/*`, `/tools`, `/contact`, `/terms`) to `/index.html` while preserving `/api/*`, `/assets/*`, `/favicon.svg`, `/robots.txt`, and `/sitemap.xml`.
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Asset Caching:** `Cache-Control: public, max-age=31536000, immutable` for hashed `/assets/*` bundles.

---

## 5. Verification Results & Remaining Risks

| Check | Result |
|---|---|
| `npm run lint` (`tsc --noEmit`) | **PASS** (0 errors) |
| `npm run build` (`vite build`) | **PASS** (`25.11s`; main app chunk dropped from `848.54 kB` to `188.44 kB` + split vendor chunks) |
| Bundle Secret Scan (`dist/assets/*.js`) | **PASS** (0 secret/SDK matches across 6 JS chunks) |
| Security Unit Assertions (HTML escape, header injection, email validation, honeypot, rate limits, safe 503) | **PASS** |

### Remaining Non-Blocking Risks (Documented for Production Ops)
1. **Distributed Serverless Rate Limiting:** `server/lib/security.ts` supports Upstash Redis REST (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) for global rate limiting across Vercel serverless instances, falling back to an in-memory sliding window when unconfigured. For high-traffic production deployments, configure Upstash Redis in Vercel environment variables.
2. **Gmail SMTP Reliability:** Existing Nodemailer/Gmail delivery was preserved as requested. In a future operational update, migrating to Brevo (`@getbrevo/brevo` is already installed) with verified SPF/DKIM/DMARC on `nextloopit.com` is recommended.
3. **Offline `npm audit`:** Network access is disabled in the sandbox; run `npm audit` online before merging to `main`.
