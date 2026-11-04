import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface WhyGothonReason {
  number: string;
  title: string;
}

// Exactly the 7 approved reasons in designated sequence
const REASONS: WhyGothonReason[] = [
  { number: '01', title: 'Creative Expertise' },
  { number: '02', title: 'Strategic Thinking' },
  { number: '03', title: 'Dedicated Specialists' },
  { number: '04', title: 'Data-Driven Marketing' },
  { number: '05', title: 'Modern Technology' },
  { number: '06', title: 'Client-Focused Execution' },
  { number: '07', title: 'Long-Term Growth' },
];

export const WhyGothonSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const rowsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const validRows = rowsRef.current.filter(Boolean);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      // Subtle editorial reveal on scroll
      tl.fromTo(
        headingRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }
      )
        .fromTo(
          statementRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.45'
        )
        .fromTo(
          validRows,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power2.out',
          },
          '-=0.35'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-gothon"
      aria-label="Why Gothon"
      className="relative w-full bg-[#08080a] text-[#f5f5f7] py-24 sm:py-28 md:py-32 lg:py-36 px-6 sm:px-10 lg:px-16 border-t border-white/[0.05] overflow-hidden"
    >
      {/* Subtle atmospheric ambient glow composition */}
      <div
        className="absolute top-1/4 -right-24 w-[520px] h-[520px] rounded-full bg-[#7c5cfc]/[0.055] blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-16 -left-16 w-[420px] h-[420px] rounded-full bg-[#5b2bb5]/[0.035] blur-[130px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto">
        {/* Asymmetric Editorial Grid: Confident Typography (Left) + Editorial Reason Wall (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 sm:gap-14 lg:gap-16 xl:gap-24 items-start">
          
          {/* Left Visual Area: Large Typographic Heading & Supporting Statement */}
          <div className="lg:col-span-5 flex flex-col justify-start">
            <h2
              ref={headingRef}
              id="why-gothon-heading"
              className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold uppercase tracking-[-0.03em] leading-[1.12] text-[#f5f5f7]"
            >
              Why Gothon?
            </h2>

            <p
              ref={statementRef}
              id="why-gothon-statement"
              className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-[#9496a4] font-normal leading-relaxed max-w-md"
            >
              Built to think strategically, create purposefully, and grow with your business.
            </p>

            {/* Subtle editorial cadence line */}
            <div
              className="hidden lg:flex items-center gap-3 mt-10 text-xs tracking-widest uppercase font-mono text-[#7c5cfc]/70 pointer-events-none"
              aria-hidden="true"
            >
              <span className="w-8 h-[1px] bg-[#7c5cfc]/40" />
              <span>Working Philosophy</span>
            </div>
          </div>

          {/* Right Visual Area: Reason Wall List */}
          <div className="lg:col-span-7 flex flex-col w-full">
            <div
              id="why-gothon-reason-list"
              className="w-full border-t border-white/[0.08]"
              role="list"
            >
              {REASONS.map((reason, index) => (
                <div
                  key={reason.number}
                  ref={(el) => (rowsRef.current[index] = el)}
                  id={`why-gothon-reason-${reason.number}`}
                  role="listitem"
                  className="group relative flex items-baseline justify-between py-4.5 sm:py-5 md:py-6 border-b border-white/[0.08] transition-all duration-300 cursor-default"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0 flex-1">
                    {/* Reason Number */}
                    <span className="font-mono text-xs sm:text-sm text-[#71717a] group-hover:text-[#a48aff] transition-colors duration-300 w-7 sm:w-8 flex-shrink-0">
                      {reason.number}
                    </span>

                    {/* Reason Title */}
                    <span className="font-display text-xl sm:text-2xl md:text-3xl lg:text-[30px] font-semibold text-[#c4c6d0] group-hover:text-white transition-all duration-300 tracking-[-0.02em] leading-snug group-hover:translate-x-1.5 sm:group-hover:translate-x-2">
                      {reason.title}
                    </span>
                  </div>

                  {/* Restrained Accent Indicator on Desktop Hover */}
                  <div
                    className="hidden sm:flex items-center justify-end pl-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    aria-hidden="true"
                  >
                    <span className="w-4 h-[1px] bg-[#7c5cfc] transition-all duration-300 group-hover:w-6" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
