import { createClient } from '@supabase/supabase-js';
import { TeamMember, AdminAuthConfig } from '../types/team';
import { ENABLE_INQUIRY_SUBMISSION } from './features';

const DEFAULT_URL = 'https://zftovspjfimncmrihjtp.supabase.co';
const DEFAULT_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdG92c3BqZmltbmNtcmloanRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkxMjcxMzksImV4cCI6MjEwNDcwMzEzOX0.MI1VUnlLdnvKbOQMbDTzxptUgMS25CQf-R3WKfYtHNk';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || DEFAULT_URL;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;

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
      .order('display_order', { ascending: true });

    if (!error && data && data.length > 0) {
      // Check if all display_orders are 0 (uninitialized)
      const hasCustomOrder = data.some((d: any) => typeof d.display_order === 'number' && d.display_order > 0);

      if (hasCustomOrder) {
        // Sorted by positive display_order from Supabase
        const sorted = [...data].sort((a: any, b: any) => {
          const ordA = (a.display_order !== null && a.display_order !== undefined && a.display_order > 0) ? a.display_order : 9999;
          const ordB = (b.display_order !== null && b.display_order !== undefined && b.display_order > 0) ? b.display_order : 9999;
          return ordA - ordB;
        });
        const names = sorted.map((d: { name: string }) => d.name);
        try {
          localStorage.setItem(LOCAL_STORAGE_DEPARTMENTS_KEY, JSON.stringify(names));
        } catch {}
        return names;
      }

      // If all rows have display_order = 0, check localStorage to see if admin arranged them locally
      try {
        const local = localStorage.getItem(LOCAL_STORAGE_DEPARTMENTS_KEY);
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const dbNames = data.map((d: { name: string }) => d.name);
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

      const names = data.map((d: { name: string }) => d.name);
      return names;
    }
  } catch {
    // ignore
  }

  // 2. Fallback to localStorage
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
    const newOrder = updated.length;
    // Check if row already exists
    const { data: existing } = await supabase.from('departments').select('id').eq('name', trimmed);
    if (existing && existing.length > 0) {
      await supabase.from('departments').update({ display_order: newOrder }).eq('name', trimmed);
    } else {
      await supabase.from('departments').insert({ name: trimmed, display_order: newOrder });
    }
  } catch {
    // ignore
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

  // Update in Supabase departments table
  const updatePromises = orderedDepartments.map(async (name, index) => {
    const display_order = index + 1;
    // 1. Try update by name
    const { data, error } = await supabase
      .from('departments')
      .update({ display_order })
      .eq('name', name)
      .select();

    if (error) {
      throw error;
    }

    // 2. If no existing row was updated (data is empty array), insert it
    if (!data || data.length === 0) {
      const { error: insertErr } = await supabase
        .from('departments')
        .insert({ name, display_order });
      if (insertErr) {
        throw insertErr;
      }
    }
  });

  await Promise.all(updatePromises);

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
// Admin Security Config Operations
// -------------------------------------------------------------

export async function getAdminAuthConfig(): Promise<AdminAuthConfig> {
  // Check Supabase first
  try {
    const { data, error } = await supabase
      .from('admin_auth_config')
      .select('pin, updated_at')
      .eq('id', 'primary')
      .single();

    if (!error && data) {
      return {
        pin: data.pin || DEFAULT_ADMIN_PIN,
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
      const parsed = JSON.parse(local);
      return {
        pin: parsed?.pin || DEFAULT_ADMIN_PIN,
        updated_at: parsed?.updated_at,
      };
    }
  } catch {
    // ignore
  }

  return {
    pin: DEFAULT_ADMIN_PIN,
  };
}

export async function saveAdminAuthConfig(config: AdminAuthConfig): Promise<void> {
  const sanitized: AdminAuthConfig = {
    pin: config.pin,
    updated_at: config.updated_at || new Date().toISOString(),
  };

  // Always update local cache for high reliability
  try {
    localStorage.setItem(LOCAL_STORAGE_ADMIN_KEY, JSON.stringify(sanitized));
  } catch {
    // ignore
  }

  // Attempt to persist in Supabase admin_auth_config table (clearing legacy 2FA fields)
  try {
    await supabase.from('admin_auth_config').upsert({
      id: 'primary',
      pin: sanitized.pin,
      mfa_enabled: false,
      totp_secret: null,
      updated_at: sanitized.updated_at,
    });
  } catch (err) {
    console.warn('Could not sync admin config to Supabase database (table may not exist yet):', err);
  }
}

// -------------------------------------------------------------
// Client Inquiries Data Access (Supabase + Gmail SMTP Integrated)
// -------------------------------------------------------------

export async function submitInquiry(inquiry: {
  name: string;
  email: string;
  company?: string;
  service: string;
  message: string;
}): Promise<{ success: boolean; emailDelivered?: boolean; error?: string }> {
  // In-development mode protection: Controlled at code level
  if (!ENABLE_INQUIRY_SUBMISSION) {
    return {
      success: false,
      error: 'This feature is currently in development. Please contact our studio directly.',
    };
  }

  let emailDispatched = false;

  // 1. Dispatch Email via Backend Gmail SMTP (/api/send-inquiry)
  try {
    const emailRes = await fetch('/api/send-inquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inquiry),
    });

    const emailData = await emailRes.json().catch(() => null);

    if (emailRes.ok && emailData?.success) {
      emailDispatched = true;
    } else {
      console.warn('Backend SMTP returned warning:', emailData?.error);
    }
  } catch (netErr) {
    console.warn('Could not contact /api/send-inquiry endpoint:', netErr);
  }

  // 2. Save to Supabase 'inquiries' table as reliable storage & audit log
  try {
    const { error } = await supabase.from('inquiries').insert([
      {
        name: inquiry.name,
        email: inquiry.email,
        company: inquiry.company || null,
        service: inquiry.service,
        message: inquiry.message,
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.info('Supabase inquiry insert note:', error.message);
      // Fallback cache so user inquiry is never lost
      try {
        const stored = JSON.parse(localStorage.getItem('gothon_cached_inquiries') || '[]');
        stored.push({ ...inquiry, id: Date.now().toString(), created_at: new Date().toISOString() });
        localStorage.setItem('gothon_cached_inquiries', JSON.stringify(stored));
      } catch {
        // ignore
      }
    }

    return { success: true, emailDelivered: emailDispatched };
  } catch (err: any) {
    console.warn('Inquiry submission fallback storage used:', err);
    try {
      const stored = JSON.parse(localStorage.getItem('gothon_cached_inquiries') || '[]');
      stored.push({ ...inquiry, id: Date.now().toString(), created_at: new Date().toISOString() });
      localStorage.setItem('gothon_cached_inquiries', JSON.stringify(stored));
      return { success: true, emailDelivered: emailDispatched };
    } catch {
      return { success: false, error: 'Could not record inquiry. Please try again.' };
    }
  }
}

