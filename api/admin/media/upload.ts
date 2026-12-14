import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleMediaMultipartUpload } from '../../../server/lib/admin/mediaHandler.js';
import { getClientIp } from '../../../server/lib/security.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if ((req.method || '').toUpperCase() !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST multipart/form-data.' });
  }

  const clientIp = getClientIp(req.headers, req.socket?.remoteAddress || 'unknown');
  const result = await handleMediaMultipartUpload(req, clientIp);

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }

  return res.status(result.status).json(result.body);
}
