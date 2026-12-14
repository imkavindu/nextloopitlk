import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAdminRequest } from '../../server/lib/adminRouter.js';
import { getClientIp } from '../../server/lib/security.js';

function extractSubPath(req: VercelRequest): string {
  const rawRoute = req.query.route ?? req.query['...route'];
  if (Array.isArray(rawRoute) && rawRoute.length > 0) {
    return `/${rawRoute.join('/')}`;
  }
  if (typeof rawRoute === 'string' && rawRoute.trim()) {
    return `/${rawRoute.replace(/^\/+/, '')}`;
  }
  const pathname = (req.url || '/').split('?')[0];
  if (pathname.startsWith('/api/admin')) {
    const rest = pathname.slice('/api/admin'.length);
    return rest ? (rest.startsWith('/') ? rest : `/${rest}`) : '/';
  }
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const subPath = extractSubPath(req);

  const clientIp = getClientIp(req.headers, req.socket?.remoteAddress || 'unknown');
  const result = await handleAdminRequest({
    method: req.method || 'GET',
    subPath,
    query: req.query as Record<string, string | string[] | undefined>,
    headers: req.headers,
    body: req.body,
    clientIp,
  });

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }

  return res.status(result.status).json(result.body);
}
