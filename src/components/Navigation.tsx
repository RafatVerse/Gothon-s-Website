import React, { useEffect, useState } from 'react';

interface NavigationProps {
  onContactClick?: () => void;
  onNavigateHome?: () => void;
  onNavigateContact?: () => void;
  onNavigateAbout?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  onContactClick,
  onNavigateHome,
  onNavigateContact,
  onNavigateAbout,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAboutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateAbout) {
      onNavigateAbout();
    } else {
      scrollToAbout(e);
    }
  };

  const scrollToAbout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      onNavigateHome?.();
      setTimeout(() => {
        const aboutEl = document.getElementById('about');
        if (aboutEl) aboutEl.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTeam = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      onNavigateHome?.();
      setTimeout(() => {
        const teamEl = document.getElementById('team');
        if (teamEl) teamEl.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const teamEl = document.getElementById('team');
    if (teamEl) {
      teamEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      id="main-nav"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-4 bg-[#08080a]/80 backdrop-blur-md border-b border-white/[0.06]'
          : 'py-7 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Quiet Studio Discipline Marker — Note: Gothon Logo is reserved solely for Hero as mandated */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome ? onNavigateHome() : window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#9496a4] hover:text-white font-medium transition-colors cursor-pointer"
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#7c5cfc] animate-pulse" />
          <span>Creative Practice</span>
        </button>

        {/* Minimal Navigation & Action */}
        <nav className="flex items-center space-x-6 sm:space-x-8 text-sm">
          <a
            id="nav-about-link"
            href="/about"
            onClick={handleAboutClick}
            className="text-[#9496a4] hover:text-[#f5f5f7] transition-colors duration-200 tracking-wide text-xs uppercase cursor-pointer"
          >
            About
          </a>

          <a
            id="nav-team-link"
            href="#team"
            onClick={scrollToTeam}
            className="text-[#9496a4] hover:text-[#f5f5f7] transition-colors duration-200 tracking-wide text-xs uppercase"
          >
            Team
          </a>

          {onNavigateContact && (
            <button
              id="nav-contact-page-link"
              type="button"
              onClick={onNavigateContact}
              className="text-[#9496a4] hover:text-[#f5f5f7] transition-colors duration-200 tracking-wide text-xs uppercase cursor-pointer"
            >
              Contact
            </button>
          )}

          <button
            id="nav-inquire-btn"
            type="button"
            onClick={onContactClick}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs uppercase tracking-wider text-[#f5f5f7] border border-white/10 hover:border-white/30 hover:bg-white/[0.04] transition-all duration-300 cursor-pointer"
          >
            Initiate Project
          </button>
        </nav>
      </div>
    </header>
  );
};
