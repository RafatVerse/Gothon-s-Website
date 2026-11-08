import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { ServicesSection } from './sections/ServicesSection';
import { ProcessSection } from './sections/ProcessSection';
import { WhyGothonSection } from './sections/WhyGothonSection';
import { TeamSection } from './sections/TeamSection';
import { FinalCTASection } from './sections/FinalCTASection';
import { Footer } from './components/Footer';
import { ProjectInquiryModal } from './components/ProjectInquiryModal';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { EngagementPage } from './pages/EngagementPage';
import { WorksPage } from './pages/WorksPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { WorksSection } from './sections/WorksSection';
import { RouteMetadata, type AppRoute } from './components/RouteMetadata';
import { CookieConsentBanner } from './components/CookieConsentBanner';

// Helper to safely resolve current route from pathname, hash, or query params
function getEffectiveRoute(): AppRoute {
  const rawPath = window.location.pathname || '';
  const pathname = rawPath.replace(/\/+$/, '').toLowerCase();
  const hash = (window.location.hash || '').toLowerCase();
  const search = (window.location.search || '').toLowerCase();

  // 1. Direct pathname matches (e.g. /admin, /contact, /about, /engagement, /works)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return 'admin';
  }
  if (pathname === '/contact' || pathname.startsWith('/contact/')) {
    return 'contact';
  }
  if (pathname === '/about' || pathname.startsWith('/about/')) {
    return 'about';
  }
  if (
    pathname === '/engagement' ||
    pathname.startsWith('/engagement/') ||
    pathname === '/engagements' ||
    pathname.startsWith('/engagements/')
  ) {
    return 'engagement';
  }
  if (pathname === '/works' || pathname.startsWith('/works/')) {
    return 'works';
  }

  // 2. Root pathname matches ('', '/', '/index.html')
  if (pathname === '' || pathname === '/' || pathname === '/index.html') {
    // Hash-based fallbacks (e.g. #admin, #contact, #/about, #/engagement)
    if (
      hash === '#admin' ||
      hash === '#/admin' ||
      hash.startsWith('#admin') ||
      hash.startsWith('#/admin')
    ) {
      return 'admin';
    }
    if (
      hash === '#contact' ||
      hash === '#/contact' ||
      hash.startsWith('#contact') ||
      hash.startsWith('#/contact')
    ) {
      return 'contact';
    }
    if (
      hash === '#/about' ||
      hash === '#about-page' ||
      hash.startsWith('#/about')
    ) {
      return 'about';
    }
    if (
      hash === '#/engagement' ||
      hash === '#/engagements' ||
      hash === '#engagement-page' ||
      hash.startsWith('#/engagement')
    ) {
      return 'engagement';
    }
    if (
      hash === '#works' ||
      hash === '#/works' ||
      hash === '#works-page' ||
      hash.startsWith('#/works') ||
      hash.startsWith('#works')
    ) {
      return 'works';
    }

    // Query param fallbacks (e.g. ?admin, ?contact, ?about, ?engagement, ?works)
    if (search.includes('admin') || search.includes('page=admin')) {
      return 'admin';
    }
    if (search.includes('contact') || search.includes('page=contact')) {
      return 'contact';
    }
    if (search.includes('about') || search.includes('page=about')) {
      return 'about';
    }
    if (search.includes('engagement') || search.includes('page=engagement')) {
      return 'engagement';
    }
    if (search.includes('works') || search.includes('page=works')) {
      return 'works';
    }

    return 'home';
  }

  // 3. Unknown non-root pathnames return 404
  return 'not-found';
}

