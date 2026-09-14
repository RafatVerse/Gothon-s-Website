import { createClient } from '@supabase/supabase-js';
import { TeamMember, AdminAuthConfig } from '../types/team';

const DEFAULT_URL = 'https://zftovspjfimncmrihjtp.supabase.co';
const DEFAULT_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdG92c3BqZmltbmNtcmloanRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxMjcxMzksImV4cCI6MjEwNDcwMzEzOX0.MI1VUnlLdnvKbOQMbDTzxptUgMS25CQf-R3WKfYtHNk';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const STORAGE_BUCKET = 'team-photos';
const LOCAL_STORAGE_ADMIN_KEY = 'gothon_admin_auth_v1';
const DEFAULT_ADMIN_PIN = '1234';

// -------------------------------------------------------------
// Team Members Data Access
// -------------------------------------------------------------

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  try {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      console.warn('Supabase fetchTeamMembers warning (table may not be initialized yet):', error.message);
      return [];
    }

    return (data as TeamMember[]) || [];
  } catch (err) {
    console.error('Error fetching team members:', err);
    return [];
  }
}

export async function createTeamMember(
  member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from('team_members')
    .insert([
      {
        name: member.name,
        role: member.role,
        department: member.department,
        experience: member.experience || null,
        bio: member.bio || null,
        photo_url: member.photo_url,
        social_links: member.social_links || {},
        display_order: member.display_order ?? 0,
        is_active: member.is_active ?? true,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as TeamMember;
}

export async function updateTeamMember(
  id: string,
  member: Partial<TeamMember>
): Promise<TeamMember> {
  const { data, error } = await supabase
    .from('team_members')
    .update({
      ...member,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as TeamMember;
}

// -------------------------------------------------------------
// Departments Management
// -------------------------------------------------------------
const DEFAULT_DEPARTMENTS = [
  'Creative & Design',
  'Engineering & Tech',
  'Strategy & Research',
  'Motion & 3D',
  'Brand & Marketing',
  'Executive Leadership',
];

const LOCAL_STORAGE_DEPARTMENTS_KEY = 'gothon_departments_list_v1';

export async function fetchDepartments(): Promise<string[]> {
  // 1. Try Supabase with display_order
  try {
    const { data, error } = await supabase
      .from('departments')
      .select('name, display_order')
      .order('display_order', { ascending: true, nullsFirst: false });

    if (!error && data && data.length > 0) {
      const names = data.map((d: { name: string }) => d.name);
      try {
        localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(names));
      } catch {
        // ignore
      }
      return names;
    }
  } catch {
    // ignore
  }

  // 2. Try Supabase fallback without display_order column (if column not added yet)
  try {
    const { data, error } = await supabase
      .from('departments')
      .select('name');

    if (!error && data && data.length > 0) {
      const dbNames = data.map((d: { name: string }) => d.name);
      // Check local storage to see if the user sorted them
      try {
        const local = localStorage.getItem(LOCAL_STORAGE_DEPARTMENTS_KEY);
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const ordered = parsed.filter((p: string) => dbNames.includes(p));
            dbNames.forEach((name: string) => {
              if (!ordered.includes(name)) ordered.push(name);
            });
            return ordered;
          }
        }
      } catch {
        // ignore
      }
      return dbNames;
    }
  } catch {
    // ignore
  }

  // 3. Fallback to localStorage
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_DEPARTMENTS_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  return DEFAULT_DEPARTMENTS;
}

export async function saveDepartment(name: string): Promise<string[]> {
  const trimmed = name.trim();
  if (!trimmed) return [];

  // Always update local storage
  const current = await fetchDepartments();
  const updated = Array.from(new Set([...current, trimmed]));
  try {
    localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  // Try saving to Supabase with display_order
  try {
    await supabase.from('departments').upsert(
      { name: trimmed, display_order: updated.length },
      { onConflict: 'name' }
    );
  } catch {
    try {
      await supabase.from('departments').upsert({ name: trimmed }, { onConflict: 'name' });
    } catch {
      // ignore if table doesn't exist yet
    }
  }

  return updated;
}

export async function reorderDepartments(orderedDepartments: string[]): Promise<string[]> {
  // Always update local storage immediately
  try {
    localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(orderedDepartments));
  } catch {
    // ignore
  }

  // Update in Supabase departments table if available
  try {
    const promises = orderedDepartments.map((name, index) =>
      supabase
        .from('departments')
        .upsert(
          { name, display_order: index + 1 },
          { onConflict: 'name' }
        )
    );
    await Promise.all(promises);
  } catch (err) {
    console.warn('Could not update display_order in departments table in Supabase:', err);
  }

  return orderedDepartments;
}

export async function updateDepartmentName(oldName: string, newName: string): Promise<string[]> {
  const trimmedOld = oldName.trim();
  const trimmedNew = newName.trim();
  if (!trimmedNew || trimmedOld === trimmedNew) {
    return await fetchDepartments();
  }

  // Update in local storage
  const current = await fetchDepartments();
  const updated = current.map((d) => (d === trimmedOld ? trimmedNew : d));
  try {
    localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  // Update in Supabase departments table if available
  try {
    await supabase.from('departments').update({ name: trimmedNew }).eq('name', trimmedOld);
  } catch {
    // ignore
  }

  // Update all team_members who had this department
  try {
    await supabase.from('team_members').update({ department: trimmedNew }).eq('department', trimmedOld);
  } catch {
    // ignore
  }

  return updated;
}

export async function deleteDepartment(
  deptName: string
): Promise<{ updatedDepartments: string[]; affectedMemberCount: number }> {
  const trimmed = deptName.trim();

  // Remove from local storage
  const current = await fetchDepartments();
  const updated = current.filter((d) => d !== trimmed);
  try {
    localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  // Delete from Supabase departments table if available
  try {
    await supabase.from('departments').delete().eq('name', trimmed);
  } catch {
    // ignore
  }

  // Deactivate members from client side (set is_active: false, but preserve their record in database)
  let affectedMemberCount = 0;
  try {
    const { data } = await supabase
      .from('team_members')
      .update({ is_active: false })
      .eq('department', trimmed)
      .select('id');
    if (data) {
      affectedMemberCount = data.length;
    }
  } catch {
    // ignore
  }

  return { updatedDepartments: updated, affectedMemberCount };
}

export async function deleteTeamMember(id: string, photoUrl?: string | null): Promise<void> {
  // If there's an associated photo stored in team-photos bucket, attempt cleanup
  if (photoUrl && photoUrl.includes(STORAGE_BUCKET)) {
    try {
      await deleteMemberPhoto(photoUrl);
    } catch {
      // Photo deletion error should not block member record deletion
    }
  }

  const { error } = await supabase.from('team_members').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function reorderTeamMembers(
  updates: { id: string; display_order: number }[]
): Promise<void> {
  // Batch update display orders
  const promises = updates.map((item) =>
    supabase
      .from('team_members')
      .update({ display_order: item.display_order, updated_at: new Date().toISOString() })
      .eq('id', item.id)
  );

  const results = await Promise.all(promises);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    throw new Error(failed.error.message);
  }
}

// -------------------------------------------------------------
// Storage Operations
// -------------------------------------------------------------

export async function uploadMemberPhoto(file: File): Promise<string> {
  // Sanitize filename
  const cleanExt = file.name.split('.').pop() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${cleanExt}`;
  const filePath = `members/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Storage upload error: ${uploadError.message}. Make sure the bucket '${STORAGE_BUCKET}' exists.`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);

  if (!data || !data.publicUrl) {
    throw new Error('Failed to retrieve public URL for uploaded photo.');
  }

  return data.publicUrl;
}

export async function deleteMemberPhoto(photoUrl: string): Promise<void> {
  try {
    const url = new URL(photoUrl);
    // Find path after /team-photos/
    const marker = `/${STORAGE_BUCKET}/`;
    const index = url.pathname.indexOf(marker);
    if (index !== -1) {
      const filePath = decodeURIComponent(url.pathname.substring(index + marker.length));
      await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
    }
  } catch (err) {
    console.warn('Could not parse or delete photo from storage:', err);
  }
}

// -------------------------------------------------------------
// Admin Security & MFA Config Operations
// -------------------------------------------------------------

export async function getAdminAuthConfig(): Promise<AdminAuthConfig> {
  // Check Supabase first
  try {
    const { data, error } = await supabase
      .from('admin_auth_config')
      .select('*')
      .eq('id', 'primary')
      .single();

    if (!error && data) {
      return {
        pin: data.pin || DEFAULT_ADMIN_PIN,
        mfa_enabled: !!data.mfa_enabled,
        totp_secret: data.totp_secret,
        updated_at: data.updated_at,
      };
    }
  } catch {
    // fallback
  }

  // LocalStorage Fallback (ensures admin works even prior to running SQL script)
  try {
    const local = localStorage.getItem(LOCAL_STORAGE_ADMIN_KEY);
    if (local) {
      return JSON.parse(local);
    }
  } catch {
    // ignore
  }

  return {
    pin: DEFAULT_ADMIN_PIN,
    mfa_enabled: false,
  };
}

export async function saveAdminAuthConfig(config: AdminAuthConfig): Promise<void> {
  // Always update local cache for high reliability
  try {
    localStorage.setItem(LOCAL_STORAGE_ADMIN_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }

  // Attempt to persist in Supabase admin_auth_config table
  try {
    await supabase.from('admin_auth_config').upsert({
      id: 'primary',
      pin: config.pin,
      mfa_enabled: config.mfa_enabled,
      totp_secret: config.totp_secret || null,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Could not sync admin config to Supabase database (table may not exist yet):', err);
  }
}
