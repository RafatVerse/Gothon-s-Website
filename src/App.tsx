import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { ServicesSection } from './sections/ServicesSection';
import { ProcessSection } from './sections/ProcessSection';
import { WhyGothonSection } from './sections/WhyGothonSection';
import { TeamSection } from './sections/TeamSection';
import { EngagementsSection } from './sections/EngagementsSection';
import { ProjectInquiryModal } from './components/ProjectInquiryModal';
import { AdminPage } from './pages/AdminPage';
import { Shield } from 'lucide-react';

export default function App() {
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname;
  });

  // Sync with browser navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // If path is /admin, render dedicated Admin Panel
  if (currentPath === '/admin') {
    return <AdminPage onExitToSite={() => navigateTo('/')} />;
  }

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#7c5cfc]/30 selection:text-white">
      {/* Minimal, visually quiet navigation without logo */}
      <Navigation onContactClick={() => setIsInquiryOpen(true)} />

      {/* Main Experience: Storytelling Hero pinned with scroll progress */}
      <main id="main-content" className="relative w-full">
        <HeroSection />

        {/* Seamless Hero -> About Transition */}
        <AboutSection />

        {/* Editorial Kinetic Services */}
        <ServicesSection />

        {/* Sequential Scroll-Driven Process */}
        <ProcessSection />

        {/* Editorial Reason Wall: Why Gothon */}
        <WhyGothonSection />

        {/* The People Behind Gothon: Client Team Showcase */}
        <TeamSection />

        {/* Engagement Models Teaser */}
        <EngagementsSection onExploreEngagement={() => setIsInquiryOpen(true)} />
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

