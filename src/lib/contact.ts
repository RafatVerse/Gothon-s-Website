import { useEffect, useState } from 'react';
import { StudioContactInfo, DEFAULT_CONTACT_INFO } from '../types/contact';
import { supabase } from './supabase';

const CONTACT_STORAGE_KEY = 'gothon_studio_contact_info_v1';
const UPDATE_EVENT_NAME = 'gothon-contact-updated';

/**
 * Normalizes any user-entered social media or website link into a guaranteed
 * absolute, valid URL with 'https://' protocol.
 *
 * Prevents the critical issue where typing 'instagram.com/agency' or 'facebook.com/agency'
 * without 'https://' causes the browser to treat it as a relative URL on the current
 * website domain (e.g. 'https://mywebsite.com/facebook.com/agency'), which causes 404 or
 * redirect loop instead of opening the user's intended profile.
 */
export function normalizeSocialUrl(
  url: string,
  platform?: 'instagram' | 'facebook' | 'linkedin' | 'general'
): string {
  if (!url) return '';
  let cleaned = String(url).trim();
  if (!cleaned) return '';

  // Remove wrapping quotes, spaces, or stray angle brackets
  cleaned = cleaned.replace(/^["'<\(\[]+|["'>\)\]]+$/g, '').trim();

  // If user entered just a handle starting with '@' (e.g. '@gothon.agency')
  if (cleaned.startsWith('@')) {
    const handle = cleaned.slice(1).trim();
    if (platform === 'instagram') return `https://instagram.com/${handle}`;
    if (platform === 'facebook') return `https://facebook.com/${handle}`;
    if (platform === 'linkedin') return `https://linkedin.com/company/${handle}`;
    return `https://${handle}`;
  }

  // If already starts with http:// or https://, return cleanly
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }

  // If starts with '//' (protocol-relative)
  if (cleaned.startsWith('//')) {
    return `https:${cleaned}`;
  }

  // If user entered a plain username without dots or slashes and platform is known
  if (!cleaned.includes('/') && !cleaned.includes('.') && platform && platform !== 'general') {
    if (platform === 'instagram') return `https://instagram.com/${cleaned}`;
    if (platform === 'facebook') return `https://facebook.com/${cleaned}`;
    if (platform === 'linkedin') return `https://linkedin.com/company/${cleaned}`;
  }

  // Standard case: 'facebook.com/xxx', 'www.instagram.com/xxx', 'linkedin.com/in/xxx'
  return `https://${cleaned}`;
}

/**
 * Synchronous read from local storage with fallback to default values.
 * Prevents layout shifts on initial paint.
 */
export function getStoredContactInfo(): StudioContactInfo {
  if (typeof window === 'undefined') {
    return DEFAULT_CONTACT_INFO;
  }

  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        primaryPhone: parsed.primaryPhone ?? DEFAULT_CONTACT_INFO.primaryPhone,
        secondaryPhone: parsed.secondaryPhone ?? DEFAULT_CONTACT_INFO.secondaryPhone,
        email: parsed.email || DEFAULT_CONTACT_INFO.email,
        address: parsed.address ?? DEFAULT_CONTACT_INFO.address,
        socialLinks: {
          instagram: normalizeSocialUrl(parsed.socialLinks?.instagram ?? '', 'instagram'),
          facebook: normalizeSocialUrl(parsed.socialLinks?.facebook ?? '', 'facebook'),
          linkedin: normalizeSocialUrl(parsed.socialLinks?.linkedin ?? '', 'linkedin'),
        },
        updatedAt: parsed.updatedAt,
      };
    }
  } catch (err) {
    console.warn('Could not parse local contact info:', err);
  }

  return DEFAULT_CONTACT_INFO;
}

export const SITE_SETTINGS_SQL = `-- =========================================================================
-- GOTHON STUDIO: CREATE SITE_SETTINGS TABLE
-- Run this in your Supabase Project -> SQL Editor -> New Query -> Run
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow anon operations on site settings" ON public.site_settings;

CREATE POLICY "Public can view site settings"
    ON public.site_settings FOR SELECT
    USING (true);

CREATE POLICY "Allow anon operations on site settings"
    ON public.site_settings FOR ALL
    USING (true)
    WITH CHECK (true);

-- Enable Realtime updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;

-- Seed initial contact information if not exists
INSERT INTO public.site_settings (key, value)
VALUES (
    'contact_info',
    '{
        "primaryPhone": "+880 1819-000000",
        "secondaryPhone": "",
        "email": "contact@gothon.agency",
        "address": "Dhaka, Bangladesh",
        "socialLinks": {
            "instagram": "https://instagram.com/gothon.agency",
            "facebook": "https://facebook.com/gothon",
            "linkedin": "https://linkedin.com/company/gothon"
        }
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
`;

