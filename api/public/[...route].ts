import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handlePublicRequest } from '../../server/lib/publicRouter.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawRoute = req.query.route;
  const subPath = Array.isArray(rawRoute)
    ? `/${rawRoute.join('/')}`
    : typeof rawRoute === 'string'
      ? `/${rawRoute}`
      : '/';

  const result = await handlePublicRequest({
    method: req.method || 'GET',
    subPath,
    query: req.query as Record<string, string | string[] | undefined>,
    headers: req.headers,
  });

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }

  if (result.rawBody !== undefined) {
    return res.status(result.status).send(result.rawBody);
  }

  return res.status(result.status).json(result.body ?? {});
}
