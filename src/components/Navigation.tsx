import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ArrowRight, X } from 'lucide-react';

export interface NavigationProps {
  onContactClick?: () => void;
  onNavigateHome?: () => void;
  onNavigateContact?: () => void;
  onNavigateAbout?: () => void;
  onNavigateEngagement?: () => void;
  onNavigateWorks?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  number: string;
  href: string;
  pathMatch: (path: string) => boolean;
  action: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  onContactClick,
  onNavigateHome,
  onNavigateContact,
  onNavigateAbout,
  onNavigateEngagement,
  onNavigateWorks,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTapId, setActiveTapId] = useState<string | null>(null);

  // Active path detection
  const currentPath = useMemo(() => {
    if (typeof window === 'undefined') return '/';
    return (window.location.pathname || '/').toLowerCase();
  }, [sidebarOpen]);

  // Handle scroll detection for dynamic glass bar elevation
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
      setActiveTapId(null);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [sidebarOpen]);

  // Close sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Safe navigation trigger
  const triggerNavigation = (targetPath: string, callback?: () => void) => {
    if (callback) {
      callback();
      return;
    }
    if (window.location.pathname === targetPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', targetPath);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Brand click
  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setSidebarOpen(false);
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      triggerNavigation('/', onNavigateHome);
    }
  };

  // Navigation Items
  const navItems: NavItem[] = [
    {
      id: 'about',
      label: 'About',
      number: '01',
      href: '/about',
      pathMatch: (path) => path === '/about' || path.startsWith('/about'),
      action: () => triggerNavigation('/about', onNavigateAbout),
    },
    {
      id: 'engagement',
      label: 'Engagements',
      number: '02',
      href: '/engagement',
      pathMatch: (path) =>
        path === '/engagement' ||
        path.startsWith('/engagement') ||
        path === '/engagements' ||
        path.startsWith('/engagements'),
      action: () => triggerNavigation('/engagement', onNavigateEngagement),
    },
    {
      id: 'works',
      label: 'Works',
      number: '03',
      href: '/works',
      pathMatch: (path) => path === '/works' || path.startsWith('/works'),
      action: () => triggerNavigation('/works', onNavigateWorks),
    },
    {
      id: 'services',
      label: 'Services',
      number: '04',
      href: '#services',
      pathMatch: () => false,
      action: () => {
        if (window.location.pathname !== '/') {
          triggerNavigation('/', onNavigateHome);
          setTimeout(() => {
            const el = document.getElementById('services');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
          return;
        }
        const el = document.getElementById('services');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'team',
      label: 'Team',
      number: '05',
      href: '#team',
      pathMatch: () => false,
      action: () => {
        if (window.location.pathname !== '/') {
          triggerNavigation('/', onNavigateHome);
          setTimeout(() => {
            const el = document.getElementById('team');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
          return;
        }
        const el = document.getElementById('team');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'contact',
      label: 'Contact',
      number: '06',
      href: '/contact',
      pathMatch: (path) => path === '/contact' || path.startsWith('/contact'),
      action: () => triggerNavigation('/contact', onNavigateContact),
    },
  ];

  // Sidebar item click with immediate response and minimal transition
  const handleSidebarItemClick = (e: React.MouseEvent, item: NavItem) => {
    e.preventDefault();
    setActiveTapId(item.id);
    setSidebarOpen(false);
    item.action();
  };

  // CTA Action click handler
  const handleActionClick = () => {
    setSidebarOpen(false);
    if (onContactClick) {
      onContactClick();
    } else if (onNavigateContact) {
      onNavigateContact();
    } else {
      triggerNavigation('/contact');
    }
  };

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          TOP NAVBAR (DESKTOP + MOBILE)
          Lightweight, solid background on scroll, no heavy blur filters
          ───────────────────────────────────────────────────────────── */}
      <header
        id="main-nav"
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled || sidebarOpen
            ? 'py-3 sm:py-4 bg-[#09090b]/95 border-b border-white/10'
            : 'py-4 sm:py-6 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={handleBrandClick}
            aria-label="Gothon Home"
            className="flex items-center gap-2.5 cursor-pointer group focus:outline-none select-none active:opacity-80 transition-opacity"
          >
            <span className="relative flex h-2 w-2 flex-shrink-0" aria-hidden="true">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8A0A9D] shadow-sm shadow-[#8A0A9D]" />
            </span>

            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white group-hover:text-[#f5d0fe] transition-colors">
              Gothon
            </span>

            <span className="hidden sm:inline-block text-[11px] font-body text-[#71717a] tracking-wider">
              / Studio
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary desktop navigation"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10"
          >
            {navItems.map((item) => {
              const isActive = item.pathMatch(currentPath);
              return (
                <a
                  key={item.id}
                  id={`desktop-nav-${item.id}`}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    item.action();
                  }}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-body tracking-wider transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-[#a1a1aa] hover:text-white font-medium hover:bg-white/[0.06]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="inline-block w-1 h-1 rounded-full bg-[#8A0A9D] ml-1.5 -translate-y-0.5" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA Action Button */}
          <div className="hidden md:flex items-center gap-3">
            <button
              id="desktop-nav-inquire-btn"
              type="button"
              onClick={handleActionClick}
              className="inline-flex items-center gap-2 px-4.5 py-2 rounded-full text-xs font-body font-semibold tracking-wider text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#8A0A9D]/60 transition-colors duration-150 shadow-sm cursor-pointer active:scale-95 focus:outline-none"
            >
              <span>Initiate project</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#e879f9]" />
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center">
            <button
              id="mobile-nav-toggle-btn"
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              className="p-2 -mr-2 text-white hover:text-[#c4b5fd] focus:outline-none cursor-pointer active:opacity-70 transition-opacity"
            >
              <div className="w-6 flex flex-col items-end gap-1.5" aria-hidden="true">
                <span className="w-6 h-[1.5px] bg-white rounded-full transition-transform" />
                <span className="w-4 h-[1.5px] bg-white rounded-full transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          CLEAN MOBILE SIDEBAR (SLIDE-OVER FROM RIGHT)
          Standard modern website sidebar pattern:
          - Pure GPU translateX (zero lag on low-end devices)
          - No heavy backdrop-filter/blur (avoids GPU fillrate bottleneck)
          - Editorial typography & clear layout
          ───────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <div
            key="mobile-sidebar-root"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Sidebar"
            className="fixed inset-0 z-50 md:hidden flex justify-end"
          >
            {/* Dark dim overlay (solid opacity, zero lag) */}
            <motion.div
              key="sidebar-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/75 cursor-pointer"
              aria-hidden="true"
            />

            {/* Sidebar Container: pure hardware-accelerated translateX */}
            <motion.div
              key="sidebar-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{
                type: 'spring',
                stiffness: 350,
                damping: 35,
                mass: 0.8,
              }}
              style={{
                transform: 'translateZ(0)',
                willChange: 'transform',
              }}
              className="relative w-[85%] max-w-[340px] h-full bg-[#0d0d11] border-l border-white/10 flex flex-col justify-between p-6 z-10 shadow-2xl overflow-y-auto"
            >
              {/* Top Bar: Brand & Close Button */}
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#8A0A9D] shadow-sm shadow-[#8A0A9D]" />
                    <span className="font-display text-sm font-bold tracking-wider text-white">
                      Gothon
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation sidebar"
                    className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 text-[#a1a1aa] hover:text-white transition-colors cursor-pointer active:scale-95"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Navigation Links - Classic Website Sidebar Navigation */}
                <nav aria-label="Mobile navigation links" className="mt-8 flex flex-col">
                  {navItems.map((item) => {
                    const isActive = item.pathMatch(currentPath);
                    const isTapped = activeTapId === item.id;

                    return (
                      <a
                        key={item.id}
                        id={`sidebar-link-${item.id}`}
                        href={item.href}
                        onClick={(e) => handleSidebarItemClick(e, item)}
                        className={`group flex items-center justify-between py-4 border-b border-white/[0.06] transition-colors cursor-pointer select-none active:opacity-70 ${
                          isTapped
                            ? 'text-[#f5d0fe]'
                            : isActive
                            ? 'text-white font-semibold'
                            : 'text-[#d4d4d8] hover:text-white'
                        }`}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="text-xs font-mono text-[#71717a] tabular-nums">
                            {item.number}
                          </span>
                          <span className="font-display text-xl font-bold tracking-tight">
                            {item.label}
                          </span>
                        </div>

                        {isActive ? (
                          <span className="text-[10px] font-body tracking-wider px-2 py-0.5 rounded bg-[#8A0A9D]/25 text-[#f5d0fe] border border-[#8A0A9D]/40">
                            Current
                          </span>
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#52525b] group-hover:text-white group-hover:translate-x-1 transition-all" />
                        )}
                      </a>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Section: Primary Action & Info */}
              <div className="pt-8 flex flex-col gap-5 border-t border-white/10">
                <button
                  id="sidebar-cta-btn"
                  type="button"
                  onClick={handleActionClick}
                  className="w-full py-3.5 px-5 rounded-full font-body font-semibold text-xs tracking-wider text-white bg-[#8A0A9D] hover:bg-[#770887] active:bg-[#4C0560] transition-colors shadow-lg shadow-[#8A0A9D]/30 flex items-center justify-center gap-2 cursor-pointer select-none"
                >
                  <span>Initiate project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-between text-[11px] font-body text-[#71717a]">
                  <span>Dhaka, Bangladesh</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Available</span>
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
