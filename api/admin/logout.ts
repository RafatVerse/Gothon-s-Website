import type { ApiRequest, ApiResponse } from '../_lib/types';
import { clearSessionCookie, validateCsrf } from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!validateCsrf(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  clearSessionCookie(req, res);
  return res.status(200).json({ authenticated: false });
}
