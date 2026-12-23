import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import { getJsonBody, requireAdmin } from '../_lib/auth.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const DEFAULT_DEPARTMENTS = [
  'Creative & Design',
  'Engineering & Tech',
  'Strategy & Research',
  'Motion & 3D',
  'Brand & Marketing',
  'Executive Leadership',
];

async function getOrderedDepartments(supabase: ReturnType<typeof getSupabaseAdmin>): Promise<string[]> {
  const { data, error } = await supabase
    .from('departments')
    .select('name, display_order')
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_DEPARTMENTS;
  }

  return data.map((row: { name: string }) => row.name);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    try {
      if (!requireAdmin(req, res, false)) return;

      const supabase = getSupabaseAdmin();
      const departments = await getOrderedDepartments(supabase);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ departments });
    } catch (err: unknown) {
      console.error('[admin-departments GET]', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Failed to load departments.' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    if (!requireAdmin(req, res, true)) return;

    const body = getJsonBody<{
      action?: unknown;
      name?: unknown;
      oldName?: unknown;
      newName?: unknown;
      departments?: unknown;
    }>(req);

    const action = typeof body.action === 'string' ? body.action.trim() : '';

    const supabase = getSupabaseAdmin();

    if (action === 'add') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
      if (!name) return res.status(400).json({ error: 'Department name is required.' });

      const { data: existing } = await supabase
        .from('departments')
        .select('id')
        .eq('name', name)
        .maybeSingle();

      if (!existing) {
        const current = await getOrderedDepartments(supabase);
        const { error } = await supabase
          .from('departments')
          .insert({ name, display_order: current.length + 1 });
        if (error) return res.status(500).json({ error: error.message });
      }

      const departments = await getOrderedDepartments(supabase);
      return res.status(200).json({ departments });
    }

    if (action === 'rename') {
      const oldName = typeof body.oldName === 'string' ? body.oldName.trim().slice(0, 100) : '';
      const newName = typeof body.newName === 'string' ? body.newName.trim().slice(0, 100) : '';
      if (!oldName || !newName) {
        return res.status(400).json({ error: 'Both oldName and newName are required.' });
      }
      if (oldName === newName) {
        const departments = await getOrderedDepartments(supabase);
        return res.status(200).json({ departments });
      }

      const { error: deptError } = await supabase
        .from('departments')
        .update({ name: newName })
        .eq('name', oldName);
      if (deptError) return res.status(500).json({ error: deptError.message });

      const { error: membersError } = await supabase
        .from('team_members')
        .update({ department: newName, updated_at: new Date().toISOString() })
        .eq('department', oldName);
      if (membersError) return res.status(500).json({ error: membersError.message });

      const departments = await getOrderedDepartments(supabase);
      return res.status(200).json({ departments });
    }

    if (action === 'reorder') {
      if (!Array.isArray(body.departments)) {
        return res.status(400).json({ error: 'Ordered departments array is required.' });
      }
      const ordered = body.departments
        .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
        .map((d) => d.trim().slice(0, 100));

      if (ordered.length === 0) {
        return res.status(400).json({ error: 'No valid departments provided.' });
      }

      const uniqueOrdered = Array.from(new Set(ordered));
      for (let i = 0; i < uniqueOrdered.length; i++) {
        const name = uniqueOrdered[i];
        const displayOrder = i + 1;
        const { data: updatedRows, error: updateErr } = await supabase
          .from('departments')
          .update({ display_order: displayOrder })
          .eq('name', name)
          .select('id');

        if (updateErr) return res.status(500).json({ error: updateErr.message });

        if (!updatedRows || updatedRows.length === 0) {
          const { error: insertErr } = await supabase
            .from('departments')
            .insert({ name, display_order: displayOrder });
          if (insertErr) return res.status(500).json({ error: insertErr.message });
        }
      }

      return res.status(200).json({ departments: uniqueOrdered });
    }

    if (action === 'delete') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
      if (!name) return res.status(400).json({ error: 'Department name is required.' });

      const { error: delErr } = await supabase.from('departments').delete().eq('name', name);
      if (delErr) return res.status(500).json({ error: delErr.message });

      const { data: affected } = await supabase
        .from('team_members')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq('department', name)
        .select('id');

      const departments = await getOrderedDepartments(supabase);
      return res.status(200).json({
        departments,
        affectedMemberCount: affected?.length || 0,
      });
    }

    return res.status(400).json({ error: 'Unsupported department action.' });
  } catch (err: unknown) {
    console.error('[admin-departments POST]', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Failed to update departments.' });
  }
}
