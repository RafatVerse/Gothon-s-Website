import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  delay,
  getClientIp,
  getJsonBody,
  hashPin,
  recordLoginFailure,
  setSessionCookie,
  timingSafeEqualString,
  validateCsrf,
  verifyPinHash,
} from '../_lib/auth.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed.' });
    }

    if (!validateCsrf(req)) {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }

    const clientIp = getClientIp(req);
    const limit = checkLoginRateLimit(clientIp);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      const minutes = Math.ceil(limit.retryAfterSec / 60);
      return res.status(429).json({
        error: `Too many failed attempts. Please wait ${minutes} minute${minutes === 1 ? '' : 's'} before trying again.`,
      });
    }

    const body = getJsonBody<{ pin?: unknown }>(req);
    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';

    if (!pin) {
      return res.status(400).json({ error: 'Please enter your authorization PIN.' });
    }

    const supabase = getSupabaseAdmin();

    // Fetch hashed PIN from server-only admin_auth_config table
    const { data, error } = await supabase
      .from('admin_auth_config')
      .select('id, pin_hash')
      .eq('id', 'primary')
      .maybeSingle();

    if (error) {
      console.error('[admin-login] Failed to query admin_auth_config:', error.message);
      return res.status(500).json({ error: 'Unable to verify credentials right now.' });
    }

    let isValid = false;

    if (data?.pin_hash) {
      isValid = verifyPinHash(pin, data.pin_hash);
    } else {
      // One-time bootstrap using INITIAL_ADMIN_PIN env var if table has no pin_hash yet
      const initialPin = process.env.INITIAL_ADMIN_PIN?.trim();
      if (!initialPin) {
        return res.status(503).json({
          error:
            'Admin PIN is not initialized. Seed admin_auth_config.pin_hash or set INITIAL_ADMIN_PIN on the server.',
        });
      }

      if (timingSafeEqualString(pin, initialPin)) {
        const pinHash = hashPin(initialPin);
        const { error: upsertErr } = await supabase.from('admin_auth_config').upsert({
          id: 'primary',
          pin_hash: pinHash,
          updated_at: new Date().toISOString(),
        });
        if (upsertErr) {
          console.error('[admin-login] Failed to seed initial hashed PIN:', upsertErr.message);
          return res.status(500).json({ error: 'Failed to initialize admin credentials.' });
        }
        isValid = true;
      }
    }

    if (!isValid) {
      const failure = recordLoginFailure(clientIp);
      await delay(650);
      if (failure.locked) {
        res.setHeader('Retry-After', String(failure.retryAfterSec));
        return res.status(429).json({
          error: 'Too many failed attempts. Access temporarily locked for 15 minutes.',
        });
      }
      return res.status(401).json({
        error: 'Incorrect authorization PIN. Please verify your credentials.',
      });
    }

    clearLoginFailures(clientIp);
    const token = createSessionToken();
    setSessionCookie(req, res, token);

    return res.status(200).json({ authenticated: true });
  } catch (err: unknown) {
    console.error('[admin-login] Unexpected error:', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Authentication service is unavailable.' });
  }
}
