import type { SupabaseClient } from '@supabase/supabase-js';
import { TEAM_PHOTOS_BUCKET } from './supabaseAdmin.js';

/**
 * Safely delete a team member's photo object from Supabase Storage if it belongs to our bucket.
 */
export async function removeTeamPhotoByUrl(
  supabase: SupabaseClient,
  photoUrl: string | null | undefined
): Promise<void> {
  if (!photoUrl || typeof photoUrl !== 'string' || !photoUrl.includes(TEAM_PHOTOS_BUCKET)) {
    return;
  }

  try {
    const parsed = new URL(photoUrl);
    const marker = `/${TEAM_PHOTOS_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return;

    const filePath = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
    if (!filePath || filePath.includes('..')) return;

    await supabase.storage.from(TEAM_PHOTOS_BUCKET).remove([filePath]);
  } catch (err) {
    console.warn('Could not remove photo from storage:', err);
  }
}
