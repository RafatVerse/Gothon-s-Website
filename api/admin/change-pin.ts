import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import {
  createSessionToken,
  delay,
  getJsonBody,
  hashPin,
  requireAdmin,
  setSessionCookie,
  verifyPinHash,
} from '../_lib/auth.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const MIN_PIN_LENGTH = 6;
const MAX_PIN_LENGTH = 64;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    if (!requireAdmin(req, res, true)) return;

    const body = getJsonBody<{ currentPin?: unknown; newPin?: unknown }>(req);
    const currentPin = typeof body.currentPin === 'string' ? body.currentPin.trim() : '';
    const newPin = typeof body.newPin === 'string' ? body.newPin.trim() : '';

    if (!currentPin) {
      return res.status(400).json({ error: 'Please enter your current PIN.' });
    }
    if (!newPin || newPin.length < MIN_PIN_LENGTH) {
      return res
        .status(400)
        .json({ error: `New PIN must be at least ${MIN_PIN_LENGTH} characters.` });
    }
    if (newPin.length > MAX_PIN_LENGTH) {
      return res.status(400).json({ error: 'New PIN is too long.' });
    }

    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('admin_auth_config')
      .select('id, pin_hash')
      .eq('id', 'primary')
      .maybeSingle();

    if (error) {
      console.error('[admin-change-pin] Failed to read config:', error.message);
      return res.status(500).json({ error: 'Unable to verify current PIN.' });
    }

    if (!data?.pin_hash || !verifyPinHash(currentPin, data.pin_hash)) {
      await delay(500);
      return res.status(401).json({ error: 'Current PIN is incorrect.' });
    }

    const updatedHash = hashPin(newPin);
    const { error: updateError } = await supabase.from('admin_auth_config').upsert({
      id: 'primary',
      pin_hash: updatedHash,
      updated_at: new Date().toISOString(),
    });

    if (updateError) {
      console.error('[admin-change-pin] Failed to update PIN hash:', updateError.message);
      return res.status(500).json({ error: 'Failed to update PIN.' });
    }

    // Rotate session cookie after PIN change
    const newToken = createSessionToken();
    setSessionCookie(req, res, newToken);

    return res.status(200).json({ success: true });
  } catch (err: unknown) {
    console.error('[admin-change-pin] Unexpected error:', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Unable to update PIN right now.' });
  }
}
