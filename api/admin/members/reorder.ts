import type { ApiRequest, ApiResponse } from '../../_lib/types.js';
import { getJsonBody, requireAdmin } from '../../_lib/auth.js';
import { getSupabaseAdmin } from '../../_lib/supabaseAdmin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    if (!requireAdmin(req, res, true)) return;

    const body = getJsonBody<{ updates?: unknown }>(req);
    if (!Array.isArray(body.updates) || body.updates.length === 0) {
      return res.status(400).json({ error: 'Reorder updates array is required.' });
    }

    const sanitizedUpdates: { id: string; display_order: number }[] = [];
    for (const item of body.updates) {
      if (!item || typeof item !== 'object') continue;
      const record = item as { id?: unknown; display_order?: unknown };
      if (
        typeof record.id === 'string' &&
        record.id.trim() &&
        typeof record.display_order === 'number' &&
        Number.isFinite(record.display_order)
      ) {
        sanitizedUpdates.push({
          id: record.id.trim(),
          display_order: Math.max(0, Math.floor(record.display_order)),
        });
      }
    }

    if (sanitizedUpdates.length === 0) {
      return res.status(400).json({ error: 'No valid reorder entries provided.' });
    }

    const supabase = getSupabaseAdmin();
    const now = new Date().toISOString();

    const results = await Promise.all(
      sanitizedUpdates.map((entry) =>
        supabase
          .from('team_members')
          .update({ display_order: entry.display_order, updated_at: now })
          .eq('id', entry.id)
      )
    );

    const failed = results.find((r) => r.error);
    if (failed?.error) {
      return res.status(500).json({ error: failed.error.message });
    }

    return res.status(200).json({ success: true });
  } catch (err: unknown) {
    console.error('[admin-members reorder]', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Failed to reorder team members.' });
  }
}
