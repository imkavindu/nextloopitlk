import type { VercelRequest, VercelResponse } from '@vercel/node';
import { renderSsrPage } from '../server/lib/ssr.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawPathParam = req.query.path;
  let pathname = '/';
  if (Array.isArray(rawPathParam) && rawPathParam.length > 0) {
    pathname = `/${rawPathParam.join('/')}`;
  } else if (typeof rawPathParam === 'string' && rawPathParam.trim()) {
    pathname = rawPathParam.startsWith('/') ? rawPathParam : `/${rawPathParam}`;
  } else if (req.url) {
    pathname = req.url.split('?')[0] || '/';
  }

  try {
    const result = await renderSsrPage({
      pathname,
      query: req.query as Record<string, string | string[] | undefined>,
      headers: req.headers,
    });

    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }

    if (result.status >= 300 && result.status < 400 && result.headers.Location) {
      return res.status(result.status).end();
    }

    return res.status(result.status).send(result.html || '');
  } catch (err) {
    console.error('[ssr] Render failed:', err instanceof Error ? err.message : 'UnknownError');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res
      .status(500)
      .send('<!doctype html><html><body><h1>Temporary Server Error</h1></body></html>');
  }
}
