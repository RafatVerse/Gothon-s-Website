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

/**
 * Asynchronously fetch contact info directly from Supabase.
 * Prioritizes Supabase so that ANY device, computer, or visitor gets the exact
 * live saved data rather than local defaults.
 */
export async function fetchContactInfo(): Promise<StudioContactInfo> {
  const localData = getStoredContactInfo();

  // 1. Direct Supabase Query: admin_auth_config table (Row id: 'contact_info')
  // This table is confirmed to exist and has full read/write permissions in the database
  try {
    const { data: authData, error: authErr } = await supabase
      .from('admin_auth_config')
      .select('totp_secret, updated_at')
      .eq('id', 'contact_info')
      .maybeSingle();

    if (!authErr && authData?.totp_secret) {
      try {
        const parsed = JSON.parse(authData.totp_secret);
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
          updatedAt: authData.updated_at || parsed.updatedAt,
        };
        // Update local device cache
        try {
          localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return merged;
      } catch (jsonErr) {
        console.warn('Error parsing Supabase contact JSON:', jsonErr);
      }
    }
  } catch (sbErr) {
    console.warn('Supabase fetch attempt on admin_auth_config:', sbErr);
  }

  // 2. Query Supabase site_settings table (if migration has been run)
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value, updated_at')
      .eq('key', 'contact_info')
      .maybeSingle();

    if (!error && data?.value) {
      const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : data.value;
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
        updatedAt: data.updated_at || parsed.updatedAt,
      };
      try {
        localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch {
    // Optional table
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
): Promise<{ success: boolean; error?: string }> {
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

  let supabaseSuccess = false;
  let lastErrorMessage = '';

  // 1. Direct Persist to Supabase admin_auth_config table (row id: 'contact_info')
  try {
    const { error: authErr } = await supabase.from('admin_auth_config').upsert({
      id: 'contact_info',
      totp_secret: JSON.stringify(sanitized),
      updated_at: sanitized.updatedAt,
    });

    if (!authErr) {
      supabaseSuccess = true;
    } else {
      console.warn('Supabase admin_auth_config upsert note:', authErr.message);
      lastErrorMessage = authErr.message;
    }
  } catch (err: any) {
    console.warn('Supabase admin_auth_config exception:', err);
    lastErrorMessage = err?.message || 'Database connection error';
  }

  // 2. Also save to site_settings table if it exists in Supabase
  try {
    const { error: siteErr } = await supabase.from('site_settings').upsert({
      key: 'contact_info',
      value: sanitized,
      updated_at: sanitized.updatedAt,
    });
    if (!siteErr) {
      supabaseSuccess = true;
    }
  } catch {
    // Optional table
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

  // 4. Update local storage & dispatch local event for immediate reactivity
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

  if (!supabaseSuccess && lastErrorMessage) {
    return {
      success: true, // Saved locally, with notice
      error: `Saved to local session. Supabase note: ${lastErrorMessage}`,
    };
  }

  return { success: true };
}

/**
 * Reactive React hook that listens to contact info updates across Supabase and tabs.
 */
export function useContactInfo(): StudioContactInfo {
  const [contact, setContact] = useState<StudioContactInfo>(getStoredContactInfo);

  useEffect(() => {
    let isMounted = true;

    // Fetch latest persisted data directly from Supabase
    fetchContactInfo().then((latest) => {
      if (isMounted) {
        setContact(latest);
      }
    });

    // Listen to real-time custom events (from admin save on same browser)
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<StudioContactInfo>;
      if (customEvent.detail && isMounted) {
        setContact(customEvent.detail);
      }
    };

    window.addEventListener(UPDATE_EVENT_NAME, handleUpdate);

    // Subscribe to Supabase real-time changes on admin_auth_config table
    // so changes made on one device immediately sync to all other devices!
    const channel = supabase
      .channel('contact_info_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'admin_auth_config',
          filter: 'id=eq.contact_info',
        },
        (payload: any) => {
          if (payload?.new?.totp_secret && isMounted) {
            try {
              const updated = JSON.parse(payload.new.totp_secret);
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
              setContact(sanitized);
              try {
                localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(sanitized));
              } catch {}
            } catch (err) {
              console.warn('Realtime contact parse error:', err);
            }
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      window.removeEventListener(UPDATE_EVENT_NAME, handleUpdate);
      supabase.removeChannel(channel);
    };
  }, []);

  return contact;
}
