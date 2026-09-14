import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AboutVisual } from '../components/AboutVisual';

gsap.registerPlugin(ScrollTrigger);

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const primaryParaRef = useRef<HTMLParagraphElement>(null);
  const secondaryParaRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // Subtle, disciplined editorial reveal on entering viewport
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      revealTl
        .fromTo(
          headingRef.current,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }
        )
        .fromTo(
          primaryParaRef.current,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
          '-=0.55'
        )
        .fromTo(
          secondaryParaRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
          '-=0.55'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full min-h-screen bg-[#08080a] text-[#f5f5f7] py-20 sm:py-28 md:py-32 lg:py-36 px-6 sm:px-10 lg:px-16 flex items-center justify-center border-t border-white/[0.04] overflow-hidden"
    >
      {/* Restrained atmospheric ambient tone */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[550px] h-[550px] bg-[#7c5cfc]/[0.05] blur-[150px] rounded-full pointer-events-none"
      />

      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Asymmetric Editorial Narrative */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          {/* Quiet Category Marker */}
          <div className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-6 sm:mb-8">
            <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
            <span>Creative Practice</span>
          </div>

          {/* Large Confident Editorial Heading */}
          <h2
            ref={headingRef}
            id="about-main-heading"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-bold uppercase tracking-[-0.03em] leading-[1.06] text-[#f5f5f7]"
          >
            More Than an Agency.
            <span className="block text-[#9496a4] font-normal mt-2 sm:mt-3">
              Your Growth Partner.
            </span>
          </h2>

          {/* Controlled Editorial Hierarchy: Primary & Supporting Copy */}
          <div className="mt-8 sm:mt-10 space-y-6 max-w-xl">
            {/* Primary Paragraph: High presence, sets the studio standard */}
            <p
              ref={primaryParaRef}
              id="about-primary-copy"
              className="text-lg sm:text-xl md:text-[1.28rem] text-[#f5f5f7] font-normal leading-[1.55] tracking-tight"
            >
              Gothon is an independent creative studio engineered to bridge the divide between radical art direction and commercial velocity. We partner directly with ambitious leadership teams to build culture-defining brands that command enduring market authority.
            </p>

            {/* Supporting Paragraph: Refined tone, defines the partnership model */}
            <p
              ref={secondaryParaRef}
              id="about-supporting-copy"
              className="text-sm sm:text-base text-[#9496a4] font-normal leading-relaxed"
            >
              We reject fragmented agency handoffs and superficial decoration. By uniting brand architecture, high-fidelity digital craft, and precision strategy into a single accountable alliance, we engineer work that compounds in value over time.
            </p>
          </div>
        </div>

        {/* Right Column: Dedicated Custom Brand Visual Sculpture */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
          <AboutVisual />
        </div>
      </div>
    </section>
  );
};
