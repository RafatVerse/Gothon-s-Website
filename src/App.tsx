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
import { Shield } from 'lucide-react';

// Helper to safely resolve current route from pathname, hash, or query params
function getEffectiveRoute(): 'admin' | 'contact' | 'about' | 'engagement' | 'home' {
  const pathname = (window.location.pathname || '').replace(/\/+$/, '').toLowerCase();
  const hash = (window.location.hash || '').toLowerCase();
  const search = (window.location.search || '').toLowerCase();

  // 1. Direct pathname matches (e.g. /admin, /admin/, /contact, /about, /engagement)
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

  // 2. Hash-based fallbacks (e.g. #admin, #contact, #/about, #/engagement)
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

  // 3. Query param fallbacks (e.g. ?admin, ?contact, ?about, ?engagement)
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

  return 'home';
}

export default function App() {
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<'admin' | 'contact' | 'about' | 'engagement' | 'home'>(() => {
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
    return <AdminPage onExitToSite={() => navigateTo('/')} />;
  }

  // If path is /contact, render dedicated Contact Page
  if (currentRoute === 'contact') {
    return (
      <ContactPage
        onNavigateHome={() => navigateTo('/')}
        onOpenAdmin={() => navigateTo('/admin')}
        onNavigateAbout={() => navigateTo('/about')}
      />
    );
  }

  // If path is /about, render dedicated About Page
  if (currentRoute === 'about') {
    return (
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
    );
  }

  // If path is /engagement, render dedicated Engagement Page
  if (currentRoute === 'engagement') {
    return (
      <EngagementPage
        onNavigateHome={() => navigateTo('/')}
        onNavigateContact={() => navigateTo('/contact')}
        onNavigateAbout={() => navigateTo('/about')}
        onNavigateAdmin={() => navigateTo('/admin')}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#7c5cfc]/30 selection:text-white">
      {/* Minimal, visually quiet navigation */}
      <Navigation
        onContactClick={() => navigateTo('/contact')}
        onNavigateContact={() => navigateTo('/contact')}
        onNavigateHome={() => navigateTo('/')}
        onNavigateAbout={() => navigateTo('/about')}
        onNavigateEngagement={() => navigateTo('/engagement')}
      />

      {/* Main Experience: Storytelling Hero pinned with scroll progress */}
      <main id="main-content" className="relative w-full">
        <HeroSection />

        {/* Seamless Hero -> About Transition */}
        <AboutSection onNavigateAbout={() => navigateTo('/about')} />

        {/* Editorial Kinetic Services */}
        <ServicesSection />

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
          onNavigateAdmin={() => navigateTo('/admin')}
          onNavigateAbout={() => navigateTo('/about')}
          onNavigateEngagement={() => navigateTo('/engagement')}
        />
      </main>

      {/* Minimal Project Inquiry Modal triggered by navigation action */}
      <ProjectInquiryModal
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
      />

      {/* Studio Admin Link */}
      <div className="fixed bottom-4 left-4 z-50">
        <button
          type="button"
          onClick={() => navigateTo('/admin')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0d0e14]/90 hover:bg-[#141620] border border-white/[0.1] hover:border-[#7c5cfc]/60 text-xs font-medium text-[#9b9cae] hover:text-white shadow-xl transition-all cursor-pointer backdrop-blur-md"
          title="Gothon Studio Admin"
        >
          <Shield className="w-3.5 h-3.5 text-[#7c5cfc]" />
          <span>Studio Admin</span>
        </button>
      </div>
    </div>
  );
}