/**
 * Check whether the site_settings table is created and accessible in Supabase
 */
export async function checkSiteSettingsTableStatus(): Promise<{
  connected: boolean;
  tableExists: boolean;
  error?: string;
}> {
  try {
    const { error } = await supabase
      .from('site_settings')
      .select('key')
      .limit(1);

    if (error) {
      return {
        connected: true,
        tableExists: false,
        error: error.message,
      };
    }

    return {
      connected: true,
      tableExists: true,
    };
  } catch (err: any) {
    return {
      connected: false,
      tableExists: false,
      error: err?.message || 'Database connection error',
    };
  }
}

/**
 * Asynchronously fetch contact info directly from Supabase.
 * Prioritizes Supabase so that ANY device, computer, or visitor gets the exact
 * live saved data rather than local defaults.
 */
export async function fetchContactInfo(): Promise<StudioContactInfo> {
  const localData = getStoredContactInfo();

  // 1. PRIMARY: Supabase site_settings table (Key: 'contact_info')
  try {
    const { data: siteData, error: siteErr } = await supabase
      .from('site_settings')
      .select('value, updated_at')
      .eq('key', 'contact_info')
      .maybeSingle();

    if (!siteErr && siteData?.value) {
      const parsed = typeof siteData.value === 'string' ? JSON.parse(siteData.value) : siteData.value;
      if (parsed && typeof parsed === 'object') {
        const merged: StudioContactInfo = {
          primaryPhone: parsed.primaryPhone ?? '',
          secondaryPhone: parsed.secondaryPhone ?? '',
          email: parsed.email || DEFAULT_CONTACT_INFO.email,
          address: parsed.address ?? DEFAULT_CONTACT_INFO.address,
          socialLinks: {
            instagram: normalizeSocialUrl(parsed.socialLinks?.instagram ?? '', 'instagram'),
            facebook: normalizeSocialUrl(parsed.socialLinks?.facebook ?? '', 'facebook'),
            linkedin: normalizeSocialUrl(parsed.socialLinks?.linkedin ?? '', 'linkedin'),
          },
          updatedAt: siteData.updated_at || parsed.updatedAt || new Date().toISOString(),
        };
        try {
          localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return merged;
      }
    }
  } catch (err) {
    console.info('Supabase site_settings table fetch check:', err);
  }

  // 2. FALLBACK: admin_auth_config table (Row id: 'contact_info')
  try {
    const { data: authData, error: authErr } = await supabase
      .from('admin_auth_config')
      .select('totp_secret, updated_at')
      .eq('id', 'contact_info')
      .maybeSingle();

    if (!authErr && authData?.totp_secret) {
      try {
        const parsed = JSON.parse(authData.totp_secret);
        if (parsed && typeof parsed === 'object' && (parsed.email || parsed.socialLinks || parsed.primaryPhone || parsed.address)) {
          const merged: StudioContactInfo = {
            primaryPhone: parsed.primaryPhone ?? '',
            secondaryPhone: parsed.secondaryPhone ?? '',
            email: parsed.email || DEFAULT_CONTACT_INFO.email,
            address: parsed.address ?? DEFAULT_CONTACT_INFO.address,
            socialLinks: {
              instagram: normalizeSocialUrl(parsed.socialLinks?.instagram ?? '', 'instagram'),
              facebook: normalizeSocialUrl(parsed.socialLinks?.facebook ?? '', 'facebook'),
              linkedin: normalizeSocialUrl(parsed.socialLinks?.linkedin ?? '', 'linkedin'),
            },
            updatedAt: authData.updated_at || parsed.updatedAt || new Date().toISOString(),
          };
          try {
            localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
          } catch {}
          return merged;
        }
      } catch (jsonErr) {
        console.warn('Error parsing Supabase fallback contact JSON:', jsonErr);
      }
    }
  } catch (sbErr) {
    console.warn('Supabase fetch attempt on admin_auth_config:', sbErr);
  }

  // 3. Fallback: Express backend endpoint /api/contact-info (if running in full-stack dev)
  try {
    const res = await fetch('/api/contact-info');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.contact) {
        const merged: StudioContactInfo = {
          primaryPhone: data.contact.primaryPhone ?? '',
          secondaryPhone: data.contact.secondaryPhone ?? '',
          email: data.contact.email || DEFAULT_CONTACT_INFO.email,
          address: data.contact.address ?? DEFAULT_CONTACT_INFO.address,
          socialLinks: {
            instagram: normalizeSocialUrl(data.contact.socialLinks?.instagram ?? '', 'instagram'),
            facebook: normalizeSocialUrl(data.contact.socialLinks?.facebook ?? '', 'facebook'),
            linkedin: normalizeSocialUrl(data.contact.socialLinks?.linkedin ?? '', 'linkedin'),
          },
          updatedAt: data.contact.updatedAt,
        };
        try {
          localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return merged;
      }
    }
  } catch {
    // Backend not running (e.g. static CDN or Vercel)
  }

  return localData;
}

