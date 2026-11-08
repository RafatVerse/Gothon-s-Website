import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { GothonLogo } from './GothonLogo';
import { useContactInfo, normalizeSocialUrl } from '../lib/contact';

gsap.registerPlugin(ScrollTrigger);

export interface FooterProps {
  onNavigateHome?: () => void;
  onNavigateContact?: () => void;
  onNavigateAdmin?: () => void;
  onNavigateAbout?: () => void;
  onNavigateEngagement?: () => void;
  onNavigateWorks?: () => void;
}

// Navigation links matching the real site sections
const NAV_LINKS = [
  { label: 'Home', href: '#main-content', path: '/' },
  { label: 'About', path: '/about', action: 'about' as const },
  { label: 'Works', path: '/works', action: 'works' as const },
  { label: 'Services', href: '#services', path: '/' },
  { label: 'Process', href: '#process', path: '/' },
  { label: 'Engagements', path: '/engagement', action: 'engagement' as const },
  { label: 'Team', href: '#team', path: '/' },
  { label: 'Contact', path: '/contact', action: 'contact' as const },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onNavigateContact,
  onNavigateAdmin,
  onNavigateAbout,
  onNavigateEngagement,
  onNavigateWorks,
}) => {
  const contactInfo = useContactInfo();
  const footerSurfaceRef = useRef<HTMLElement>(null);
  const brandColRef = useRef<HTMLDivElement>(null);
  const navColRef = useRef<HTMLDivElement>(null);
  const contactColRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const footerTl = gsap.timeline({
        scrollTrigger: {
          trigger: footerSurfaceRef.current,
          start: 'top 92%',
          once: true,
        },
      });

      if (brandColRef.current) {
        footerTl.fromTo(
          brandColRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }
        );
      }

      if (navColRef.current) {
        footerTl.fromTo(
          navColRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '-=0.5'
        );
      }

      if (contactColRef.current) {
        footerTl.fromTo(
          contactColRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '-=0.5'
        );
      }

      if (bottomBarRef.current) {
        footerTl.fromTo(
          bottomBarRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: 'power2.out' },
          '-=0.3'
        );
      }
    }, footerSurfaceRef);

    return () => ctx.revert();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent,
    link: { label: string; href?: string; path?: string; action?: 'contact' | 'about' | 'engagement' | 'works' }
  ) => {
    if (link.action === 'contact' || link.label === 'Contact') {
      e.preventDefault();
      if (onNavigateContact) {
        onNavigateContact();
      } else {
        window.location.pathname = '/contact';
      }
      return;
    }

    if (link.action === 'about' || link.label === 'About') {
      e.preventDefault();
      if (window.location.pathname === '/about') {
        scrollToTop();
      } else if (onNavigateAbout) {
        onNavigateAbout();
      } else {
        window.location.pathname = '/about';
      }
      return;
    }

    if (link.action === 'engagement' || link.label === 'Engagements') {
      e.preventDefault();
      if (window.location.pathname === '/engagement') {
        scrollToTop();
      } else if (onNavigateEngagement) {
        onNavigateEngagement();
      } else {
        window.location.pathname = '/engagement';
      }
      return;
    }

    if (link.action === 'works' || link.label === 'Works') {
      e.preventDefault();
      if (window.location.pathname === '/works') {
        scrollToTop();
      } else if (onNavigateWorks) {
        onNavigateWorks();
      } else {
        window.location.pathname = '/works';
      }
      return;
    }

    if (window.location.pathname !== '/') {
      e.preventDefault();
      onNavigateHome?.();
      if (link.href && link.href.startsWith('#')) {
        const targetId = link.href.slice(1);
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
      return;
    }

    if (link.href?.startsWith('#')) {
      e.preventDefault();
      const targetId = link.href.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerSurfaceRef}
      id="footer"
      className="relative w-full bg-[#0d0e13] border-t border-white/[0.07] pt-14 sm:pt-16 md:pt-20 pb-10 sm:pb-12 px-6 sm:px-10 lg:px-16 overflow-hidden"
    >
      {/* Subtle atmospheric ambient glow along top horizon with #8A0A9D & #4C0560 */}
      <div
        aria-hidden="true"
        className="absolute -top-10 left-1/3 -translate-x-1/2 w-[600px] h-[160px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(138, 10, 157, 0.16) 0%, rgba(76, 5, 96, 0.08) 45%, transparent 70%)',
          transform: 'translate3d(0, 0, 0)',
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Main Footer Information Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 lg:gap-12 pb-14 sm:pb-16 border-b border-white/[0.06]">
          {/* Column 1: GOTHON Mark & Concise Agency Mission (5 cols on md/lg) */}
          <div ref={brandColRef} className="md:col-span-5 flex flex-col items-start">
            {/* Brand Logo Component */}
            <div className="mb-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavigateHome) onNavigateHome();
                  else scrollToTop();
                }}
                aria-label="Gothon Home"
                className="cursor-pointer text-left focus:outline-none inline-block"
              >
                <GothonLogo className="w-32 sm:w-36 md:w-40 h-auto -ml-1 opacity-95 hover:opacity-100 transition-opacity" />
              </a>
            </div>

            {/* Agency Description */}
            <p className="text-sm sm:text-base text-[#9496a4] max-w-sm font-normal leading-relaxed mb-6">
              Creative strategy, design and digital growth for ambitious businesses.
            </p>

            {/* Practice Discipline Marker */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.07] text-[11px] text-[#71717a] font-mono tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D] shadow-sm shadow-[#8A0A9D]" />
              <span>Dhaka & Global Practice</span>
            </div>
          </div>

          {/* Column 2: Navigation (3 cols on md/lg) */}
          <div ref={navColRef} className="md:col-span-3">
            <h3 className="text-xs tracking-wider font-mono text-[#71717a] font-semibold mb-4 sm:mb-5">
              Navigation
            </h3>
            <ul className="space-y-2.5 sm:space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href || (link.action === 'contact' ? '/contact' : '#')}
                    onClick={(e) => handleNavClick(e, link)}
                    className="group inline-flex items-center text-sm sm:text-[15px] text-[#a1a1aa] hover:text-white transition-colors duration-200 cursor-pointer"
                  >
                    <span className="relative">
                      {link.label}
                      <span className="absolute left-0 -bottom-0.5 w-0 h-[1px] bg-[#8A0A9D] transition-all duration-200 group-hover:w-full" />
                    </span>
                    {link.action === 'contact' && (
                      <ArrowUpRight className="w-3.5 h-3.5 ml-1 text-[#8A0A9D] opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact & Social Presence (4 cols on md/lg) */}
          <div ref={contactColRef} className="md:col-span-4 flex flex-col justify-between">
            <div>
              <h3 className="text-xs tracking-wider font-mono text-[#71717a] font-semibold mb-4 sm:mb-5">
                Contact
              </h3>
              <ul className="space-y-3 sm:space-y-3.5 text-sm text-[#a1a1aa]">
                {contactInfo.email && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#8A0A9D] flex-shrink-0 mt-0.5" />
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="hover:text-white transition-colors duration-200"
                    >
                      {contactInfo.email}
                    </a>
                  </li>
                )}
                {contactInfo.primaryPhone && contactInfo.primaryPhone.trim() && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#8A0A9D] flex-shrink-0 mt-0.5" />
                    <a
                      href={`tel:${contactInfo.primaryPhone.replace(/[^\d+]/g, '')}`}
                      className="hover:text-white transition-colors duration-200"
                    >
                      {contactInfo.primaryPhone}
                    </a>
                  </li>
                )}
                {contactInfo.secondaryPhone && contactInfo.secondaryPhone.trim() && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#8A0A9D] flex-shrink-0 mt-0.5" />
                    <a
                      href={`tel:${contactInfo.secondaryPhone.replace(/[^\d+]/g, '')}`}
                      className="hover:text-white transition-colors duration-200"
                    >
                      {contactInfo.secondaryPhone}
                    </a>
                  </li>
                )}
                {contactInfo.address && contactInfo.address.trim() && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#8A0A9D] flex-shrink-0 mt-0.5" />
                    <span className="text-[#a1a1aa]">{contactInfo.address}</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Social Channels */}
            {(() => {
              const rawSocials = [
                {
                  name: 'Instagram',
                  raw: contactInfo.socialLinks?.instagram,
                  href: normalizeSocialUrl(contactInfo.socialLinks?.instagram || '', 'instagram'),
                },
                {
                  name: 'LinkedIn',
                  raw: contactInfo.socialLinks?.linkedin,
                  href: normalizeSocialUrl(contactInfo.socialLinks?.linkedin || '', 'linkedin'),
                },
                {
                  name: 'Facebook',
                  raw: contactInfo.socialLinks?.facebook,
                  href: normalizeSocialUrl(contactInfo.socialLinks?.facebook || '', 'facebook'),
                },
              ];

              const activeSocials = rawSocials.filter((item) => Boolean(item.raw && item.raw.trim() && item.href));

              if (activeSocials.length === 0) return null;

              return (
                <div className="mt-8 pt-6 border-t border-white/[0.05]">
                  <h3 className="text-xs tracking-wider font-mono text-[#71717a] font-semibold mb-3">
                    Connect
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {activeSocials.map((soc) => (
                      <a
                        key={soc.name}
                        href={soc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.07] hover:border-[#8A0A9D]/50 text-xs text-[#a1a1aa] hover:text-white transition-all duration-200 group"
                        aria-label={`Visit Gothon on ${soc.name}`}
                      >
                        <span>{soc.name}</span>
                        <ArrowUpRight className="w-3 h-3 text-[#71717a] group-hover:text-[#8A0A9D] transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Bottom Row: Copyright, Back to Top */}
        <div
          ref={bottomBarRef}
          className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717a]"
        >
          <p className="order-2 sm:order-1 font-normal text-[#71717a]">
            © {new Date().getFullYear()} Gothon. All rights reserved.
          </p>

          <div className="order-1 sm:order-2 flex items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('gothon_experience_consent');
                window.location.reload();
              }}
              className="hover:text-white transition-colors cursor-pointer text-xs"
              title="Reset experience & caching preferences"
            >
              Preferences
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              className="hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 text-xs"
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
