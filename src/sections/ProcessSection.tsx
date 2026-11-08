import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GlowingBlobs } from '../components/GlowingBlobs';

gsap.registerPlugin(ScrollTrigger);

export interface ProcessStepData {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStepData[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the business, audience, goals and challenges.',
  },
  {
    number: '02',
    title: 'Strategize',
    description: 'Build a focused direction for the work ahead.',
  },
  {
    number: '03',
    title: 'Create',
    description: 'Turn the strategy into purposeful creative work.',
  },
  {
    number: '04',
    title: 'Launch',
    description: 'Bring the finished work into the real world.',
  },
  {
    number: '05',
    title: 'Optimize',
    description: 'Refine what works and improve what doesn’t.',
  },
  {
    number: '06',
    title: 'Grow',
    description: 'Keep building toward stronger, lasting results.',
  },
];

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackLineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const stageListRef = useRef<HTMLDivElement>(null);

  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const connectorRefs = useRef<(HTMLDivElement | null)[]>([]);

  const lineMetricsRef = useRef<{ startY: number; totalLineDistance: number }>({ startY: 0, totalLineDistance: 0 });

  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsReducedMotion(prefersReducedMotion);

    if (prefersReducedMotion) {
      return;
    }

    const totalSteps = PROCESS_STEPS.length;
    const maxIndex = totalSteps - 1; // 5

    // Pre-measure line coordinates once to avoid layout thrashing during scroll
    const measureLineMetrics = () => {
      const firstCircle = circleRefs.current[0];
      const lastCircle = circleRefs.current[maxIndex];
      const firstRow = stepRefs.current[0];
      const lastRow = stepRefs.current[maxIndex];

      if (firstCircle && lastCircle && firstRow && lastRow) {
        const startY = firstRow.offsetTop + firstCircle.offsetTop + firstCircle.offsetHeight / 2;
        const endY = lastRow.offsetTop + lastCircle.offsetTop + lastCircle.offsetHeight / 2;
        const totalLineDistance = Math.max(1, endY - startY);
        lineMetricsRef.current = { startY, totalLineDistance };

        if (trackLineRef.current) {
          trackLineRef.current.style.top = `${startY}px`;
          trackLineRef.current.style.height = `${totalLineDistance}px`;
        }
      }
    };

    // Update function applied on scroll progress (0.0 to 1.0)
    const applyProcessProgress = (progress: number) => {
      const stepFloat = Math.max(0, Math.min(progress * maxIndex, maxIndex));

      // 1. Update vertical progression line from pre-cached geometry
      const { startY, totalLineDistance } = lineMetricsRef.current;
      if (progressLineRef.current && totalLineDistance > 0) {
        const activeLineHeight = (stepFloat / maxIndex) * totalLineDistance;
        progressLineRef.current.style.top = `${startY}px`;
        progressLineRef.current.style.height = `${activeLineHeight.toFixed(1)}px`;
      }

      // 2. Stable viewport framing: keep stageList firmly anchored so steps never shift into the header
      if (stageListRef.current) {
        stageListRef.current.style.transform = 'none';
      }

      // 3. Evaluate each step state (FUTURE, REVEALING, CURRENT, RECEDING, PREVIOUS)
      PROCESS_STEPS.forEach((_, i) => {
        const circleEl = circleRefs.current[i];
        const cardEl = cardRefs.current[i];
        const connectorEl = connectorRefs.current[i];
        const rowEl = stepRefs.current[i];

        if (!circleEl || !cardEl || !rowEl) return;

        // Determine step visual values
        let opacity = 0;
        let translateX = -20;
        let scale = 0.98;
        let isCurrent = false;
        let isPrevious = false;
        let isFuture = false;

        if (i === 0) {
          // Step 01 is active at start
          if (stepFloat <= 0.25) {
            opacity = 1;
            translateX = 0;
            scale = 1;
            isCurrent = true;
          } else if (stepFloat < 0.85) {
            // Smoothly recede to subordinate state
            const t = (stepFloat - 0.25) / 0.6;
            const ease = Math.min(1, Math.max(0, t));
            opacity = 1 - ease * 0.62; // 1 down to 0.38
            translateX = 0;
            scale = 1 - ease * 0.02; // 1 down to 0.98
            isPrevious = true;
          } else {
            // Fully receded
            opacity = 0.38;
            translateX = 0;
            scale = 0.98;
            isPrevious = true;
          }
        } else {
          // Steps 02 - 06: must remain strictly hidden until reveal threshold
          const revealStart = i - 0.65;
          const revealPeak = i;
          const recedeEnd = i + 0.75;

          if (stepFloat < revealStart) {
            // Future step: strictly hidden
            opacity = 0;
            translateX = -20;
            scale = 0.97;
            isFuture = true;
          } else if (stepFloat < revealPeak) {
            // Reveal transition: left to right with fast-in/slow-out easing
            const t = (stepFloat - revealStart) / (revealPeak - revealStart);
            const easeOut = 1 - Math.pow(1 - t, 2.2);
            opacity = easeOut;
            translateX = -20 * (1 - easeOut);
            scale = 0.97 + 0.03 * easeOut;
            isCurrent = easeOut > 0.85;
          } else if (stepFloat <= i + 0.25) {
            // Actively focused
            opacity = 1;
            translateX = 0;
            scale = 1;
            isCurrent = true;
          } else if (stepFloat < recedeEnd) {
            // Smoothly recede to subordinate state
            const t = (stepFloat - (i + 0.25)) / (recedeEnd - (i + 0.25));
            const ease = Math.min(1, Math.max(0, t));
            opacity = 1 - ease * 0.62;
            translateX = 0;
            scale = 1 - ease * 0.02;
            isPrevious = true;
          } else {
            // Subordinate completed state
            opacity = 0.38;
            translateX = 0;
            scale = 0.98;
            isPrevious = true;
          }
        }

        // Apply visual properties to DOM
        if (isFuture) {
          rowEl.style.visibility = 'hidden';
          rowEl.style.pointerEvents = 'none';
        } else {
          rowEl.style.visibility = 'visible';
          rowEl.style.pointerEvents = isCurrent ? 'auto' : 'none';
        }

        cardEl.style.opacity = opacity.toFixed(3);
        cardEl.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0) scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;

        // CRITICAL FIX: The circle disc is ALWAYS solid 100% opaque (#08080a) so the vertical line behind it NEVER bleeds through the numbers!
        const circleScale = isCurrent ? 1 : 0.93;
        circleEl.style.transform = `scale3d(${circleScale}, ${circleScale}, 1)`;

        if (connectorEl) {
          connectorEl.style.opacity = isFuture ? '0' : isCurrent ? '0.7' : '0.25';
        }

        // Apply current active vs receded CSS styling classes
        if (isCurrent) {
          rowEl.classList.add('is-current-step');
          rowEl.classList.remove('is-previous-step', 'is-future-step');
        } else if (isPrevious) {
          rowEl.classList.add('is-previous-step');
          rowEl.classList.remove('is-current-step', 'is-future-step');
        } else {
          rowEl.classList.add('is-future-step');
          rowEl.classList.remove('is-current-step', 'is-previous-step');
        }
      });
    };

    const ctx = gsap.context(() => {
      // Pre-measure geometry and set initial layout at progress 0
      measureLineMetrics();
      applyProcessProgress(0);

      // Setup ScrollTrigger for sticky pinning & normalized progress mapping
      ScrollTrigger.create({
        trigger: sectionRef.current,
        pin: true,
        start: 'top top',
        end: () => `+=${Math.max(window.innerHeight * 2.8, 2200)}`,
        scrub: 0.65,
        anticipatePin: 1,
        snap: {
          snapTo: 1 / maxIndex,
          duration: { min: 0.22, max: 0.45 },
          delay: 0.08,
          ease: 'power1.out',
        },
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyProcessProgress(self.progress);
        },
        onRefresh: (self) => {
          measureLineMetrics();
          applyProcessProgress(self.progress);
        },
      });
    }, sectionRef);

    const handleResize = () => {
      measureLineMetrics();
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
      id="process"
      className="relative w-full h-screen h-[100dvh] min-h-[580px] bg-[#08080a] text-[#f5f5f7] overflow-hidden flex flex-col justify-between border-t border-white/[0.04] select-none"
      aria-label="Gothon Process: From Idea to Impact"
    >
      {/* Dynamic Glowing Ambient Blobs with #8A0A9D & #4C0560 */}
      <GlowingBlobs variant="process" />

      {/* Layer 1: Section Header (Clear of fixed nav, confident, crisp hierarchy) */}
      <header className="relative z-30 w-full pt-24 sm:pt-28 md:pt-32 pb-2 sm:pb-3 md:pb-4 px-5 sm:px-10 md:px-16 max-w-4xl mx-auto flex-shrink-0">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] text-[#f5f5f7]">
          From idea to impact.
        </h2>
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm md:text-base text-[#9496a4] max-w-xl font-normal leading-normal">
          A clear, collaborative process designed to turn ideas into meaningful growth.
        </p>
      </header>

      {/* Layer 2: Main Process Progression Stage */}
      <div
        ref={containerRef}
        className="relative z-10 w-full flex-1 min-h-0 flex items-center justify-center px-4 sm:px-8 md:px-12 py-2 sm:py-3 overflow-hidden"
      >
        <div className="relative w-full max-w-3xl mx-auto flex items-center">
          {/* Sequential Step List */}
          <div
            ref={stageListRef}
            className="relative w-full flex flex-col space-y-2 sm:space-y-3 md:space-y-4 will-change-transform"
          >
            {/* Vertical Progression Structural Line (Background Rail) */}
            <div
              ref={trackLineRef}
              className="absolute left-[16px] sm:left-[18px] md:left-[20px] w-[1.5px] bg-white/[0.08] pointer-events-none -translate-x-1/2 z-0"
              aria-hidden="true"
            />

            {/* Active Progress Fill Line */}
            <div
              ref={progressLineRef}
              className="absolute left-[16px] sm:left-[18px] md:left-[20px] w-[1.5px] bg-[#8A0A9D] pointer-events-none -translate-x-1/2 z-0 shadow-[0_0_8px_rgba(138,10,157,0.45)]"
              aria-hidden="true"
            />
            {PROCESS_STEPS.map((step, index) => {
              const isFirst = index === 0;

              return (
                <article
                  key={step.number}
                  ref={(el) => (stepRefs.current[index] = el)}
                  id={`process-step-${step.number}`}
                  className={`process-step-row relative flex items-center gap-2.5 sm:gap-4 md:gap-5 ${
                    isFirst ? 'is-current-step' : 'is-future-step'
                  }`}
                  style={{
                    visibility: isReducedMotion || isFirst ? 'visible' : 'hidden',
                  }}
                  aria-label={`Step ${step.number}: ${step.title}`}
                >
                  {/* Step Circular Marker (Solid Opaque Disc at z-20 so progress line never bleeds through) */}
                  <div
                    ref={(el) => (circleRefs.current[index] = el)}
                    className="step-circle relative z-20 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center font-mono text-[11px] sm:text-xs tracking-wider transition-colors duration-300 flex-shrink-0"
                    style={{
                      transform: isReducedMotion || isFirst ? 'scale(1)' : 'scale(0.85)',
                    }}
                  >
                    <span>{step.number}</span>
                  </div>

                  {/* Horizontal Connection Notch (Structural bridge) */}
                  <div
                    ref={(el) => (connectorRefs.current[index] = el)}
                    className="step-connector w-2.5 sm:w-3.5 md:w-4 h-[1px] bg-white/10 flex-shrink-0 transition-colors duration-300"
                    style={{
                      opacity: isReducedMotion || isFirst ? 0.7 : 0,
                    }}
                    aria-hidden="true"
                  />

                  {/* Active / Defocused Process Card */}
                  <div
                    ref={(el) => (cardRefs.current[index] = el)}
                    className="step-card flex-1 min-w-0 rounded-xl px-3.5 py-2 sm:px-5 sm:py-3 transition-all duration-300 will-change-transform"
                    style={{
                      opacity: isReducedMotion || isFirst ? 1 : 0,
                      transform: isReducedMotion || isFirst ? 'none' : 'translateX(-20px) scale(0.97)',
                    }}
                  >
                    <h3 className="step-title text-base sm:text-lg md:text-xl font-bold tracking-tight text-[#f5f5f7] transition-colors duration-300 leading-snug">
                      {step.title}
                    </h3>
                    <p className="step-desc text-xs sm:text-sm text-[#9496a4] mt-0.5 sm:mt-1 font-normal leading-normal line-clamp-2 transition-colors duration-300">
                      {step.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Layer 3: Atmospheric Breather Footer */}
      <footer className="relative z-20 w-full pb-3 sm:pb-5 px-6 text-center pointer-events-none opacity-20 flex-shrink-0">
        <div className="w-12 h-[1px] bg-white/20 mx-auto" />
      </footer>

      {/* Scoped CSS for Process step states, typography contrast & restrained purple accent */}
      <style>{`
        /* 1. Base Circle & Card styles */
        .step-circle {
          background-color: #08080a !important;
          border: 1.5px solid rgba(255, 255, 255, 0.16);
          color: #9496a4;
          z-index: 20;
          opacity: 1 !important;
        }

        .step-card {
          background-color: rgba(14, 15, 22, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        /* 2. Current Active Step (High contrast, sharp typography, vibrant magenta/royal purple accent) */
        .is-current-step .step-circle {
          background-color: #120516 !important;
          border-color: #8A0A9D !important;
          color: #ffffff !important;
          box-shadow: 0 0 16px rgba(138, 10, 157, 0.45) !important;
        }

        .is-current-step .step-connector {
          background-color: rgba(138, 10, 157, 0.65);
        }

        .is-current-step .step-card {
          background-color: rgba(18, 9, 24, 0.95);
          border-color: rgba(138, 10, 157, 0.35);
          box-shadow: 0 4px 24px rgba(76, 5, 96, 0.28);
        }

        .is-current-step .step-title {
          color: #ffffff !important;
        }

        .is-current-step .step-desc {
          color: #c4c6d0 !important;
        }

        /* 3. Previous Receded Step (Muted, subordinate contrast, SOLID opaque disc) */
        .is-previous-step .step-circle {
          background-color: #08080a !important;
          border-color: rgba(255, 255, 255, 0.12) !important;
          color: #71717a !important;
          box-shadow: none !important;
        }

        .is-previous-step .step-connector {
          background-color: rgba(255, 255, 255, 0.08);
        }

        .is-previous-step .step-card {
          background-color: rgba(10, 11, 15, 0.4);
          border-color: rgba(255, 255, 255, 0.03);
        }

        .is-previous-step .step-title {
          color: #71717a !important;
        }

        .is-previous-step .step-desc {
          color: #52525b !important;
        }

        /* 4. Reduced Motion Fallback */
        @media (prefers-reduced-motion: reduce) {
          #process {
            height: auto !important;
            min-height: auto !important;
            padding-top: 5rem !important;
            padding-bottom: 5rem !important;
          }
          .process-step-row {
            visibility: visible !important;
            pointer-events: auto !important;
          }
          .step-card {
            opacity: 1 !important;
            transform: none !important;
          }
          .step-circle {
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};