/**
 * Save contact info permanently to Supabase and cache locally.
 * Normalizes all social URLs before saving so relative URL redirection bugs never happen.
 */
export async function saveContactInfo(
  info: StudioContactInfo
): Promise<{
  success: boolean;
  error?: string;
  savedToSiteSettings?: boolean;
  savedToFallback?: boolean;
}> {
  // Normalize social URLs so they are guaranteed absolute https:// links
  const sanitized: StudioContactInfo = {
    primaryPhone: info.primaryPhone?.trim() ?? '',
    secondaryPhone: info.secondaryPhone?.trim() ?? '',
    email: info.email?.trim() || DEFAULT_CONTACT_INFO.email,
    address: info.address?.trim() || DEFAULT_CONTACT_INFO.address,
    socialLinks: {
      instagram: normalizeSocialUrl(info.socialLinks?.instagram?.trim() ?? '', 'instagram'),
      facebook: normalizeSocialUrl(info.socialLinks?.facebook?.trim() ?? '', 'facebook'),
      linkedin: normalizeSocialUrl(info.socialLinks?.linkedin?.trim() ?? '', 'linkedin'),
    },
    updatedAt: new Date().toISOString(),
  };

  let savedToSiteSettings = false;
  let savedToFallback = false;
  let siteSettingsError = '';
  let fallbackError = '';

  // 1. PRIMARY: Supabase site_settings table (key: 'contact_info')
  try {
    const { error: siteErr } = await supabase.from('site_settings').upsert({
      key: 'contact_info',
      value: sanitized,
      updated_at: sanitized.updatedAt,
    });

    if (!siteErr) {
      savedToSiteSettings = true;
    } else {
      siteSettingsError = siteErr.message;
      console.info('Supabase site_settings save note:', siteErr.message);
    }
  } catch (err: any) {
    siteSettingsError = err?.message || 'Database error';
    console.info('site_settings exception:', err);
  }

  // 2. FALLBACK / BACKUP: admin_auth_config table (id: 'contact_info')
  try {
    const { error: authErr } = await supabase.from('admin_auth_config').upsert({
      id: 'contact_info',
      pin: '1234',
      mfa_enabled: false,
      totp_secret: JSON.stringify(sanitized),
      updated_at: sanitized.updatedAt,
    });

    if (!authErr) {
      savedToFallback = true;
    } else {
      fallbackError = authErr.message;
      console.warn('Supabase admin_auth_config upsert note:', authErr.message);
    }
  } catch (err: any) {
    fallbackError = err?.message || 'Database connection error';
    console.warn('admin_auth_config exception:', err);
  }

  // 3. Persist to Express backend /api/contact-info if available
  try {
    await fetch('/api/contact-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitized),
    });
  } catch {
    // Ignored in serverless/static environments
  }

  // If BOTH database saves failed, explicitly report failure to the user
  if (!savedToSiteSettings && !savedToFallback) {
    return {
      success: false,
      savedToSiteSettings: false,
      savedToFallback: false,
      error: `Could not save to Supabase: ${siteSettingsError || fallbackError}. Please run the SQL migration in Supabase SQL Editor.`,
    };
  }

  // 4. Update local storage & dispatch local event for immediate reactivity on this device
  try {
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(sanitized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent<StudioContactInfo>(UPDATE_EVENT_NAME, { detail: sanitized })
      );
    }
  } catch (storageErr) {
    console.warn('LocalStorage save warning:', storageErr);
  }

  return {
    success: true,
    savedToSiteSettings,
    savedToFallback,
    error: !savedToSiteSettings ? siteSettingsError : undefined,
  };
}

// =========================================================================
// Real-time Supabase Subscription & State Sharing Manager
// =========================================================================
let sharedContactInfo: StudioContactInfo = getStoredContactInfo();
const subscribers = new Set<(info: StudioContactInfo) => void>();
let activeChannels: {
  siteSettings: any;
  auth: any;
} | null = null;
let teardownTimer: any = null;
let isInitialFetchDone = false;

function broadcastUpdate(newInfo: StudioContactInfo) {
  sharedContactInfo = newInfo;
  try {
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(newInfo));
  } catch {}
  subscribers.forEach((cb) => {
    try {
      cb(newInfo);
    } catch (err) {
      console.warn('Subscriber update callback error:', err);
    }
  });
}

// Global browser window listener for custom update events (e.g. from admin panel)
if (typeof window !== 'undefined') {
  window.addEventListener(UPDATE_EVENT_NAME, (e: Event) => {
    const customEvent = e as CustomEvent<StudioContactInfo>;
    if (customEvent.detail) {
      broadcastUpdate(customEvent.detail);
    }
  });
}

