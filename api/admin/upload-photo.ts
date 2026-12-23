import crypto from 'crypto';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';
import { getJsonBody, requireAdmin } from '../_lib/auth.js';
import { getSupabaseAdmin, TEAM_PHOTOS_BUCKET } from '../_lib/supabaseAdmin.js';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_BYTES = 3.5 * 1024 * 1024; // 3.5 MB raw image (fits comfortably under Vercel 4.5MB body cap)

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    if (!requireAdmin(req, res, true)) return;

    const body = getJsonBody<{ contentType?: unknown; dataBase64?: unknown }>(req);
    const contentType =
      typeof body.contentType === 'string' ? body.contentType.trim().toLowerCase() : '';
    const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';

    const ext = ALLOWED_TYPES[contentType];
    if (!ext) {
      return res.status(400).json({
        error: 'Unsupported image type. Allowed formats: JPEG, PNG, WebP, GIF.',
      });
    }

    if (!dataBase64) {
      return res.status(400).json({ error: 'Image data is required.' });
    }

    // Strip optional data URL prefix safely
    const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0) {
      return res.status(400).json({ error: 'Invalid image encoding.' });
    }
    if (buffer.length > MAX_BYTES) {
      return res.status(413).json({ error: 'Image must be 3.5 MB or smaller.' });
    }

    const supabase = getSupabaseAdmin();
    const randomId = crypto.randomBytes(8).toString('hex');
    const filePath = `members/${Date.now()}-${randomId}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(TEAM_PHOTOS_BUCKET)
      .upload(filePath, buffer, {
        contentType,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return res.status(500).json({
        error: `Storage upload error: ${uploadError.message}`,
      });
    }

    const { data } = supabase.storage.from(TEAM_PHOTOS_BUCKET).getPublicUrl(filePath);
    if (!data?.publicUrl) {
      return res.status(500).json({ error: 'Failed to retrieve public URL for uploaded photo.' });
    }

    return res.status(200).json({ publicUrl: data.publicUrl });
  } catch (err: unknown) {
    console.error('[admin-upload-photo]', err instanceof Error ? err.message : err);
    return res.status(500).json({ error: 'Failed to upload image.' });
  }
}
