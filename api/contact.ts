import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleContactSubmission } from '../server/lib/contactHandler.js';
import { getClientIp } from '../server/lib/security.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = getClientIp(req.headers, req.socket?.remoteAddress || 'unknown');
  const result = await handleContactSubmission(req.body, clientIp);

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }

  return res.status(result.status).json(result.body);
}
