import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { EngagementCard } from '../components/engagements/EngagementCard';
import { GlowingBlobs } from '../components/GlowingBlobs';
import {
  ENGAGEMENTS_DATA,
  EngagementBillingMode,
} from '../data/engagementsData';

export { ENGAGEMENTS_DATA };

gsap.registerPlugin(ScrollTrigger);

interface EngagementsSectionProps {
  onExploreEngagement?: (tier: string) => void;
  onSeeMoreServices?: (tier: string) => void;
}

export const EngagementsSection: React.FC<EngagementsSectionProps> = ({
  onExploreEngagement,
  onSeeMoreServices,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const supportingRef = useRef<HTMLParagraphElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Subtle One-time / Monthly frequency control
  const [billingMode, setBillingMode] = useState<EngagementBillingMode>('one-time');

  // Track active centered card in mobile horizontal snap carousel (default to START-UP index 1)
  const [activeMobileIndex, setActiveMobileIndex] = useState(1);

  // GSAP Entrance Animation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });

      tl.fromTo(
        headingRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }
      )
        .fromTo(
          supportingRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.45'
        )
        .fromTo(
          cardsContainerRef.current?.children || [],
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: 'power2.out',
          },
          '-=0.35'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Track active centered card in mobile horizontal snap carousel
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const handleScroll = () => {
      const children = Array.from(carousel.children) as HTMLElement[];
      if (children.length === 0) return;

      const carouselCenter = carousel.scrollLeft + carousel.clientWidth / 2;
      let closestIndex = 0;
      let minDistance = Infinity;

      children.forEach((child, index) => {
        const childCenter = child.offsetLeft + child.clientWidth / 2;
        const distance = Math.abs(carouselCenter - childCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = index;
        }
      });

      setActiveMobileIndex(closestIndex);
    };

    carousel.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => carousel.removeEventListener('scroll', handleScroll);
  }, []);

  const handleExploreAll = () => {
    onExploreEngagement?.('ALL');
  };

  return (
    <section
      ref={sectionRef}
      id="engagements"
      aria-labelledby="engagements-heading"
      className="relative w-full bg-[#08080a] text-[#f5f5f7] py-24 sm:py-28 md:py-32 lg:py-36 px-6 sm:px-10 lg:px-16 border-t border-white/[0.05] overflow-hidden"
    >
      {/* Dynamic Glowing Ambient Blobs */}
      <GlowingBlobs variant="process" />

      <div className="relative max-w-7xl mx-auto flex flex-col">
        {/* Section Header & Restrained One-time / Monthly Control */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16 md:mb-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-body font-semibold text-[#8A0A9D] mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D]" />
              <span>Engagement Models</span>
            </div>

            <h2
              ref={headingRef}
              id="engagements-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.03em] leading-[1.08] text-[#f5f5f7]"
            >
              Engagements Built Around Your Stage.
            </h2>

            <p
              ref={supportingRef}
              id="engagements-supporting-text"
              className="mt-3.5 sm:mt-5 text-sm sm:text-base md:text-lg text-[#9496a4] font-normal leading-relaxed max-w-2xl"
            >
              Flexible ways to work with Gothon, shaped around where your business is today and where you want to go next.
            </p>
          </div>

          {/* Restrained One-time | Monthly Editorial Switch */}
          <div className="flex items-center self-start md:self-end pt-2 md:pt-0">
            <div
              role="radiogroup"
              aria-label="Select engagement billing cadence"
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08]"
            >
              <button
                type="button"
                role="radio"
                aria-checked={billingMode === 'one-time'}
                onClick={() => setBillingMode('one-time')}
                className={`text-xs font-body tracking-[0.18em] uppercase transition-colors duration-200 cursor-pointer ${
                  billingMode === 'one-time'
                    ? 'text-white font-bold'
                    : 'text-[#71717a] font-medium hover:text-[#a1a1aa]'
                }`}
              >
                ONE-TIME
              </button>
              <span className="text-white/20 select-none text-xs">|</span>
              <button
                type="button"
                role="radio"
                aria-checked={billingMode === 'monthly'}
                onClick={() => setBillingMode('monthly')}
                className={`text-xs font-body tracking-[0.18em] uppercase transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
                  billingMode === 'monthly'
                    ? 'text-white font-bold'
                    : 'text-[#71717a] font-medium hover:text-[#a1a1aa]'
                }`}
              >
                <span>MONTHLY</span>
                <span className="text-[11px] text-[#9d84ff] font-body font-semibold tracking-normal normal-case">
                  (10% off)
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Layout: 3 Horizontal Panels Grid (>= lg) */}
        <div
          ref={cardsContainerRef}
          id="engagements-desktop-grid"
          className="hidden lg:grid lg:grid-cols-3 gap-6 xl:gap-8 items-stretch w-full"
        >
          {ENGAGEMENTS_DATA.map((item) => (
            <EngagementCard
              key={item.number}
              data={item}
              billingMode={billingMode}
              onExplore={onExploreEngagement}
              onSeeMoreServices={onSeeMoreServices}
            />
          ))}
        </div>

        {/* Mobile & Tablet Layout: Contained Horizontally Arranged Snap Carousel (< lg) */}
        <div id="engagements-mobile-container" className="lg:hidden w-full relative">
          <div
            ref={carouselRef}
            id="engagements-mobile-carousel"
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none px-6 sm:px-10 pb-4 pt-2 gap-4 sm:gap-6 -mx-6 sm:-mx-10"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {ENGAGEMENTS_DATA.map((item, index) => (
              <div
                key={item.number}
                className="w-[84vw] sm:w-[65vw] max-w-[380px] flex-shrink-0 snap-center transition-all duration-300"
              >
                <EngagementCard
                  data={item}
                  billingMode={billingMode}
                  isActive={activeMobileIndex === index}
                  onExplore={onExploreEngagement}
                  onSeeMoreServices={onSeeMoreServices}
                  className={
                    activeMobileIndex === index
                      ? 'scale-100 opacity-100'
                      : 'scale-[0.98] opacity-80'
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {/* Final Section CTA */}
        <div
          id="engagements-cta-wrapper"
          className="mt-14 sm:mt-16 md:mt-20 pt-8 sm:pt-10 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
        >
          <p className="text-xs sm:text-sm text-[#71717a] max-w-lg font-normal leading-relaxed">
            Full service deliverables, monthly allocations, and bespoke engagement terms are revealed within our complete engagement guide.
          </p>

          <button
            id="engagements-explore-all-btn"
            type="button"
            onClick={handleExploreAll}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-xs sm:text-sm uppercase tracking-wider text-[#f5f5f7] border border-white/10 hover:border-white/30 hover:bg-white/[0.04] transition-all duration-300 cursor-pointer group flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A0A9D]"
          >
            <span>Explore all engagements</span>
            <ArrowRight className="w-4 h-4 text-[#8A0A9D] group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
          </button>
        </div>
      </div>
    </section>
  );
};
