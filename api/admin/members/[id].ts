import type { ApiRequest, ApiResponse } from '../../_lib/types.js';
import { getJsonBody, requireAdmin } from '../../_lib/auth.js';
import { getSupabaseAdmin } from '../../_lib/supabaseAdmin.js';
import { removeTeamPhotoByUrl } from '../../_lib/storage.js';

function extractId(req: ApiRequest): string {
  const fromQuery = req.query?.id;
  if (typeof fromQuery === 'string' && fromQuery.trim()) return fromQuery.trim();
  if (Array.isArray(fromQuery) && fromQuery[0]) return fromQuery[0].trim();

  const maybeParams = (req as ApiRequest & { params?: { id?: string } }).params;
  if (maybeParams?.id && typeof maybeParams.id === 'string') return maybeParams.id.trim();

  return '';
}

function sanitizeSocialLinks(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const allowedKeys = ['linkedin', 'twitter', 'instagram', 'github', 'website'];
  const result: Record<string, string> = {};
  for (const key of allowedKeys) {
    const val = (raw as Record<string, unknown>)[key];
    if (typeof val === 'string') {
      const trimmed = val.trim().slice(0, 300);
      if (trimmed) {
        if (/^(https?:\/\/)/i.test(trimmed)) {
          result[key] = trimmed;
        } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
          result[key] = `https://${trimmed}`;
        }
      }
    }
  }
  return result;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const id = extractId(req);
  if (!id || id.length > 100) {
    return res.status(400).json({ error: 'Invalid team member ID.' });
  }

  if (req.method === 'PATCH') {
    try {
      if (!requireAdmin(req, res, true)) return;

      const body = getJsonBody<Record<string, unknown>>(req);
      const updates: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };

      if (typeof body.name === 'string') {
        const v = body.name.trim().slice(0, 120);
        if (!v) return res.status(400).json({ error: 'Name cannot be empty.' });
        updates.name = v;
      }
      if (typeof body.role === 'string') {
        const v = body.role.trim().slice(0, 120);
        if (!v) return res.status(400).json({ error: 'Role cannot be empty.' });
        updates.role = v;
      }
      if (typeof body.department === 'string') {
        const v = body.department.trim().slice(0, 100);
        if (!v) return res.status(400).json({ error: 'Department cannot be empty.' });
        updates.department = v;
      }
      if ('experience' in body) {
        updates.experience =
          typeof body.experience === 'string' && body.experience.trim()
            ? body.experience.trim().slice(0, 100)
            : null;
      }
      if ('bio' in body) {
        updates.bio =
          typeof body.bio === 'string' && body.bio.trim() ? body.bio.trim().slice(0, 1200) : null;
      }
      if (typeof body.photo_url === 'string') {
        const url = body.photo_url.trim().slice(0, 1000);
        if (!/^(https?:\/\/|\/)/i.test(url)) {
          return res.status(400).json({ error: 'Invalid photo URL.' });
        }
        updates.photo_url = url;
      }
      if ('social_links' in body) {
        updates.social_links = sanitizeSocialLinks(body.social_links);
      }
      if (typeof body.display_order === 'number' && Number.isFinite(body.display_order)) {
        updates.display_order = Math.max(0, Math.floor(body.display_order));
      }
      if (typeof body.is_active === 'boolean') {
        updates.is_active = body.is_active;
      }

      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('team_members')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(200).json({ member: data });
    } catch (err: unknown) {
      console.error('[admin-members PATCH]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Failed to update team member.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      if (!requireAdmin(req, res, true)) return;

      const supabase = getSupabaseAdmin();

      // Lookup existing photo URL first for storage cleanup
      const { data: existing } = await supabase
        .from('team_members')
        .select('id, photo_url')
        .eq('id', id)
        .maybeSingle();

      const { error } = await supabase.from('team_members').delete().eq('id', id);
      if (error) {
        return res.status(500).json({ error: error.message });
      }

      if (existing?.photo_url) {
        await removeTeamPhotoByUrl(supabase, existing.photo_url);
      }

      return res.status(200).json({ deleted: true, id });
    } catch (err: unknown) {
      console.error('[admin-members DELETE]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Failed to delete team member.' });
    }
  }

  res.setHeader('Allow', 'PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
