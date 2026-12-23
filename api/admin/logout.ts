import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import { clearSessionCookie, validateCsrf } from '../_lib/auth.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed.' });
    }

    if (!validateCsrf(req)) {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }

    clearSessionCookie(req, res);
    return res.status(200).json({ authenticated: false });
  } catch (err: unknown) {
    console.error('[admin-logout] Unexpected error:', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Unable to sign out right now.' });
  }
}
