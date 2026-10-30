import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { AboutHeroVisual } from '../components/about/AboutHeroVisual';
import { AboutNameMeaningVisual } from '../components/about/AboutNameMeaningVisual';

gsap.registerPlugin(ScrollTrigger);

interface AboutPageProps {
  onNavigateHome: () => void;
  onNavigateContact: () => void;
  onNavigateAdmin?: () => void;
  onExploreServices?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigateHome,
  onNavigateContact,
  onNavigateAdmin,
  onExploreServices,
}) => {
  // Page refs for orchestrated entrance
  const heroEyebrowRef = useRef<HTMLDivElement>(null);
  const heroHeadingRef = useRef<HTMLHeadingElement>(null);
  const heroPara1Ref = useRef<HTMLParagraphElement>(null);
  const heroPara2Ref = useRef<HTMLParagraphElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);

  // Set document title
  useEffect(() => {
    const originalTitle = document.title;
    document.title = 'About Gothon — Creative Strategy, Intentional Design & Growth';
    window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      document.title = originalTitle;
    };
  }, []);

  // Hero Section entrance reveal
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Eyebrow reveals
      if (heroEyebrowRef.current) {
        tl.fromTo(
          heroEyebrowRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6 }
        );
      }

      // 2. Heading reveals
      if (heroHeadingRef.current) {
        tl.fromTo(
          heroHeadingRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.85 },
          '-=0.35'
        );
      }

      // 3. Supporting text follows
      const paragraphs = [heroPara1Ref.current, heroPara2Ref.current];
      tl.fromTo(
        paragraphs,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.16,
          ease: 'power2.out',
        },
        '-=0.45'
      );

      // 4. CTA appears last
      if (heroCtaRef.current) {
        tl.fromTo(
          heroCtaRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          '-=0.3'
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Confirmed services from the founder's source note
  const servicesList = [
    { number: '01', name: 'Graphic Design' },
    { number: '02', name: 'Video Editing & AI-Generated Video' },
    { number: '03', name: 'Social Media Management' },
    { number: '04', name: 'Lead Generation' },
    { number: '05', name: 'Website Creation' },
    { number: '06', name: 'AI Automation' },
  ];

  const handleServicesClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onExploreServices) {
      onExploreServices();
    } else {
      onNavigateHome();
      setTimeout(() => {
        const servicesEl = document.getElementById('services');
        if (servicesEl) {
          servicesEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#7c5cfc]/30 selection:text-white">
      {/* Universal Navigation */}
      <Navigation
        onContactClick={onNavigateContact}
        onNavigateHome={onNavigateHome}
        onNavigateContact={onNavigateContact}
      />

      <main id="main-content" className="relative w-full">
        {/* =====================================================================
            01 — HERO / WHO WE ARE
            ===================================================================== */}
        <section
          id="about-hero"
          className="relative w-full min-h-[90vh] pt-32 sm:pt-36 md:pt-40 lg:pt-44 pb-20 sm:pb-24 lg:pb-32 px-6 sm:px-10 lg:px-16 flex items-center border-b border-white/[0.04]"
        >
          {/* Subtle Ambient Atmosphere */}
          <div
            aria-hidden="true"
            className="absolute top-1/3 right-1/4 w-[480px] h-[480px] bg-[#7c5cfc]/[0.06] blur-[150px] rounded-full pointer-events-none"
          />

          <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Typography & Story Hook */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Eyebrow */}
              <div
                ref={heroEyebrowRef}
                id="about-hero-eyebrow"
                className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-6 sm:mb-8"
              >
                <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
                <span>ABOUT GOTHON</span>
              </div>

              {/* Main Heading (H1) */}
              <h1
                ref={heroHeadingRef}
                id="about-hero-heading"
                className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.85rem] font-bold tracking-[-0.03em] leading-[1.12] text-[#f5f5f7]"
              >
                Built for businesses that want to look — and perform — like a premium brand.
              </h1>

              {/* Supporting Text */}
              <div className="mt-8 sm:mt-10 space-y-5 max-w-xl">
                <p
                  ref={heroPara1Ref}
                  id="about-hero-para-1"
                  className="text-base sm:text-lg md:text-[1.12rem] text-[#f5f5f7] font-normal leading-[1.65]"
                >
                  Gothon is a full-service creative and marketing team built for businesses that care about how they look, how they perform, and where they&apos;re going.
                </p>

                <p
                  ref={heroPara2Ref}
                  id="about-hero-para-2"
                  className="text-sm sm:text-base text-[#9496a4] font-normal leading-relaxed"
                >
                  We started as a small group of people who cared more about doing great work than cutting corners — and that&apos;s still what drives us today.
                </p>
              </div>

              {/* Hero CTA */}
              <div ref={heroCtaRef} className="mt-9 sm:mt-11">
                <button
                  type="button"
                  id="about-hero-cta"
                  onClick={onNavigateContact}
                  className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#7c5cfc]/60 text-sm sm:text-base font-semibold text-[#f5f5f7] hover:text-white transition-all duration-300 cursor-pointer shadow-lg shadow-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc]"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowRight className="w-4 h-4 text-[#7c5cfc] group-hover:translate-x-1 transition-transform duration-300" />
                </button>
              </div>
            </div>

            {/* Right Column: Hero Visual (Ascending Architectural Structure) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
              <AboutHeroVisual />
            </div>
          </div>
        </section>

        {/* =====================================================================
            02 — OUR STORY / PHILOSOPHY (Deliberately Calmer Editorial Reading)
            ===================================================================== */}
        <section
          id="our-story"
          className="relative w-full py-24 sm:py-32 md:py-36 px-6 sm:px-10 lg:px-16 border-b border-white/[0.04] overflow-hidden"
        >
          {/* Subtle atmospheric ambient glow */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 -left-24 w-[500px] h-[500px] bg-[#7c5cfc]/[0.045] blur-[150px] rounded-full pointer-events-none"
          />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Eyebrow */}
            <div className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-6 sm:mb-8">
              <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
              <span>OUR STORY</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left Column: Heading & Large Typographic Statement */}
              <div className="lg:col-span-6 space-y-6">
                <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-tight text-[#f5f5f7] leading-tight">
                  Small Team. Serious Work.
                </h2>
                <div className="pt-4 sm:pt-6">
                  <p className="text-2xl sm:text-3xl lg:text-[2.25rem] font-medium tracking-tight text-[#c4b5fd] leading-[1.25] italic">
                    &ldquo;Great work starts with care.&rdquo;
                  </p>
                </div>
              </div>

              {/* Right Column: Editorial Narrative & Subtle Architectural Rule */}
              <div className="lg:col-span-6 lg:pl-6 border-l-0 lg:border-l border-white/[0.08] flex flex-col justify-center space-y-6">
                <p className="text-base sm:text-lg text-[#f5f5f7] font-normal leading-[1.75]">
                  We started as a small group of people who cared more about doing great work than cutting corners — and that&apos;s still what drives us today.
                </p>

                <p className="text-base sm:text-lg text-[#9496a4] font-normal leading-[1.75]">
                  Gothon is built around a simple belief: good work should be intentional, useful, and made with care.
                </p>

                {/* Subtle minimal geometric detail echoing discipline */}
                <div className="pt-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7c5cfc]" />
                  <span className="w-8 h-[1px] bg-white/10" />
                  <span className="text-xs uppercase tracking-widest text-[#71717a] font-mono">
                    Intentional Practice
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            03 — WHAT THE NAME MEANS (Core Visual Storytelling Section)
            ===================================================================== */}
        <section
          id="what-the-name-means"
          className="relative w-full py-24 sm:py-32 md:py-40 px-6 sm:px-10 lg:px-16 border-b border-white/[0.04] overflow-hidden"
        >
          {/* Ambient Studio Lighting */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[540px] h-[540px] bg-[#7c5cfc]/[0.05] blur-[160px] rounded-full pointer-events-none"
          />

          <div className="max-w-7xl mx-auto">
            {/* Section Header */}
            <div className="max-w-3xl mb-14 sm:mb-18 lg:mb-20">
              <div className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-5 sm:mb-6">
                <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
                <span>WHAT THE NAME MEANS</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#f5f5f7] leading-tight mb-6">
                Every Move Has a Purpose.
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-[#9496a4] font-normal leading-relaxed">
                Our branding isn&apos;t just decoration. It reflects the idea at the core of everything we do: growth isn&apos;t luck, it&apos;s strategy.
              </p>
            </div>

            {/* Grid: 3 Editorial Pillars on Left, Dedicated Artwork on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Pillars (7 cols) */}
              <div className="lg:col-span-7 space-y-10 sm:space-y-12">
                {/* 01 — EVERY MOVE */}
                <div className="group relative pl-6 sm:pl-8 border-l border-white/[0.08] hover:border-[#7c5cfc] transition-colors duration-300">
                  <div className="text-xs uppercase tracking-[0.2em] font-mono text-[#7c5cfc] font-semibold mb-2">
                    01 — EVERY MOVE
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#f5f5f7] mb-2.5">
                    Chess represents deliberate decisions.
                  </h3>
                  <p className="text-sm sm:text-base text-[#9496a4] leading-relaxed">
                    Every move should have a reason behind it.
                  </p>
                </div>

                {/* 02 — EVERY STEP */}
                <div className="group relative pl-6 sm:pl-8 border-l border-white/[0.08] hover:border-[#7c5cfc] transition-colors duration-300">
                  <div className="text-xs uppercase tracking-[0.2em] font-mono text-[#7c5cfc] font-semibold mb-2">
                    02 — EVERY STEP
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#f5f5f7] mb-2.5">
                    Ascending structures represent progress.
                  </h3>
                  <p className="text-sm sm:text-base text-[#9496a4] leading-relaxed">
                    Every step builds on the one before it.
                  </p>
                </div>

                {/* 03 — MAKE IT COUNT */}
                <div className="group relative pl-6 sm:pl-8 border-l border-white/[0.08] hover:border-[#38bdf8] transition-colors duration-300">
                  <div className="text-xs uppercase tracking-[0.2em] font-mono text-[#38bdf8] font-semibold mb-2">
                    03 — MAKE IT COUNT
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#f5f5f7] mb-2.5">
                    Growth represents direction.
                  </h3>
                  <p className="text-sm sm:text-base text-[#9496a4] leading-relaxed">
                    The goal isn&apos;t movement for the sake of movement — it&apos;s making the next move count.
                  </p>
                </div>

                {/* Conclusion Line */}
                <div className="pt-2">
                  <p className="text-base sm:text-lg font-medium text-[#c4b5fd]">
                    We help brands make their next move count.
                  </p>
                </div>
              </div>

              {/* Dedicated Artwork (5 cols) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
                <AboutNameMeaningVisual />
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            04 — WHAT WE DO (Clean Editorial List)
            ===================================================================== */}
        <section
          id="what-we-do"
          className="relative w-full py-24 sm:py-32 md:py-36 px-6 sm:px-10 lg:px-16 border-b border-white/[0.04] overflow-hidden"
        >
          {/* Subtle atmospheric ambient glow */}
          <div
            aria-hidden="true"
            className="absolute top-1/3 -right-24 w-[480px] h-[480px] bg-[#5b2bb5]/[0.04] blur-[140px] rounded-full pointer-events-none"
          />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Section Header */}
            <div className="max-w-3xl mb-12 sm:mb-16">
              <div className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-5 sm:mb-6">
                <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
                <span>WHAT WE DO</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#f5f5f7] leading-tight mb-6">
                Creative Work. Strategic Thinking. Modern Technology.
              </h2>
              <p className="text-base sm:text-lg text-[#9496a4] font-normal leading-relaxed">
                Gothon is a full-service creative and marketing team for businesses that want to look as premium as they perform.
              </p>
            </div>

            {/* Editorial Service Rows */}
            <div className="border-t border-white/[0.08] divide-y divide-white/[0.06]">
              {servicesList.map((service) => (
                <div
                  key={service.number}
                  className="group py-6 sm:py-7 flex items-center justify-between transition-all duration-300 hover:pl-3 cursor-default"
                >
                  <div className="flex items-center gap-5 sm:gap-8">
                    <span className="font-mono text-xs sm:text-sm text-[#71717a] group-hover:text-[#7c5cfc] transition-colors duration-200">
                      {service.number}
                    </span>
                    <span className="text-lg sm:text-xl md:text-2xl font-medium text-[#f5f5f7] group-hover:text-white transition-colors duration-200">
                      {service.name}
                    </span>
                  </div>

                  {/* Refined directional indicator */}
                  <div className="flex items-center text-[#71717a] group-hover:text-[#7c5cfc] transition-colors duration-200">
                    <span className="w-0 group-hover:w-4 h-[1px] bg-[#7c5cfc] transition-all duration-300 mr-1 hidden sm:inline-block" />
                    <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 transform transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              ))}
            </div>

            {/* Subtle Services CTA */}
            <div className="mt-10 sm:mt-12">
              <a
                href="#services"
                onClick={handleServicesClick}
                className="group inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#f5f5f7] hover:text-[#7c5cfc] transition-colors duration-200"
              >
                <span>Explore Our Services</span>
                <span className="text-base transform transition-transform duration-300 group-hover:translate-x-1 text-[#7c5cfc]">
                  →
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* =====================================================================
            05 — WHO'S BEHIND IT (Human & Calm Section)
            ===================================================================== */}
        <section
          id="whos-behind-it"
          className="relative w-full py-24 sm:py-32 md:py-36 px-6 sm:px-10 lg:px-16 border-b border-white/[0.04] overflow-hidden"
        >
          <div className="max-w-7xl mx-auto">
            {/* Section Header */}
            <div className="max-w-3xl mb-12 sm:mb-16">
              <div className="flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-5 sm:mb-6">
                <span className="w-5 h-[1px] bg-[#7c5cfc]/60" />
                <span>WHO&apos;S BEHIND IT</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#f5f5f7] leading-tight">
                A Small Team Building Something Real.
              </h2>
            </div>

            {/* Two Column Human Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              {/* Left Column: Large Typographic Statement */}
              <div className="lg:col-span-6">
                <div className="space-y-2">
                  <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight">
                    Different skills.
                  </p>
                  <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#7c5cfc] tracking-tight leading-tight">
                    One direction.
                  </p>
                </div>

                {/* Minimal abstract connection geometry */}
                <div className="mt-8 flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-white/20" />
                  <span className="w-12 h-[1px] bg-gradient-to-r from-white/20 to-[#7c5cfc]" />
                  <span className="w-3 h-3 rounded-full bg-[#7c5cfc]" />
                  <span className="w-12 h-[1px] bg-gradient-to-r from-[#7c5cfc] to-[#38bdf8]" />
                  <span className="w-3 h-3 rounded-full bg-[#38bdf8]" />
                </div>
              </div>

              {/* Right Column: Founder's Honest Note */}
              <div className="lg:col-span-6 space-y-6 lg:pl-6 border-l-0 lg:border-l border-white/[0.08]">
                <p className="text-base sm:text-lg text-[#f5f5f7] font-normal leading-[1.75]">
                  Gothon is run by a small, close-knit team who show up because they want to, not because they have to.
                </p>
                <p className="text-base sm:text-lg text-[#9496a4] font-normal leading-[1.75]">
                  Designers, editors, and strategists building something real, one client at a time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            06 — THE NEXT MOVE IS YOURS (Closing Section / Completion)
            ===================================================================== */}
        <section
          id="the-next-move-is-yours"
          className="relative w-full py-28 sm:py-36 md:py-44 px-6 sm:px-10 lg:px-16 overflow-hidden"
        >
          {/* Restrained Central Ambient Radiance */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-b from-[#7c5cfc]/[0.08] to-transparent blur-[140px] pointer-events-none"
          />

          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center space-x-3 text-xs tracking-[0.25em] uppercase text-[#7c5cfc] font-medium mb-6">
              <span className="w-4 h-[1px] bg-[#7c5cfc]/60" />
              <span>THE NEXT MOVE IS YOURS</span>
              <span className="w-4 h-[1px] bg-[#7c5cfc]/60" />
            </div>

            {/* Heading */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#f5f5f7] leading-[1.12] mb-8">
              The Next Move Is Yours.
            </h2>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg md:text-xl text-[#9496a4] font-normal leading-relaxed max-w-2xl mx-auto mb-10 sm:mb-12">
              Whether you&apos;re a café trying to fill more tables or a brand ready to finally look the part — Gothon is here to help you plan it, design it, and grow it.
            </p>

            {/* Primary Action Button */}
            <button
              type="button"
              id="about-final-cta"
              onClick={onNavigateContact}
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 hover:border-[#7c5cfc] text-base font-semibold text-[#f5f5f7] hover:text-white transition-all duration-300 cursor-pointer shadow-xl shadow-black/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="w-4 h-4 text-[#7c5cfc] group-hover:translate-x-1.5 transition-transform duration-300" />
            </button>

            {/* Subtle Ascending Step Motif bringing visual sense of completion */}
            <div
              aria-hidden="true"
              className="mt-14 sm:mt-16 flex items-end justify-center gap-1.5 opacity-30 select-none"
            >
              <div className="w-1.5 h-2 rounded-t-sm bg-white" />
              <div className="w-1.5 h-4 rounded-t-sm bg-[#7c5cfc]" />
              <div className="w-1.5 h-6 rounded-t-sm bg-[#7c5cfc]" />
              <div className="w-1.5 h-9 rounded-t-sm bg-[#38bdf8]" />
            </div>
          </div>
        </section>

        {/* =====================================================================
            07 — EXISTING UNIVERSAL FOOTER
            ===================================================================== */}
        <Footer
          onNavigateHome={onNavigateHome}
          onNavigateContact={onNavigateContact}
          onNavigateAdmin={onNavigateAdmin}
        />
      </main>
    </div>
  );
};
