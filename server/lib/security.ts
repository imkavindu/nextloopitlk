/**
 * Shared server-side security utilities:
 * - HTML entity escaping (prevents HTML injection / XSS in email clients)
 * - Header sanitization (prevents SMTP CR/LF header injection)
 * - Client IP extraction (Vercel x-forwarded-for / Express)
 * - Sliding-window rate limiter with optional Upstash Redis REST backend
 *   and automatic in-memory fallback.
 */

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeader(input: string): string {
  return input.replace(/[\r\n\0]+/g, ' ').trim();
}

export function normalizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/\0/g, '').trim().slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  if (/[\r\n\0]/.test(email)) return false;
  // Practical RFC-aligned email validation
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function getClientIp(headers: Record<string, string | string[] | undefined>, fallback = 'unknown'): string {
  const forwarded = headers['x-forwarded-for'] ?? headers['x-real-ip'];
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim() || fallback;
  }
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim() || fallback;
  }
  return fallback;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
  backend: 'upstash' | 'memory';
}

interface MemoryBucket {
  timestamps: number[];
}

const memoryStore = new Map<string, MemoryBucket>();
const MAX_MEMORY_KEYS = 2000;

function pruneMemoryStore(now: number, windowMs: number) {
  if (memoryStore.size <= MAX_MEMORY_KEYS) return;
  for (const [key, bucket] of memoryStore.entries()) {
    const valid = bucket.timestamps.filter((t) => now - t < windowMs);
    if (valid.length === 0) {
      memoryStore.delete(key);
    } else {
      bucket.timestamps = valid;
    }
  }
}

/**
 * Checks a sliding-window rate limit for `key`.
 * Uses Upstash Redis REST API when `UPSTASH_REDIS_REST_URL` and
 * `UPSTASH_REDIS_REST_TOKEN` are configured (recommended for multi-instance
 * Vercel serverless deployments), otherwise falls back to an in-memory window.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const windowSec = Math.ceil(windowMs / 1000);
      const bucketKey = `nl:rl:${key}:${Math.floor(now / windowMs)}`;
      const resp = await fetch(`${upstashUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', bucketKey],
          ['EXPIRE', bucketKey, windowSec],
        ]),
        signal: AbortSignal.timeout(2500),
      });

      if (resp.ok) {
        const data = (await resp.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        const resetMs = (Math.floor(now / windowMs) + 1) * windowMs;
        return {
          allowed: count <= limit,
          limit,
          remaining: Math.max(0, limit - count),
          resetMs,
          backend: 'upstash',
        };
      }
    } catch {
      // Fail open to local in-memory limiter if Upstash is temporarily unreachable
    }
  }

  pruneMemoryStore(now, windowMs);
  const bucket = memoryStore.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    memoryStore.set(key, bucket);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetMs: oldest + windowMs,
      backend: 'memory',
    };
  }

  bucket.timestamps.push(now);
  memoryStore.set(key, bucket);

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    resetMs: now + windowMs,
    backend: 'memory',
  };
}
