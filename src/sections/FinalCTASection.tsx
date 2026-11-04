import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FinalCTASectionProps {
  onContactClick?: () => void;
}

export const FinalCTASection: React.FC<FinalCTASectionProps> = ({ onContactClick }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaContainerRef = useRef<HTMLDivElement>(null);
  const ctaHeadingLineRef = useRef<HTMLHeadingElement>(null);
  const ctaTextRef = useRef<HTMLParagraphElement>(null);
  const ctaButtonRef = useRef<HTMLButtonElement>(null);
  const ctaVisualRef = useRef<HTMLDivElement>(null);
  const ctaBadgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // CTA Reveal Animation (Fluid mask reveal + subtle physical displacement)
      const ctaTl = gsap.timeline({
        scrollTrigger: {
          trigger: ctaContainerRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      // Badge reveal
      if (ctaBadgeRef.current) {
        ctaTl.fromTo(
          ctaBadgeRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
        );
      }

      // Heading masked reveal
      if (ctaHeadingLineRef.current) {
        ctaTl.fromTo(
          ctaHeadingLineRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
          '-=0.45'
        );
      }

      // Supporting paragraph smooth entrance
      if (ctaTextRef.current) {
        ctaTl.fromTo(
          ctaTextRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
          '-=0.6'
        );
      }

      // Button fluid directional movement
      if (ctaButtonRef.current) {
        ctaTl.fromTo(
          ctaButtonRef.current,
          { opacity: 0, y: 16, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power2.out' },
          '-=0.5'
        );
      }

      // CTA Abstract visual slow unfold and subtle reactive parallax
      if (ctaVisualRef.current) {
        gsap.fromTo(
          ctaVisualRef.current,
          { opacity: 0, scale: 0.92, rotate: -3 },
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ctaContainerRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );

        // Scroll reactive drift (composite only)
        gsap.to(ctaVisualRef.current, {
          y: -30,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaContainerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="final-cta"
      aria-label="Final Call to Action"
      className="relative w-full bg-[#08080a] text-[#f5f5f7] overflow-hidden"
    >
      {/* Subtle atmospheric ambient glow composition */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 w-[520px] h-[520px] rounded-full bg-[#7c5cfc]/[0.06] blur-[150px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-10 w-[480px] h-[480px] rounded-full bg-[#5b2bb5]/[0.045] blur-[140px] pointer-events-none"
      />

      <div
        ref={ctaContainerRef}
        className="relative w-full pt-20 sm:pt-24 md:pt-28 lg:pt-32 pb-16 sm:pb-20 md:pb-24 px-6 sm:px-10 lg:px-16"
      >
        <div className="max-w-7xl mx-auto relative">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Editorial CTA Copy & Conversion Trigger (7 cols on lg) */}
            <div className="lg:col-span-7 flex flex-col items-start">
              {/* Subtle status eyebrow */}
              <div
                ref={ctaBadgeRef}
                className="flex items-center gap-2.5 text-xs tracking-widest uppercase font-mono text-[#7c5cfc] mb-4 sm:mb-5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc] animate-pulse" />
                <span>Let’s Build Together</span>
              </div>

              {/* Heading with overflow-hidden mask for crisp upward emergence */}
              <div className="overflow-hidden pb-1 mb-4 sm:mb-5">
                <h2
                  ref={ctaHeadingLineRef}
                  id="final-cta-heading"
                  className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#f5f5f7] leading-[1.12] will-change-transform"
                >
                  Ready to Grow Your Business?
                </h2>
              </div>

              {/* Supporting Text */}
              <p
                ref={ctaTextRef}
                className="text-base sm:text-lg text-[#9496a4] max-w-xl font-normal leading-relaxed mb-8 sm:mb-10 will-change-transform"
              >
                Have an idea, a challenge, or a business ready to grow? Let’s talk about what we can build together.
              </p>

              {/* Primary Action Button */}
              <button
                ref={ctaButtonRef}
                id="cta-contact-btn"
                type="button"
                onClick={onContactClick}
                className="group relative inline-flex items-center gap-3 px-7 sm:px-8 py-4 rounded-full bg-[#7c5cfc] text-white font-medium text-sm sm:text-base tracking-wide transition-all duration-300 hover:bg-[#6e4ce0] active:scale-[0.98] shadow-[0_8px_30px_-8px_rgba(124,92,252,0.5)] hover:shadow-[0_12px_40px_-6px_rgba(124,92,252,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer select-none will-change-transform"
                aria-label="Get in Touch with Gothon"
              >
                <span className="relative z-10 font-medium">Get in Touch</span>
                <ArrowRight className="w-4 h-4 text-white/90 group-hover:text-white group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>

            {/* Right: Restrained Abstract Visual System (5 cols on lg) */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end mt-4 lg:mt-0">
              <div
                ref={ctaVisualRef}
                className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square flex items-center justify-center pointer-events-none will-change-transform select-none"
                aria-hidden="true"
              >
                {/* Layer 1: Ambient soft radial core with Gothon purple accent */}
                <div
                  className="absolute inset-4 rounded-full opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle at 40% 40%, rgba(124, 92, 252, 0.22) 0%, rgba(124, 92, 252, 0.05) 50%, transparent 75%)',
                  }}
                />

                {/* Layer 2: Subtle architectural nested concentric rings */}
                <svg
                  viewBox="0 0 360 360"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full text-white"
                >
                  <circle
                    cx="180"
                    cy="180"
                    r="165"
                    stroke="currentColor"
                    strokeOpacity="0.06"
                    strokeWidth="1"
                    strokeDasharray="4 8"
                  />
                  <circle
                    cx="180"
                    cy="180"
                    r="125"
                    stroke="currentColor"
                    strokeOpacity="0.09"
                    strokeWidth="1"
                  />
                  <circle
                    cx="180"
                    cy="180"
                    r="85"
                    stroke="#7c5cfc"
                    strokeOpacity="0.32"
                    strokeWidth="1.2"
                  />

                  {/* Restrained flowing geometric curves */}
                  <path
                    d="M 60 260 C 110 230, 160 140, 240 120 C 290 105, 310 130, 320 160"
                    stroke="url(#finalCtaAccentGrad1)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 80 140 C 130 190, 200 240, 280 200"
                    stroke="url(#finalCtaAccentGrad2)"
                    strokeWidth="1.25"
                    strokeDasharray="3 6"
                    strokeLinecap="round"
                  />

                  {/* Central coordinate crosshairs */}
                  <line
                    x1="180"
                    y1="168"
                    x2="180"
                    y2="192"
                    stroke="#7c5cfc"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <line
                    x1="168"
                    y1="180"
                    x2="192"
                    y2="180"
                    stroke="#7c5cfc"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <circle cx="180" cy="180" r="2.5" fill="#7c5cfc" />

                  {/* Satellite registration markers */}
                  <circle cx="260" cy="130" r="3" fill="#ffffff" fillOpacity="0.3" />
                  <circle cx="100" cy="240" r="2.5" fill="#7c5cfc" fillOpacity="0.6" />

                  <defs>
                    <linearGradient
                      id="finalCtaAccentGrad1"
                      x1="60"
                      y1="260"
                      x2="320"
                      y2="120"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#7c5cfc" stopOpacity="0.8" />
                      <stop offset="0.6" stopColor="#9d84ff" stopOpacity="0.5" />
                      <stop offset="1" stopColor="#7c5cfc" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient
                      id="finalCtaAccentGrad2"
                      x1="80"
                      y1="140"
                      x2="280"
                      y2="200"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#ffffff" stopOpacity="0.2" />
                      <stop offset="1" stopColor="#7c5cfc" stopOpacity="0.35" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
