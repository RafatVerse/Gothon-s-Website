import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ServiceVisual } from '../components/services/ServiceVisuals';
import { GlowingBlobs } from '../components/GlowingBlobs';

gsap.registerPlugin(ScrollTrigger);

// Exactly the 8 approved services in specified order
const SERVICES = [
  {
    id: 'graphic-design',
    title: 'Graphic design',
    line1: 'Graphic',
    line2: 'design',
  },
  {
    id: 'video-editing',
    title: 'Video editing',
    line1: 'Video',
    line2: 'editing',
  },
  {
    id: 'social-media-management',
    title: 'Social media management',
    line1: 'Social media',
    line2: 'management',
  },
  {
    id: 'digital-marketing',
    title: 'Digital marketing',
    line1: 'Digital',
    line2: 'marketing',
  },
  {
    id: 'lead-generation',
    title: 'Lead generation',
    line1: 'Lead',
    line2: 'generation',
  },
  {
    id: 'web-design-development',
    title: 'Web design & development',
    line1: 'Web design &',
    line2: 'development',
  },
  {
    id: '3d-design',
    title: '3D design',
    line1: '3D',
    line2: 'design',
  },
  {
    id: 'branding',
    title: 'Branding',
    line1: 'Branding',
    line2: '',
  },
];

