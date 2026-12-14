import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAuthHttp } from '../../server/lib/authHttp.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handleAuthHttp(req, res);
}
