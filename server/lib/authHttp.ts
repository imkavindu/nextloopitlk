import { toNodeHandler } from 'better-auth/node';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAuth, verifyTrustedOrigin } from './auth.js';
import { DatabaseUnavailableError } from '../db/index.js';
import { checkRateLimit, getClientIp } from './security.js';

const LOGIN_RATE_LIMIT = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

let cachedNodeHandler: ((req: IncomingMessage, res: ServerResponse) => Promise<void>) | null = null;

function getNodeAuthHandler() {
  if (!cachedNodeHandler) {
    cachedNodeHandler = toNodeHandler(getAuth());
  }
  return cachedNodeHandler;
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>
) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}

export async function handleAuthHttp(
  req: IncomingMessage & { ip?: string },
  res: ServerResponse
): Promise<void> {
  const rawUrl = req.url || '/';
  const qIndex = rawUrl.indexOf('?');
  const rawPath = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const queryPart = qIndex >= 0 ? rawUrl.slice(qIndex) : '';
  const urlPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  if (urlPath !== rawPath) {
    req.url = `${urlPath}${queryPart}`;
  }
  const method = (req.method || 'GET').toUpperCase();

  // Strictly block all public registration routes
  if (urlPath.includes('/sign-up')) {
    sendJson(res, 403, { error: 'Public account registration is disabled.' });
    return;
  }

  // CSRF / Origin check on state-changing auth calls
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    if (!verifyTrustedOrigin(req.headers)) {
      sendJson(res, 403, { error: 'Untrusted request origin.' });
      return;
    }
  }

  // Rate limit login attempts
  if (method === 'POST' && urlPath.includes('/sign-in')) {
    const clientIp = getClientIp(req.headers, req.ip || req.socket?.remoteAddress || 'unknown');
    const rl = await checkRateLimit(`auth:signin:${clientIp}`, LOGIN_RATE_LIMIT, LOGIN_WINDOW_MS);
    const rateHeaders: Record<string, string> = {
      'X-RateLimit-Limit': String(rl.limit),
      'X-RateLimit-Remaining': String(rl.remaining),
      'X-RateLimit-Reset': String(Math.ceil(rl.resetMs / 1000)),
    };

    if (!rl.allowed) {
      const retryAfter = Math.max(1, Math.ceil((rl.resetMs - Date.now()) / 1000));
      sendJson(
        res,
        429,
        { error: 'Too many sign-in attempts. Please try again later.' },
        { ...rateHeaders, 'Retry-After': String(retryAfter) }
      );
      return;
    }

    for (const [k, v] of Object.entries(rateHeaders)) {
      res.setHeader(k, v);
    }
  }

  try {
    const handler = getNodeAuthHandler();
    await handler(req, res);
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      sendJson(res, 503, { error: err.message });
      return;
    }
    console.error('[auth] Error handling auth request:', err instanceof Error ? err.name : 'UnknownError');
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Authentication service error.' });
    }
  }
}