export const ServicesSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bgDepthRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const visualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const accentLineRefs = useRef<(HTMLElement | null)[]>([]);
  
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const currentActiveRef = useRef<number>(0);
  const metricsRef = useRef<{
    slideWidth: number;
    gap: number;
    pitch: number;
    initialOffset: number;
    totalDistance: number;
    isMobile: boolean;
  }>({
    slideWidth: 340,
    gap: 32,
    pitch: 372,
    initialOffset: 0,
    totalDistance: 2600,
    isMobile: false,
  });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Calculate dynamic responsive layout metrics
    const calculateMetrics = () => {
      const w = window.innerWidth;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1024;

      let slideWidth = Math.min(w * 0.78, 340);
      let gap = 32;

      if (isTablet) {
        slideWidth = Math.min(w * 0.55, 480);
        gap = 56;
      } else if (!isMobile) {
        slideWidth = Math.min(w * 0.44, 620);
        gap = 88;
      }

      const pitch = slideWidth + gap;
      // Start with slide 0 centered at viewport center:
      const initialOffset = (w - slideWidth) / 2;
      const totalDistance = (SERVICES.length - 1) * pitch;

      metricsRef.current = { slideWidth, gap, pitch, initialOffset, totalDistance, isMobile };
      return metricsRef.current;
    };

    // Fast, GPU-accelerated per-frame state update with cached refs and zero layout queries
    const updateSlideStates = (progress: number) => {
      const currentIdx = progress * (SERVICES.length - 1);

      slideRefs.current.forEach((slideEl, i) => {
        if (!slideEl) return;
        const dist = Math.abs(currentIdx - i);

        // Continuous non-linear opacity falloff
        let opacity: number;
        if (dist <= 1) {
          opacity = 1.0 - dist * 0.58;
        } else {
          opacity = Math.max(0.14, 0.42 - (dist - 1) * 0.22);
        }

        // Continuous subtle scale reduction for surrounding items
        const scale = Math.max(0.85, 1.02 - Math.min(dist, 2) * 0.09);

        // Intensity value for typography & purple accent
        const intensity = Math.max(0, 1 - Math.min(dist, 1.1) / 1.1);

        slideEl.style.opacity = opacity.toFixed(3);
        slideEl.style.transform = `scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;

        // Layer 2: Subtle internal parallax for the abstract visual with hardware composite
        const visualEl = visualRefs.current[i];
        if (visualEl) {
          const parallaxShift = (currentIdx - i) * 28;
          visualEl.style.transform = `translate3d(${parallaxShift.toFixed(1)}px, 0, 0)`;
        }

        // Update active class for text contrast & accent
        const isActive = dist < 0.45;
        if (isActive) {
          if (!slideEl.classList.contains('is-focused-service')) {
            slideEl.classList.add('is-focused-service');
          }
        } else {
          if (slideEl.classList.contains('is-focused-service')) {
            slideEl.classList.remove('is-focused-service');
          }
        }

        // Restrained purple accent line underneath using pre-cached direct ref
        const accentLine = accentLineRefs.current[i];
        if (accentLine) {
          accentLine.style.opacity = (intensity * 0.9).toFixed(2);
          accentLine.style.transform = `scale3d(${(0.4 + intensity * 0.6).toFixed(2)}, 1, 1)`;
        }
      });
    };

    if (prefersReducedMotion) {
      calculateMetrics();
      if (trackRef.current) {
        trackRef.current.style.transform = 'none';
      }
      slideRefs.current.forEach((slideEl) => {
        if (slideEl) {
          slideEl.style.opacity = '1';
          slideEl.style.transform = 'none';
        }
      });
      return;
    }

    const ctx = gsap.context(() => {
      const initialMetrics = calculateMetrics();

      // Set initial position of slide 0 at viewport center
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${initialMetrics.initialOffset}px, 0, 0)`;
      }
      updateSlideStates(0);

      // Pin the section and drive horizontal movement via vertical scroll
      gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          start: 'top top',
          end: () => `+=${Math.max(window.innerHeight * 2.8, 2200)}`,
          scrub: 0.6,
          anticipatePin: 1,
          snap: {
            snapTo: 1 / (SERVICES.length - 1),
            duration: { min: 0.18, max: 0.38 },
            delay: 0.05,
            ease: 'power1.out',
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const m = metricsRef.current;
            const currentX = m.initialOffset - self.progress * m.totalDistance;

            // Main Track movement (Layer 1) with GPU translate3d
            if (trackRef.current) {
              trackRef.current.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
            }

            // Layer 3: Ultra-subtle background horizon movement
            if (bgDepthRef.current) {
              bgDepthRef.current.style.transform = `translate3d(${(-self.progress * m.totalDistance * 0.16).toFixed(1)}px, 0, 0)`;
            }

            // Continuous slide focus states
            updateSlideStates(self.progress);

            // Sync discrete active index
            const rounded = Math.round(self.progress * (SERVICES.length - 1));
            if (rounded !== currentActiveRef.current) {
              currentActiveRef.current = rounded;
              setActiveIndex(rounded);
            }
          },
        },
      });
    }, sectionRef);

    // Refresh ScrollTrigger on window resize
    const handleResize = () => {
      calculateMetrics();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative w-full h-screen h-[100dvh] min-h-[560px] bg-[#08080a] text-[#f5f5f7] overflow-hidden flex flex-col justify-between border-t border-white/[0.04] select-none"
      aria-label="Gothon Services Carousel"
    >
      {/* Dynamic Glowing Ambient Blobs */}
      <GlowingBlobs variant="services" />

      {/* Layer 3: Architectural Background Depth Layer (Translates at 0.22x speed) */}
      <div
        ref={bgDepthRef}
        className="absolute inset-0 w-[240vw] h-full pointer-events-none -z-10 opacity-25 flex items-center will-change-transform"
        aria-hidden="true"
      >
        <svg viewBox="0 0 2400 800" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Architectural horizontal horizon datum lines */}
          <line x1="0" y1="400" x2="2400" y2="400" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          <line x1="0" y1="400" x2="2400" y2="400" stroke="url(#bgGridGlow)" strokeWidth="1" strokeDasharray="16 32" />
          <line x1="0" y1="360" x2="2400" y2="360" stroke="rgba(255,255,255,0.015)" strokeWidth="1" />
          <line x1="0" y1="440" x2="2400" y2="440" stroke="rgba(255,255,255,0.015)" strokeWidth="1" />
          
          {/* Architectural registration intervals & vertical coordinate datum */}
          {[300, 600, 900, 1200, 1500, 1800, 2100].map((x) => (
            <g key={x} stroke="rgba(255,255,255,0.05)" strokeWidth="1">
              <line x1={x} y1="385" x2={x} y2="415" />
              <line x1={x - 15} y1="400" x2={x + 15} y2="400" stroke="rgba(138,10,157,0.22)" />
            </g>
          ))}
          <defs>
            <linearGradient id="bgGridGlow" x1="0" y1="400" x2="2400" y2="400" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.0" />
              <stop offset="50%" stopColor="#8A0A9D" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#4C0560" stopOpacity="0.0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Dynamic Glowing Ambient Blobs with #8A0A9D & #4C0560 */}
      <GlowingBlobs variant="services" />

      {/* Layer A: Section Intro Header (Large, Confident, Editorial like About section, safely below fixed nav) */}
      <header className="relative z-20 w-full max-w-7xl mx-auto pt-20 sm:pt-24 md:pt-24 lg:pt-28 pb-3 sm:pb-4 md:pb-5 px-6 sm:px-10 lg:px-16 text-left pointer-events-none flex-shrink-0">
        {/* Category Marker matching About & Studio design discipline */}
        <div className="flex items-center justify-start space-x-3 text-[11px] sm:text-xs tracking-wider text-[#8A0A9D] font-medium mb-2.5 sm:mb-3">
          <span className="w-5 h-[1px] bg-[#8A0A9D]/60" />
          <span>Our capabilities</span>
        </div>

        {/* Large Editorial Heading matching About section scale */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] text-[#9496a4]">
          <span className="text-[#f5f5f7]">Everything your brand</span>{' '}
          <span className="block sm:inline text-[#8A0A9D]">needs to grow.</span>
        </h2>
      </header>

      {/* Layer B: Horizontal Service Carousel Stage */}
      <div className="relative w-full flex-1 min-h-0 flex items-center overflow-hidden z-10 py-1 sm:py-2">
        <div
          ref={trackRef}
          className="flex items-center will-change-transform"
          style={{ gap: 'var(--carousel-gap, 88px)' }}
        >
          {SERVICES.map((service, index) => {
            const isInitiallyActive = index === 0;

            return (
              <article
                key={service.id}
                ref={(el) => (slideRefs.current[index] = el)}
                className={`flex-shrink-0 flex flex-col items-center justify-center text-center will-change-transform ${
                  isInitiallyActive ? 'is-focused-service' : ''
                }`}
                style={{
                  width: 'clamp(300px, 44vw, 620px)',
                  marginRight: index === SERVICES.length - 1 ? '0' : undefined,
                }}
              >
                {/* Abstract Visual (Layer 2: Subtle internal parallax shift) */}
                <div
                  ref={(el) => (visualRefs.current[index] = el)}
                  className="mb-2 sm:mb-3 lg:mb-4 will-change-transform"
                >
                  <ServiceVisual
                    index={index}
                    serviceId={service.id}
                    serviceTitle={service.title}
                    isActive={activeIndex === index}
                    intensity={activeIndex === index ? 1 : Math.max(0.18, 1 - Math.abs(activeIndex - index) * 0.45)}
                  />
                </div>

                {/* Service Typography (Spatial composition, no cards, no borders) */}
                <div className="relative z-10 px-4">
                  <h3 className="service-title text-xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight leading-[1.04] text-[#71717a] transition-colors duration-300">
                    <span className="block">{service.line1}</span>
                    {service.line2 && <span className="block mt-0.5">{service.line2}</span>}
                  </h3>

                  {/* Restrained purple accent line beneath the typography */}
                  <div
                    ref={(el) => (accentLineRefs.current[index] = el)}
                    className="service-accent-line w-14 sm:w-20 lg:w-24 h-[1.5px] mx-auto mt-2.5 sm:mt-4 bg-gradient-to-r from-transparent via-[#8A0A9D] to-transparent origin-center will-change-transform"
                    style={{ opacity: isInitiallyActive ? 0.9 : 0.15 }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom atmospheric breather line */}
      <footer className="relative z-20 w-full pb-3 sm:pb-5 px-6 text-center pointer-events-none opacity-20 flex-shrink-0">
        <div className="w-12 h-[1px] bg-white/20 mx-auto" />
      </footer>

      {/* Scoped CSS for active contrast & typography hierarchy */}
      <style>{`
        .is-focused-service .service-title {
          color: #ffffff !important;
          text-shadow: 0 0 40px rgba(138, 10, 157, 0.32);
        }
        .is-focused-service .service-visual-glow {
          opacity: 0.85 !important;
          transform: scale(1.06) !important;
        }
        @media (max-width: 767px) {
          #services {
            --carousel-gap: 32px;
          }
          #services article {
            width: clamp(280px, 78vw, 340px) !important;
          }
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          #services {
            --carousel-gap: 56px;
          }
          #services article {
            width: clamp(380px, 55vw, 480px) !important;
          }
        }
        @media (min-width: 1024px) {
          #services {
            --carousel-gap: 88px;
          }
          #services article {
            width: clamp(480px, 44vw, 620px) !important;
          }
        }
      `}</style>
    </section>
  );
};
