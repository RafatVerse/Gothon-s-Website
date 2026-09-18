import { useEffect, useState } from 'react';
import { StudioContactInfo, DEFAULT_CONTACT_INFO } from '../types/contact';
import { supabase } from './supabase';

const CONTACT_STORAGE_KEY = 'gothon_studio_contact_info_v1';
const UPDATE_EVENT_NAME = 'gothon-contact-updated';

/**
 * Synchronous read from local storage with fallback to default values.
 * Prevents UI layout shifts on initial render.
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
        email: parsed.email ?? DEFAULT_CONTACT_INFO.email,
        address: parsed.address ?? DEFAULT_CONTACT_INFO.address,
        socialLinks: {
          instagram: parsed.socialLinks?.instagram ?? DEFAULT_CONTACT_INFO.socialLinks.instagram,
          facebook: parsed.socialLinks?.facebook ?? DEFAULT_CONTACT_INFO.socialLinks.facebook,
          linkedin: parsed.socialLinks?.linkedin ?? DEFAULT_CONTACT_INFO.socialLinks.linkedin,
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
 * Asynchronously fetch contact info from the backend API, Supabase, or cache.
 */
export async function fetchContactInfo(): Promise<StudioContactInfo> {
  const localData = getStoredContactInfo();

  // 1. Try Express backend endpoint (if server is running)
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
            instagram: data.contact.socialLinks?.instagram ?? '',
            facebook: data.contact.socialLinks?.facebook ?? '',
            linkedin: data.contact.socialLinks?.linkedin ?? '',
          },
          updatedAt: data.contact.updatedAt,
        };
        localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    }
  } catch {
    // API not reachable (e.g. running statically on Vercel)
  }

  // 2. Try Supabase site_settings table as durable database storage
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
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
          instagram: parsed.socialLinks?.instagram ?? '',
          facebook: parsed.socialLinks?.facebook ?? '',
          linkedin: parsed.socialLinks?.linkedin ?? '',
        },
        updatedAt: parsed.updatedAt,
      };
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch {
    // Supabase table may not exist yet, fallback to local storage
  }

  return localData;
}

/**
 * Save contact info across local storage, backend file storage, and Supabase.
 */
export async function saveContactInfo(
  info: StudioContactInfo
): Promise<{ success: boolean; error?: string }> {
  const sanitized: StudioContactInfo = {
    primaryPhone: info.primaryPhone?.trim() ?? '',
    secondaryPhone: info.secondaryPhone?.trim() ?? '',
    email: info.email?.trim() || DEFAULT_CONTACT_INFO.email,
    address: info.address?.trim() || DEFAULT_CONTACT_INFO.address,
    socialLinks: {
      instagram: info.socialLinks?.instagram?.trim() ?? '',
      facebook: info.socialLinks?.facebook?.trim() ?? '',
      linkedin: info.socialLinks?.linkedin?.trim() ?? '',
    },
    updatedAt: new Date().toISOString(),
  };

  // 1. Immediately cache in local storage & dispatch event for instant reactive UI updates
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

  // 2. Persist to Express backend /api/contact-info
  let serverSaved = false;
  try {
    const res = await fetch('/api/contact-info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitized),
    });
    if (res.ok) {
      serverSaved = true;
    }
  } catch {
    // Server not available on static hosts like Vercel
  }

  // 3. Persist to Supabase site_settings table (if available)
  try {
    await supabase.from('site_settings').upsert({
      key: 'contact_info',
      value: sanitized,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Ignored if table not created
  }

  return { success: true };
}

/**
 * Reactive React hook that listens to contact info updates.
 */
export function useContactInfo(): StudioContactInfo {
  const [contact, setContact] = useState<StudioContactInfo>(getStoredContactInfo);

  useEffect(() => {
    // Fetch latest persisted data in the background
    fetchContactInfo().then((latest) => {
      setContact(latest);
    });

    // Listen to real-time custom events
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<StudioContactInfo>;
      if (customEvent.detail) {
        setContact(customEvent.detail);
      }
    };

    window.addEventListener(UPDATE_EVENT_NAME, handleUpdate);
    return () => window.removeEventListener(UPDATE_EVENT_NAME, handleUpdate);
  }, []);

  return contact;
}