export default function App() {
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() => {
    return getEffectiveRoute();
  });

  // Sync with browser navigation & URL changes (both history popstate & hashchange)
  useEffect(() => {
    const handleUrlChange = () => {
      setCurrentRoute(getEffectiveRoute());
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Global secret shortcut for admin: Ctrl+Shift+A or Cmd+Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        navigateTo('/admin');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentRoute(getEffectiveRoute());
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // If path is /admin, render dedicated Admin Panel
  if (currentRoute === 'admin') {
    return (
      <>
        <RouteMetadata route="admin" />
        <AdminPage onExitToSite={() => navigateTo('/')} />
      </>
    );
  }

  // If path is /contact, render dedicated Contact Page
  if (currentRoute === 'contact') {
    return (
      <>
        <RouteMetadata route="contact" />
        <ContactPage
          onNavigateHome={() => navigateTo('/')}
          onOpenAdmin={() => navigateTo('/admin')}
          onNavigateAbout={() => navigateTo('/about')}
        />
        <CookieConsentBanner />
      </>
    );
  }

  // If path is /about, render dedicated About Page
  if (currentRoute === 'about') {
    return (
      <>
        <RouteMetadata route="about" />
        <AboutPage
          onNavigateHome={() => navigateTo('/')}
          onNavigateContact={() => navigateTo('/contact')}
          onNavigateAdmin={() => navigateTo('/admin')}
          onExploreServices={() => {
            navigateTo('/');
            setTimeout(() => {
              const el = document.getElementById('services');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 150);
          }}
        />
        <CookieConsentBanner />
      </>
    );
  }

  // If path is /engagement, render dedicated Engagement Page
  if (currentRoute === 'engagement') {
    return (
      <>
        <RouteMetadata route="engagement" />
        <EngagementPage
          onNavigateHome={() => navigateTo('/')}
          onNavigateContact={() => navigateTo('/contact')}
          onNavigateAbout={() => navigateTo('/about')}
          onNavigateAdmin={() => navigateTo('/admin')}
        />
        <CookieConsentBanner />
      </>
    );
  }

  // If path is /works, render dedicated Works Page
  if (currentRoute === 'works') {
    return (
      <>
        <RouteMetadata route="works" />
        <WorksPage
          onNavigateHome={() => navigateTo('/')}
          onNavigateContact={() => navigateTo('/contact')}
          onNavigateAbout={() => navigateTo('/about')}
          onNavigateEngagement={() => navigateTo('/engagement')}
        />
        <CookieConsentBanner />
      </>
    );
  }

  // If path is unknown, render dedicated 404 Page
  if (currentRoute === 'not-found') {
    return (
      <>
        <RouteMetadata route="not-found" />
        <NotFoundPage
          onNavigateHome={() => navigateTo('/')}
          onNavigateContact={() => navigateTo('/contact')}
          onNavigateAbout={() => navigateTo('/about')}
        />
        <CookieConsentBanner />
      </>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#8A0A9D]/30 selection:text-white">
      {/* Route Metadata Manager */}
      <RouteMetadata route="home" />

      {/* Minimal, visually quiet navigation */}
      <Navigation
        onContactClick={() => navigateTo('/contact')}
        onNavigateContact={() => navigateTo('/contact')}
        onNavigateHome={() => navigateTo('/')}
        onNavigateAbout={() => navigateTo('/about')}
        onNavigateEngagement={() => navigateTo('/engagement')}
        onNavigateWorks={() => navigateTo('/works')}
      />

      {/* Main Experience: Storytelling Hero pinned with scroll progress */}
      <main id="main-content" className="relative w-full">
        <HeroSection
          onContactClick={() => navigateTo('/contact')}
          onExploreServices={() => {
            const el = document.getElementById('services');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Seamless Hero -> About Transition */}
        <AboutSection onNavigateAbout={() => navigateTo('/about')} />

        {/* Editorial Kinetic Services */}
        <ServicesSection />

        {/* Selected Works (Conditionally rendered when eligible projects exist) */}
        <WorksSection onExploreAll={() => navigateTo('/works')} />

        {/* Sequential Scroll-Driven Process */}
        <ProcessSection />

        {/* Editorial Reason Wall: Why Gothon */}
        <WhyGothonSection />

        {/* The People Behind Gothon: Client Team Showcase */}
        <TeamSection />

        {/* Final CTA (Homepage Exclusive) */}
        <FinalCTASection onContactClick={() => navigateTo('/contact')} />

        {/* Dedicated Universal Footer */}
        <Footer
          onNavigateHome={() => navigateTo('/')}
          onNavigateContact={() => navigateTo('/contact')}
          onNavigateAbout={() => navigateTo('/about')}
          onNavigateEngagement={() => navigateTo('/engagement')}
          onNavigateWorks={() => navigateTo('/works')}
        />
      </main>

      {/* Minimal Project Inquiry Modal triggered by navigation action */}
      <ProjectInquiryModal
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
      />

      {/* Experience & Performance Preferences Cookie Banner */}
      <CookieConsentBanner />
    </div>
  );
}

