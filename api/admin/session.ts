import type { ApiRequest, ApiResponse } from '../_lib/types';
import { isRequestAuthenticated } from '../_lib/auth';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  res.setHeader('Cache-Control', 'no-store');
  const authenticated = isRequestAuthenticated(req);
  return res.status(200).json({ authenticated });
}
