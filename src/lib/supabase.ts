import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { TeamMember } from '../types/team';

const supabaseUrl = (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey =
  (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const STORAGE_BUCKET = 'team-photos';

export const DEFAULT_DEPARTMENTS = [
  'Creative & Design',
  'Engineering & Tech',
  'Strategy & Research',
  'Motion & 3D',
  'Brand & Marketing',
  'Executive Leadership',
];

// -------------------------------------------------------------
// Public Read-Only Data Access (anon key, strict RLS)
// All admin mutations live in src/lib/adminApi.ts -> /api/admin/*
// -------------------------------------------------------------

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('team_members')
      .select(
        'id, name, role, department, experience, bio, photo_url, social_links, display_order, is_active, created_at, updated_at'
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.warn('Supabase fetchTeamMembers warning:', error.message);
      return [];
    }

    return (data as TeamMember[]) || [];
  } catch (err) {
    console.error('Error fetching team members:', err);
    return [];
  }
}

export async function fetchDepartments(): Promise<string[]> {
  if (!supabase) return DEFAULT_DEPARTMENTS;

  try {
    const { data, error } = await supabase
      .from('departments')
      .select('name, display_order')
      .order('display_order', { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((d: { name: string }) => d.name);
    }
  } catch {
    // Fallback to defaults if table is unreachable
  }

  return DEFAULT_DEPARTMENTS;
}
