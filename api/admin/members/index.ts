import type { ApiRequest, ApiResponse } from '../../_lib/types.js';
import { getJsonBody, requireAdmin } from '../../_lib/auth.js';
import { getSupabaseAdmin } from '../../_lib/supabaseAdmin.js';

function sanitizeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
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
  if (req.method === 'GET') {
    try {
      if (!requireAdmin(req, res, false)) return;

      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ members: data || [] });
    } catch (err: unknown) {
      console.error('[admin-members GET]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Failed to load team members.' });
    }
  }

  if (req.method === 'POST') {
    try {
      if (!requireAdmin(req, res, true)) return;

      const body = getJsonBody<Record<string, unknown>>(req);
      const name = sanitizeString(body.name, 120);
      const role = sanitizeString(body.role, 120);
      const department = sanitizeString(body.department, 100);
      const experience = sanitizeString(body.experience, 100) || null;
      const bio = sanitizeString(body.bio, 1200) || null;
      const photoUrl = sanitizeString(body.photo_url, 1000);
      const socialLinks = sanitizeSocialLinks(body.social_links);
      const displayOrder =
        typeof body.display_order === 'number' && Number.isFinite(body.display_order)
          ? Math.max(0, Math.floor(body.display_order))
          : 0;
      const isActive = typeof body.is_active === 'boolean' ? body.is_active : true;

      if (!name || !role || !department || !photoUrl) {
        return res.status(400).json({
          error: 'Name, role, department, and photo URL are required.',
        });
      }

      if (!/^(https?:\/\/|\/)/i.test(photoUrl)) {
        return res.status(400).json({ error: 'Invalid photo URL.' });
      }

      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('team_members')
        .insert([
          {
            name,
            role,
            department,
            experience,
            bio,
            photo_url: photoUrl,
            social_links: socialLinks,
            display_order: displayOrder,
            is_active: isActive,
          },
        ])
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: error.message });
      }

      return res.status(201).json({ member: data });
    } catch (err: unknown) {
      console.error('[admin-members POST]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Failed to create team member.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
