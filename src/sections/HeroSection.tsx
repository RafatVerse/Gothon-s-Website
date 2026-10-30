import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { GothonLogo } from '../components/GothonLogo';
import { SilkShaderCanvas } from '../components/SilkShaderCanvas';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onContactClick?: () => void;
  onExploreServices?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onContactClick,
  onExploreServices,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroPinRef = useRef<HTMLDivElement>(null);

  // Background layers
  const gridBackgroundRef = useRef<HTMLDivElement>(null);
  const ambientHaloRef = useRef<HTMLDivElement>(null);
  const desktopVisualFrameRef = useRef<HTMLDivElement>(null);

  // Content layers
  const logoWrapperRef = useRef<HTMLDivElement>(null);
  const initialLayerRef = useRef<HTMLDivElement>(null);
  const storyLayer1Ref = useRef<HTMLDivElement>(null);
  const storyLayer2Ref = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // Active milestone for indicator
  const [activeMilestone, setActiveMilestone] = useState<number>(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // Hardware-accelerate transforms
      gsap.set(
        [
          gridBackgroundRef.current,
          ambientHaloRef.current,
          desktopVisualFrameRef.current,
          logoWrapperRef.current,
          initialLayerRef.current,
          storyLayer1Ref.current,
          storyLayer2Ref.current,
        ],
        { force3D: true }
      );

      // Create high-performance scroll-controlled storytelling timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=200%',
          pin: heroPinRef.current,
          scrub: 0.35,
          anticipatePin: 1,
          fastScrollEnd: true,
          preventOverlaps: true,
          snap: {
            snapTo: [0, 0.5, 1],
            duration: { min: 0.25, max: 0.45 },
            delay: 0.04,
            ease: 'power2.out',
            inertia: false,
          },
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.28) {
              setActiveMilestone(0);
            } else if (p < 0.72) {
              setActiveMilestone(1);
            } else {
              setActiveMilestone(2);
            }
          },
        },
      });

      // ----------------------------------------------------
      // CONTINUOUS PARALLAX DEPTH DRIVERS
      // ----------------------------------------------------

      // Depth Plane 1: Coordinate grid drift
      tl.to(
        gridBackgroundRef.current,
        {
          yPercent: -15,
          ease: 'none',
          duration: 2.0,
        },
        0
      );

      // Depth Plane 2: Ambient purple atmospheric halo
      tl.to(
        ambientHaloRef.current,
        {
          yPercent: -20,
          scale: 1.5,
          opacity: 0.8,
          ease: 'power1.inOut',
          duration: 2.0,
        },
        0
      );

      // Depth Plane 3: Right-side WebGL visual subtle float
      tl.to(
        desktopVisualFrameRef.current,
        {
          yPercent: -8,
          scale: 1.03,
          ease: 'power1.inOut',
          duration: 2.0,
        },
        0
      );

      // Fade out scroll indicator immediately on first scroll
      tl.to(
        scrollCueRef.current,
        {
          opacity: 0,
          y: 15,
          ease: 'power1.out',
          duration: 0.25,
        },
        0
      );

      // ----------------------------------------------------
      // STAGE 0 -> STAGE 1 TRANSITION
      // (Initial layer exits completely before Layer 1 enters)
      // ----------------------------------------------------

      // Logo gently elevates to anchor the narrative space
      tl.to(
        logoWrapperRef.current,
        {
          y: -28,
          scale: 0.88,
          ease: 'power2.inOut',
          duration: 0.6,
        },
        0.2
      );

      // Initial Headline ("We Build Brands. We Drive Growth.") exits
      tl.to(
        initialLayerRef.current,
        {
          y: -30,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.35,
        },
        0.25
      );

      // Story Layer 1 enters ("Brands that command authority...")
      tl.fromTo(
        storyLayer1Ref.current,
        {
          y: 35,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          duration: 0.35,
        },
        0.7
      );

      // ----------------------------------------------------
      // STAGE 1 -> STAGE 2 TRANSITION
      // (Story Layer 1 exits completely before Layer 2 enters)
      // ----------------------------------------------------

      tl.to(
        storyLayer1Ref.current,
        {
          y: -30,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.35,
        },
        1.25
      );

      // Story Layer 2 enters ("Crafting the extraordinary...")
      tl.fromTo(
        storyLayer2Ref.current,
        {
          y: 35,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          duration: 0.35,
        },
        1.7
      );

      // ----------------------------------------------------
      // SEAMLESS TRANSITION SNAP INTO ABOUT SECTION
      // ----------------------------------------------------
      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        ScrollTrigger.create({
          trigger: aboutEl,
          start: 'top bottom',
          end: 'top top',
          snap: {
            snapTo: (value, self) => {
              if (self && self.direction > 0) {
                return value > 0.08 ? 1 : 0;
              } else if (self && self.direction < 0) {
                return value < 0.92 ? 0 : 1;
              }
              return value > 0.3 ? 1 : 0;
            },
            duration: { min: 0.25, max: 0.45 },
            delay: 0.04,
            ease: 'power2.out',
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      id="hero-scroll-container"
      className="relative w-full bg-[#08080a] text-[#f5f5f7]"
    >
      {/* Pinned Hero Viewport Canvas */}
      <div
        ref={heroPinRef}
        id="hero-pinned-stage"
        className="relative w-full h-screen min-h-[640px] flex items-center justify-center overflow-hidden px-5 sm:px-8 lg:px-12 xl:px-16"
      >
        {/* Parallax Background Plane: Fine Architectural Coordinate Grid */}
        <div
          ref={gridBackgroundRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.035] will-change-transform"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)`,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ambient Top-Left Depth Glow */}
        <div
          aria-hidden="true"
          className="absolute top-1/4 -left-20 w-[420px] h-[420px] rounded-full bg-[#7c5cfc]/[0.05] blur-[140px] pointer-events-none"
        />

        {/* Parallax Depth Plane: Ambient Purple Aura Behind Visual */}
        <div
          ref={ambientHaloRef}
          aria-hidden="true"
          className="absolute right-10 lg:right-1/4 top-1/2 -translate-y-1/2 pointer-events-none w-[520px] h-[520px] md:w-[680px] md:h-[680px] rounded-full bg-[#7c5cfc]/[0.08] blur-[150px] will-change-transform"
        />

        {/* =========================================================================
            MOBILE WEBGL BACKGROUND (Active on screens < 1024px)
            Soft, non-intrusive, subtle opacity with dark vignette for crisp text contrast
            ========================================================================= */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-35"
        >
          <SilkShaderCanvas
            className="w-full h-full"
            intensity={0.4}
            speed={0.1}
            isMobile={true}
          />
          {/* Radial gradient mask to guarantee WCAG AAA text legibility on phones */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(8,8,10,0.6) 0%, rgba(8,8,10,0.95) 85%)',
            }}
          />
        </div>

        {/* Right-Edge Parallax Milestone Tracker on Desktop */}
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col space-y-5 z-20 pointer-events-none"
        >
          {[
            { label: '01 / IDENTITY', idx: 0 },
            { label: '02 / VELOCITY', idx: 1 },
            { label: '03 / MASTERY', idx: 2 },
          ].map((item) => (
            <div
              key={item.idx}
              className="flex items-center space-x-3 transition-all duration-300"
            >
              <div
                className={`h-[2px] transition-all duration-300 ${
                  activeMilestone === item.idx
                    ? 'w-6 bg-[#7c5cfc]'
                    : 'w-2 bg-white/20'
                }`}
              />
              <span
                className={`text-[10px] tracking-[0.2em] font-mono font-medium transition-colors duration-300 ${
                  activeMilestone === item.idx
                    ? 'text-white'
                    : 'text-white/30'
                }`}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* =========================================================================
            RESPONSIVE HERO COMPOSITION:
            - Desktop (lg:): 2-Column Asymmetric Grid:
              * Left: Left-aligned Brand, Headlines, Story layers & CTA buttons
              * Right: Immersive WebGL Silk Shader Visual
            - Mobile (< lg): Centered Single-Column with Subtle WebGL Background
            ========================================================================= */}
        <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
          
          {/* ─────────────────────────────────────────────────────────────
              LEFT COLUMN: Brand, Typography & Story Content
              Aligned left on Desktop, Centered on Mobile
              ───────────────────────────────────────────────────────────── */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left w-full">
            
            {/* Practice Marker / Eyebrow (Desktop) */}
            <div className="hidden lg:inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[11px] font-mono text-[#a1a1aa] tracking-wider uppercase mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc] animate-pulse" />
              <span>Independent Creative Studio</span>
            </div>

            {/* Gothon Logo (Left on desktop, centered on mobile) */}
            <div
              ref={logoWrapperRef}
              id="hero-logo-container"
              className="mb-6 sm:mb-8 md:mb-10 flex items-center justify-center lg:justify-start will-change-transform"
            >
              <GothonLogo className="w-48 sm:w-64 md:w-72 lg:w-80 xl:w-96 h-auto drop-shadow-2xl" />
            </div>

            {/* Story Messaging Slot */}
            <div className="relative w-full min-h-[240px] sm:min-h-[260px] md:min-h-[280px] lg:min-h-[300px] flex items-center justify-center lg:justify-start">
              
              {/* Milestone 0: Initial Headline & CTAs */}
              <div
                ref={initialLayerRef}
                id="hero-initial-layer"
                className="w-full flex flex-col items-center lg:items-start will-change-transform will-change-opacity"
              >
                <h1
                  id="hero-main-headline"
                  className="text-3xl sm:text-5xl md:text-6xl lg:text-[3.25rem] xl:text-[3.75rem] font-bold tracking-tight leading-[1.08] uppercase"
                >
                  <span className="block text-[#f5f5f7]">
                    We Build Brands.
                  </span>
                  <span className="block text-[#9496a4] mt-1 sm:mt-1.5">
                    We Drive Growth.
                  </span>
                </h1>

                <p
                  id="hero-supporting-copy"
                  className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-[#9496a4] max-w-lg lg:max-w-xl font-normal leading-relaxed tracking-normal"
                >
                  Shaping culture-defining identities and high-velocity digital ecosystems for ambitious category leaders.
                </p>

                {/* Primary CTA Row */}
                <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onContactClick}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#7c5cfc] hover:bg-[#6c48f2] active:bg-[#5b36e8] text-white font-medium text-xs sm:text-sm tracking-wide transition-all duration-300 shadow-lg shadow-[#7c5cfc]/25 hover:shadow-[#7c5cfc]/40 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <span>Initiate Project</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onExploreServices) {
                        onExploreServices();
                      } else {
                        const servicesEl = document.getElementById('services');
                        if (servicesEl) servicesEl.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#7c5cfc]/50 text-[#f5f5f7] hover:text-white text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <span>Explore Practice</span>
                  </button>
                </div>
              </div>

              {/* Milestone 1: Strategic Velocity */}
              <div
                ref={storyLayer1Ref}
                id="hero-transformation-layer-1"
                className="absolute inset-0 w-full flex flex-col items-center lg:items-start justify-center pointer-events-none opacity-0 will-change-transform will-change-opacity"
              >
                <div className="text-xs uppercase tracking-[0.3em] text-[#7c5cfc] font-mono font-medium mb-3 sm:mb-4">
                  Strategic Velocity
                </div>
                <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-[2.75rem] font-bold tracking-tight uppercase max-w-xl leading-[1.12] text-[#f5f5f7]">
                  Brands that command authority. Growth that redefines categories.
                </h2>
                <p className="mt-4 sm:mt-5 text-xs sm:text-sm md:text-base text-[#9496a4] max-w-lg font-normal leading-relaxed">
                  We eliminate the divide between provocative brand strategy and commercial execution.
                </p>
              </div>

              {/* Milestone 2: Creative Mastery */}
              <div
                ref={storyLayer2Ref}
                id="hero-transformation-layer-2"
                className="absolute inset-0 w-full flex flex-col items-center lg:items-start justify-center pointer-events-none opacity-0 will-change-transform will-change-opacity"
              >
                <div className="text-xs uppercase tracking-[0.3em] text-[#9496a4] font-mono font-medium mb-3 sm:mb-4">
                  Creative Mastery
                </div>
                <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-[2.75rem] font-bold tracking-tight uppercase max-w-xl leading-[1.12] text-[#f5f5f7]">
                  Crafting the extraordinary for modern visionaries.
                </h2>
                <p className="mt-4 sm:mt-5 text-xs sm:text-sm md:text-base text-[#9496a4] max-w-lg font-normal leading-relaxed">
                  Every touchpoint engineered with mathematical discipline and uncompromising visual art direction.
                </p>
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              RIGHT COLUMN: Desktop WebGL Visual Focus
              Active on Desktop (lg:), seamlessly integrated into composition
              ───────────────────────────────────────────────────────────── */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-6 relative w-full h-[520px] xl:h-[580px] items-center justify-center">
            {/* Visual Frame */}
            <div
              ref={desktopVisualFrameRef}
              className="relative w-full h-full rounded-[32px] overflow-hidden border border-white/[0.08] bg-[#090610] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] will-change-transform group"
            >
              {/* Running WebGL Silk Shader Component */}
              <SilkShaderCanvas
                className="w-full h-full"
                intensity={1.0}
                speed={0.14}
                isMobile={false}
              />

              {/* Organic Soft Edge Mask so visual breathes naturally */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, transparent 55%, rgba(9,6,16,0.55) 85%, rgba(9,6,16,0.9) 100%)',
                }}
              />

              {/* Top-Right Ambient Specular Highlight */}
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#c4b5fd] tracking-widest uppercase pointer-events-none select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc] animate-pulse" />
                <span>LATENT SILK // WEBGL</span>
              </div>

              {/* Bottom-Left Telemetry Tag */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/[0.07] text-[10px] font-mono text-[#71717a] tracking-wider pointer-events-none select-none">
                <span>FLUID DISPLACEMENT MESH</span>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Scroll Cue */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2 pointer-events-none opacity-40 will-change-transform will-change-opacity"
        >
          <span className="text-[10px] tracking-[0.25em] uppercase font-mono text-[#9496a4]">
            Scroll to explore
          </span>
          <div className="w-[1px] h-6 bg-gradient-to-b from-white/30 to-transparent animate-pulse" />
        </div>
      </div>
    </div>
  );
};
