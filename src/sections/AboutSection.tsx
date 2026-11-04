import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutVisual } from '../components/AboutVisual';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  onNavigateAbout?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigateAbout }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const headingLine1Ref = useRef<HTMLSpanElement>(null);
  const headingLine2Ref = useRef<HTMLSpanElement>(null);
  const primaryParaRef = useRef<HTMLParagraphElement>(null);
  const secondaryParaRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // Coordinated editorial entrance sequence on entering viewport
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      revealTl
        // 1. "ABOUT GOTHON" eyebrow reveals first
        .fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
        )
        // 2. Heading reveals line-by-line with clean directional ease
        .fromTo(
          [headingLine1Ref.current, headingLine2Ref.current],
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.16,
            ease: 'power2.out',
          },
          '-=0.35'
        )
        // 3. Description follows with a short stagger
        .fromTo(
          [primaryParaRef.current, secondaryParaRef.current],
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.18,
            ease: 'power2.out',
          },
          '-=0.45'
        )
        // 4. "Discover Gothon →" CTA appears last
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' },
          '-=0.35'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-20 w-full min-h-screen bg-[#08080a] text-[#f5f5f7] py-24 sm:py-32 md:py-36 lg:py-40 px-6 sm:px-10 lg:px-16 flex items-center justify-center border-t border-white/[0.06] overflow-hidden"
    >
      {/* Subtle atmospheric ambient glow composition */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -left-12 w-[420px] h-[420px] bg-[#5b2bb5]/[0.035] blur-[130px] rounded-full pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[560px] h-[560px] bg-[#7c5cfc]/[0.055] blur-[150px] rounded-full pointer-events-none"
      />

      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Editorial Introduction & Core Positioning */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          {/* Eyebrow: Understated & intentional */}
          <div
            ref={eyebrowRef}
            id="about-eyebrow"
            className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-6 sm:mb-8"
          >
            <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
            <span>ABOUT GOTHON</span>
          </div>

          {/* Main Heading: Confident, high-contrast, controlled 2-line break */}
          <h2
            id="about-main-heading"
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] font-bold uppercase tracking-[-0.03em] leading-[1.12] text-[#f5f5f7]"
          >
            <span className="block overflow-hidden">
              <span ref={headingLine1Ref} className="block text-[#f5f5f7]">
                Built to Look Premium.
              </span>
            </span>
            <span className="block overflow-hidden mt-1 sm:mt-2">
              <span ref={headingLine2Ref} className="block text-[#9496a4]">
                Built to Perform.
              </span>
            </span>
          </h2>

          {/* Supporting Description: Intentional, concise, two-paragraph narrative */}
          <div className="mt-8 sm:mt-10 space-y-6 max-w-xl">
            {/* Primary Paragraph */}
            <p
              ref={primaryParaRef}
              id="about-primary-copy"
              className="text-base sm:text-lg md:text-[1.18rem] text-[#f5f5f7] font-normal leading-[1.62] tracking-tight"
            >
              Gothon is a full-service creative and marketing team built for businesses that want to look — and perform — like a premium brand.
            </p>

            {/* Supporting Paragraph */}
            <p
              ref={secondaryParaRef}
              id="about-supporting-copy"
              className="text-sm sm:text-base text-[#9496a4] font-normal leading-relaxed"
            >
              We bring creative thinking, strategic marketing, and modern technology together to help businesses make their next move count.
            </p>
          </div>

          {/* Refined Minimal Editorial CTA */}
          <div className="mt-8 sm:mt-10">
            <a
              ref={ctaRef}
              href="/about"
              id="about-cta-link"
              onClick={(e) => {
                if (onNavigateAbout) {
                  e.preventDefault();
                  onNavigateAbout();
                }
              }}
              className="group inline-flex items-center gap-3 text-sm sm:text-base font-semibold tracking-wide text-[#f5f5f7] hover:text-[#7c5cfc] transition-colors duration-300 w-fit cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080a] py-2"
              aria-label="Discover Gothon and learn more about our strategic approach"
            >
              <span className="relative">
                Discover Gothon
                {/* Minimal animated underline indicating forward momentum */}
                <span className="absolute left-0 -bottom-1 w-full h-[1px] bg-white/20 group-hover:bg-[#7c5cfc] transition-colors duration-300" />
                <span className="absolute left-0 -bottom-1 w-0 h-[1px] bg-[#7c5cfc] group-hover:w-full transition-all duration-300 ease-out" />
              </span>
              <span
                aria-hidden="true"
                className="inline-block transform transition-transform duration-300 ease-out group-hover:translate-x-1.5 text-base sm:text-lg text-[#7c5cfc]"
              >
                →
              </span>
            </a>
          </div>
        </div>

        {/* Right Column: Abstract Brand Artwork (CHESS → MOVE → PROGRESS → GROWTH) */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
          <AboutVisual />
        </div>
      </div>
    </section>
  );
};
