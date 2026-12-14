import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAdminRequest } from '../../server/lib/adminRouter.js';
import { getClientIp } from '../../server/lib/security.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawRoute = req.query.route;
  const subPath = Array.isArray(rawRoute)
    ? `/${rawRoute.join('/')}`
    : typeof rawRoute === 'string'
      ? `/${rawRoute}`
      : '/';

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
