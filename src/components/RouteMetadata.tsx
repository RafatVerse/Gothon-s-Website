import { useEffect } from 'react';

export type AppRoute = 'home' | 'about' | 'engagement' | 'works' | 'contact' | 'admin' | 'not-found';

interface RouteMetadataConfig {
  title: string;
  description?: string;
  canonicalPath?: string;
  robots?: string;
  ogType?: 'website' | 'article';
}

const ROUTE_CONFIGS: Record<AppRoute, RouteMetadataConfig> = {
  home: {
    title: 'Gothon — Creative Strategy, Brand Identity & Digital Growth',
    description: 'Gothon is an independent creative studio delivering high-conviction brand identities, digital interfaces, and scalable growth strategies for visionary companies.',
    canonicalPath: '/',
    robots: 'index, follow',
    ogType: 'website',
  },
  about: {
    title: 'About Studio — Gothon Creative Agency',
    description: 'Learn about Gothon’s studio discipline, multidisciplinary team, and uncompromising craft in brand design and digital engineering.',
    canonicalPath: '/about',
    robots: 'index, follow',
    ogType: 'website',
  },
  engagement: {
    title: 'Engagements & Partnership Models — Gothon',
    description: 'Explore our partnership structures: Dedicated Retainers, High-Impact Sprints, and Strategic Growth Advisory for ambitious businesses.',
    canonicalPath: '/engagement',
    robots: 'index, follow',
    ogType: 'website',
  },
  works: {
    title: 'Selected Works & Case Studies — Gothon Creative Agency',
    description: 'Explore selected works, brand architectures, WebGL platforms, and digital products engineered by Gothon.',
    canonicalPath: '/works',
    robots: 'index, follow',
    ogType: 'website',
  },
  contact: {
    title: 'Contact & Project Inquiries — Gothon',
    description: 'Initiate a dialogue with Gothon. We take on a limited number of studio commissions each quarter to maintain singular focus and quality.',
    canonicalPath: '/contact',
    robots: 'index, follow',
    ogType: 'website',
  },
  admin: {
    title: 'Studio Portal — Restricted Access',
    robots: 'noindex, nofollow',
  },
  'not-found': {
    title: 'Page Not Found (404) — Gothon',
    description: 'The requested route does not exist or has been relocated.',
    robots: 'noindex, follow',
  },
};

/**
 * Resolves canonical base site URL from VITE_SITE_URL environment variable.
 * If VITE_SITE_URL is not set, falls back to window.location.origin.
 */
function getCanonicalBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (envUrl && envUrl.length > 0) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

function updateMetaByName(name: string, content?: string): void {
  const selector = `meta[name="${name}"]`;
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!content) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function updateMetaByProperty(property: string, content?: string): void {
  const selector = `meta[property="${property}"]`;
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!content) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function updateCanonical(url?: string): void {
  let element = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!url) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

interface RouteMetadataProps {
  route: AppRoute;
}

export function RouteMetadata({ route }: RouteMetadataProps) {
  useEffect(() => {
    const config = ROUTE_CONFIGS[route] || ROUTE_CONFIGS.home;
    const baseUrl = getCanonicalBaseUrl();

    // 1. Title
    document.title = config.title;

    // 2. Meta description
    updateMetaByName('description', config.description);

    // 3. Robots directive (crucial: sets noindex, nofollow for admin and noindex, follow for 404)
    updateMetaByName('robots', config.robots || 'index, follow');

    // 4. Canonical URL (only for indexable routes with canonicalPath)
    if (config.canonicalPath && baseUrl) {
      const canonicalUrl = `${baseUrl}${config.canonicalPath === '/' ? '/' : config.canonicalPath}`;
      updateCanonical(canonicalUrl);

      // OpenGraph URL
      updateMetaByProperty('og:url', canonicalUrl);
    } else {
      updateCanonical(undefined);
      updateMetaByProperty('og:url', undefined);
    }

    // 5. OpenGraph
    updateMetaByProperty('og:title', config.title);
    updateMetaByProperty('og:description', config.description);
    updateMetaByProperty('og:type', config.ogType || 'website');
    updateMetaByProperty('og:site_name', 'Gothon');

    // 6. Twitter Card
    updateMetaByName('twitter:card', 'summary_large_image');
    updateMetaByName('twitter:title', config.title);
    updateMetaByName('twitter:description', config.description);

    // Cleanup when unmounting or switching routes
    return () => {
      // Tags will be overwritten by next route effect
    };
  }, [route]);

  return null;
}