function setupRealtimeChannels() {
  if (activeChannels) return;

  const channelSuffix = Math.random().toString(36).substring(2, 9);

  try {
    const siteSettingsChannel = supabase
      .channel(`site_settings_contact_${channelSuffix}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'site_settings',
          filter: 'key=eq.contact_info',
        },
        (payload: any) => {
          if (payload?.new?.value) {
            try {
              const updated =
                typeof payload.new.value === 'string'
                  ? JSON.parse(payload.new.value)
                  : payload.new.value;
              const sanitized: StudioContactInfo = {
                primaryPhone: updated.primaryPhone ?? '',
                secondaryPhone: updated.secondaryPhone ?? '',
                email: updated.email || DEFAULT_CONTACT_INFO.email,
                address: updated.address ?? DEFAULT_CONTACT_INFO.address,
                socialLinks: {
                  instagram: normalizeSocialUrl(updated.socialLinks?.instagram ?? '', 'instagram'),
                  facebook: normalizeSocialUrl(updated.socialLinks?.facebook ?? '', 'facebook'),
                  linkedin: normalizeSocialUrl(updated.socialLinks?.linkedin ?? '', 'linkedin'),
                },
                updatedAt: payload.new.updated_at,
              };
              broadcastUpdate(sanitized);
            } catch (err) {
              console.warn('Realtime site_settings contact parse error:', err);
            }
          }
        }
      )
      .subscribe();

    const authChannel = supabase
      .channel(`contact_info_auth_${channelSuffix}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'admin_auth_config',
          filter: 'id=eq.contact_info',
        },
        (payload: any) => {
          if (payload?.new?.totp_secret) {
            try {
              const updated = JSON.parse(payload.new.totp_secret);
              if (updated && (updated.email || updated.socialLinks || updated.primaryPhone)) {
                const sanitized: StudioContactInfo = {
                  primaryPhone: updated.primaryPhone ?? '',
                  secondaryPhone: updated.secondaryPhone ?? '',
                  email: updated.email || DEFAULT_CONTACT_INFO.email,
                  address: updated.address ?? DEFAULT_CONTACT_INFO.address,
                  socialLinks: {
                    instagram: normalizeSocialUrl(updated.socialLinks?.instagram ?? '', 'instagram'),
                    facebook: normalizeSocialUrl(updated.socialLinks?.facebook ?? '', 'facebook'),
                    linkedin: normalizeSocialUrl(updated.socialLinks?.linkedin ?? '', 'linkedin'),
                  },
                  updatedAt: payload.new.updated_at,
                };
                broadcastUpdate(sanitized);
              }
            } catch (err) {
              console.warn('Realtime contact parse error:', err);
            }
          }
        }
      )
      .subscribe();

    activeChannels = {
      siteSettings: siteSettingsChannel,
      auth: authChannel,
    };
  } catch (err) {
    console.warn('Error establishing Supabase realtime channels:', err);
  }
}

function teardownRealtimeChannels() {
  if (!activeChannels) return;
  const channels = activeChannels;
  activeChannels = null;
  try {
    if (channels.siteSettings) {
      supabase.removeChannel(channels.siteSettings);
    }
    if (channels.auth) {
      supabase.removeChannel(channels.auth);
    }
  } catch (err) {
    console.warn('Error removing Supabase realtime channels:', err);
  }
}

function subscribeContactInfo(cb: (info: StudioContactInfo) => void): () => void {
  if (teardownTimer) {
    clearTimeout(teardownTimer);
    teardownTimer = null;
  }

  subscribers.add(cb);

  if (subscribers.size === 1) {
    setupRealtimeChannels();
  }

  return () => {
    subscribers.delete(cb);
    if (subscribers.size === 0) {
      teardownTimer = setTimeout(() => {
        if (subscribers.size === 0) {
          teardownRealtimeChannels();
        }
        teardownTimer = null;
      }, 1000);
    }
  };
}

/**
 * Reactive React hook that listens to contact info updates across Supabase and tabs.
 * Single channel manager prevents duplicate subscriptions and React StrictMode errors.
 */
export function useContactInfo(): StudioContactInfo {
  const [contact, setContact] = useState<StudioContactInfo>(() => sharedContactInfo);

  useEffect(() => {
    // Sync latest from Supabase if not yet done or on mount
    if (!isInitialFetchDone) {
      isInitialFetchDone = true;
      fetchContactInfo().then((latest) => {
        broadcastUpdate(latest);
      });
    }

    const unsubscribe = subscribeContactInfo((latest) => {
      setContact(latest);
    });

    return unsubscribe;
  }, []);

  return contact;
}
