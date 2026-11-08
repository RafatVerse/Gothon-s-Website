import { fetchPublicProjects } from './projects';
import { fetchTeamMembers } from './supabase';

// Direct imports for all 8 service images
import graphicDesignImg from '../assets/graphic-design.png';
import videoEditingImg from '../assets/video-editing.png';
import socialMediaManagementImg from '../assets/social-media-management.png';
import digitalMarketingImg from '../assets/digital-marketing.png';
import leadGenerationImg from '../assets/lead-generation.png';
import webDesignDevelopmentImg from '../assets/web-design-development.png';
import threeDDesignImg from '../assets/3d-design.png';
import brandingImg from '../assets/branding.png';
import gothonLogo from '../assets/Gothon.png';

const CACHE_NAME = 'gothon-asset-cache-v1';
const CONSENT_STORAGE_KEY = 'gothon_experience_consent';

export type ConsentStatus = 'accepted' | 'declined' | null;

// Core static assets to cache
export const CORE_STATIC_ASSETS: string[] = [
  graphicDesignImg,
  videoEditingImg,
  socialMediaManagementImg,
  digitalMarketingImg,
  leadGenerationImg,
  webDesignDevelopmentImg,
  threeDDesignImg,
  brandingImg,
  gothonLogo,
];

/**
 * Check if the user has recorded an experience/cookie consent preference
 */
export function getStoredConsent(): ConsentStatus {
  try {
    const val = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') {
      return val;
    }
  } catch {
    // LocalStorage might be unavailable in restricted iframes
  }
  return null;
}

/**
 * Store the user's consent preference
 */
export function setStoredConsent(status: 'accepted' | 'declined'): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, status);
    localStorage.setItem(`${CONSENT_STORAGE_KEY}_timestamp`, new Date().toISOString());
  } catch {
    // Silently handle storage errors
  }

  if (status === 'accepted') {
    // Warm up the cache in background
    triggerBackgroundWarmup();
  }
}

/**
 * Low-priority background runner to avoid stealing CPU cycles from 60 FPS animations
 */
function scheduleIdleTask(callback: () => void): void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as any).requestIdleCallback(callback, { timeout: 3000 });
  } else {
    setTimeout(callback, 800);
  }
}

/**
 * Cache a single image URL into CacheStorage and memory cache
 */
export async function cacheSingleImageUrl(url: string): Promise<void> {
  if (!url || typeof url !== 'string' || !url.trim()) return;
  const cleanUrl = url.trim();

  // 1. In-memory browser image cache warmup (instant bitmap availability)
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = cleanUrl;
  } catch {
    // Ignore memory cache errors
  }

  // 2. Persistent CacheStorage (Cache API) if available
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(CACHE_NAME);
      const match = await cache.match(cleanUrl);
      if (!match) {
        // Fetch and store response
        const res = await fetch(cleanUrl, {
          mode: cleanUrl.startsWith('http') && !cleanUrl.includes(window.location.origin) ? 'cors' : 'same-origin',
          cache: 'force-cache',
        });
        if (res.ok) {
          await cache.put(cleanUrl, res);
        }
      }
    } catch {
      // Cross-origin opaque responses or restricted environments fallback to standard HTTP cache
    }
  }
}

/**
 * Background warmup: caches static service assets, team member photos, and portfolio projects
 */
export function triggerBackgroundWarmup(): void {
  scheduleIdleTask(async () => {
    // 1. Cache core static images
    for (const assetUrl of CORE_STATIC_ASSETS) {
      await cacheSingleImageUrl(assetUrl);
    }

    // 2. Fetch and cache published works / portfolio projects (including future ones)
    try {
      const publishedProjects = await fetchPublicProjects();
      for (const project of publishedProjects) {
        if (project.thumbnail_url) {
          await cacheSingleImageUrl(project.thumbnail_url);
        }
        if (project.main_image_url && project.main_image_url !== project.thumbnail_url) {
          await cacheSingleImageUrl(project.main_image_url);
        }
        if (Array.isArray(project.gallery_images)) {
          for (const galleryImg of project.gallery_images) {
            if (galleryImg) await cacheSingleImageUrl(galleryImg);
          }
        }
      }
    } catch (err) {
      console.debug('Project assets pre-caching notice:', err);
    }

    // 3. Cache team photos
    try {
      const teamMembers = await fetchTeamMembers();
      for (const member of teamMembers) {
        if (member.photo_url) {
          await cacheSingleImageUrl(member.photo_url);
        }
      }
    } catch (err) {
      console.debug('Team assets pre-caching notice:', err);
    }
  });
}
