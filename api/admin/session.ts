import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import { isRequestAuthenticated } from '../_lib/auth.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed.' });
    }

    res.setHeader('Cache-Control', 'no-store');
    const authenticated = isRequestAuthenticated(req);
    return res.status(200).json({ authenticated });
  } catch (err: unknown) {
    console.error('[admin-session] Unexpected error:', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Session verification service is unavailable.', authenticated: false });
  }
}
