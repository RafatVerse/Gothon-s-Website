import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { EngagementCard, EngagementData } from '../components/engagements/EngagementCard';

gsap.registerPlugin(ScrollTrigger);

export const ENGAGEMENTS_DATA: EngagementData[] = [
  {
    number: '01',
    name: 'STARTER',
    positioning: 'For businesses beginning their digital journey.',
  },
  {
    number: '02',
    name: 'GROWTH',
    positioning: 'For businesses ready to scale.',
  },
  {
    number: '03',
    name: 'ENTERPRISE',
    positioning: 'For comprehensive digital growth solutions.',
  },
];

interface EngagementsSectionProps {
  onExploreEngagement?: (tier: string) => void;
}

export const EngagementsSection: React.FC<EngagementsSectionProps> = ({
  onExploreEngagement,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const supportingRef = useRef<HTMLParagraphElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const [activeMobileIndex, setActiveMobileIndex] = useState(1); // Default to GROWTH (index 1) on mobile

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
      {/* Subtle atmospheric ambient glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[550px] h-[350px] bg-[#7c5cfc]/[0.025] blur-[120px] rounded-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto flex flex-col">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16 md:mb-20">
          <div className="flex items-center gap-3 text-xs tracking-widest uppercase font-mono text-[#7c5cfc] mb-3 sm:mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc]" />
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
              onExplore={onExploreEngagement}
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
                className="w-[82vw] sm:w-[65vw] max-w-[360px] flex-shrink-0 snap-center transition-all duration-300"
              >
                <EngagementCard
                  data={item}
                  isActive={activeMobileIndex === index}
                  onExplore={onExploreEngagement}
                  className={
                    activeMobileIndex === index
                      ? 'scale-100 opacity-100'
                      : 'scale-[0.98] opacity-75'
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
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-xs sm:text-sm uppercase tracking-wider text-[#f5f5f7] border border-white/10 hover:border-white/30 hover:bg-white/[0.04] transition-all duration-300 cursor-pointer group flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc]"
          >
            <span>Explore all engagements</span>
            <ArrowRight className="w-4 h-4 text-[#7c5cfc] group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
          </button>
        </div>
      </div>
    </section>
  );
};
