import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { GothonLogo } from '../components/GothonLogo';
import { DarkVeil } from '../components/DarkVeil';
import { MagneticButton } from '../components/MagneticButton';
import { HeroAnimatedCanvas } from '../components/HeroAnimatedCanvas';
import { GlowingBlobs } from '../components/GlowingBlobs';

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
      const isDesktop = window.innerWidth >= 1024;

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
        {
          force3D: true,
          transformOrigin: isDesktop ? 'left center' : 'center center',
        }
      );

      // High-performance scroll-controlled storytelling timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=200%',
          pin: heroPinRef.current,
          pinSpacing: true,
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
          scale: 1.4,
          opacity: 0.75,
          ease: 'power1.inOut',
          duration: 2.0,
        },
        0
      );

      // Depth Plane 3: Right-side DarkVeil visual subtle float
      tl.to(
        desktopVisualFrameRef.current,
        {
          yPercent: -6,
          scale: 1.02,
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

      // Logo gently elevates while maintaining clean left alignment on desktop
      tl.to(
        logoWrapperRef.current,
        {
          y: -22,
          scale: 0.92,
          ease: 'power2.inOut',
          duration: 0.6,
        },
        0.2
      );

      // Initial Headline ("We Build Brands. We Drive Growth.") exits
      tl.to(
        initialLayerRef.current,
        {
          y: -26,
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
          y: 30,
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
          y: -26,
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
          y: 30,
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
      // SEAMLESS 60FPS TRANSITION SNAP INTO ABOUT SECTION
      // (When storytelling finishes, scrolling snaps & slides up About section)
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
                return value > 0.04 ? 1 : 0;
              } else if (self && self.direction < 0) {
                return value < 0.96 ? 0 : 1;
              }
              return value > 0.5 ? 1 : 0;
            },
            duration: { min: 0.35, max: 0.55 },
            delay: 0.02,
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
      {/* 
        Fixed Background Canvas:
        Stays locked in the background at z-0.
        It does not scroll up; it stands still.
        When Section 2 (#about) slides up, its solid background (z-20)
        overlaps on top of this canvas, cleanly covering it.
      */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <HeroAnimatedCanvas className="w-full h-full" intensity={1.15} />
      </div>

      {/* Pinned Hero Viewport Stage */}
      <div
        ref={heroPinRef}
        id="hero-pinned-stage"
        className="relative w-full h-screen min-h-[580px] max-h-[1080px] flex items-center justify-center overflow-hidden px-4 sm:px-8 lg:px-12 xl:px-16 z-10"
      >
        <GlowingBlobs variant="hero" />

        {/* Parallax Background Plane: Fine Architectural Coordinate Grid */}
        <div
          ref={gridBackgroundRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.025] will-change-transform z-0"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)`,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ambient Top-Left Depth Glow with #8A0A9D & #4C0560 */}
        <div
          aria-hidden="true"
          className="absolute top-1/4 -left-20 w-[440px] h-[440px] rounded-full pointer-events-none z-0 animate-blob-1"
          style={{
            background:
              'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.18) 0%, rgba(76, 5, 96, 0.12) 50%, transparent 72%)',
            filter: 'blur(130px)',
          }}
        />

        {/* Parallax Depth Plane: Ambient Purple Aura Behind Visual */}
        <div
          ref={ambientHaloRef}
          aria-hidden="true"
          className="absolute right-10 lg:right-1/4 top-1/2 -translate-y-1/2 pointer-events-none w-[520px] h-[520px] md:w-[650px] md:h-[650px] rounded-full will-change-transform z-0 animate-blob-2"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.20) 0%, rgba(76, 5, 96, 0.14) 48%, transparent 70%)',
            filter: 'blur(150px)',
          }}
        />

        {/* Right-Edge Parallax Milestone Tracker on Desktop */}
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col space-y-4 z-20 pointer-events-none"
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
                    ? 'w-6 bg-[#8A0A9D]'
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
              * Left: Left-aligned Logo, Headlines, Story layers & CTA buttons
              * Right: Immersive WebGL <DarkVeil /> Component
              * Mobile (< lg): Centered Single-Column with Subtle WebGL Background
            ========================================================================= */}
        <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
          
          {/* ─────────────────────────────────────────────────────────────
              LEFT COLUMN: Brand Logo, Typography & Story Content
              Aligned left on Desktop, Centered on Mobile
              ───────────────────────────────────────────────────────────── */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left w-full">
            
            {/* Practice Marker / Eyebrow (Desktop) */}
            <div className="hidden lg:flex items-center gap-2.5 text-xs text-[#a1a1aa] font-medium tracking-[0.18em] uppercase mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D] shadow-sm shadow-[#8A0A9D]" />
              <span>Independent Creative Studio</span>
            </div>

            {/* Gothon Logo: Left-aligned on desktop, Centered on mobile */}
            <div
              ref={logoWrapperRef}
              id="hero-logo-container"
              className="mb-4 sm:mb-6 md:mb-7 flex items-center justify-center lg:justify-start w-full will-change-transform"
            >
              <GothonLogo className="w-36 sm:w-44 md:w-52 lg:w-56 xl:w-64 h-auto drop-shadow-xl" />
            </div>

            {/* Story Messaging Slot */}
            <div className="relative w-full min-h-[200px] sm:min-h-[220px] md:min-h-[240px] lg:min-h-[260px] flex items-center justify-center lg:justify-start">
              
              {/* Milestone 0: Initial Headline & CTAs */}
              <div
                ref={initialLayerRef}
                id="hero-initial-layer"
                className="w-full flex flex-col items-center lg:items-start will-change-transform will-change-opacity"
              >
                <h1
                  id="hero-main-headline"
                  className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.35rem] xl:text-[2.65rem] font-bold tracking-tight leading-[1.12] uppercase"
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
                  className="mt-3 sm:mt-4 text-xs sm:text-[13px] md:text-sm lg:text-[14px] xl:text-[15px] text-[#9496a4] max-w-sm sm:max-w-md xl:max-w-lg font-normal leading-relaxed tracking-normal"
                >
                  Shaping culture-defining identities and high-velocity digital ecosystems for ambitious category leaders.
                </p>

                {/* Primary CTA Row */}
                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 w-full sm:w-auto">
                  <MagneticButton
                    strength={0.32}
                    innerStrength={0.16}
                    onClick={onContactClick}
                    className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#8A0A9D] hover:bg-[#770887] active:bg-[#4C0560] text-white font-medium text-xs sm:text-[13px] tracking-wide transition-[background-color,box-shadow] duration-200 shadow-lg shadow-[#8A0A9D]/30 hover:shadow-[#8A0A9D]/50 cursor-pointer active:scale-95 group"
                  >
                    <span>Initiate Project</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </MagneticButton>

                  <MagneticButton
                    strength={0.24}
                    innerStrength={0.12}
                    onClick={() => {
                      if (onExploreServices) {
                        onExploreServices();
                      } else {
                        const servicesEl = document.getElementById('services');
                        if (servicesEl) servicesEl.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#8A0A9D]/50 text-[#f5f5f7] hover:text-white text-xs sm:text-[13px] font-medium transition-[background-color,border-color,color] duration-200 cursor-pointer active:scale-95"
                  >
                    <span>Explore Practice</span>
                  </MagneticButton>
                </div>
              </div>

              {/* Milestone 1: Strategic Velocity */}
              <div
                ref={storyLayer1Ref}
                id="hero-transformation-layer-1"
                className="absolute inset-0 w-full flex flex-col items-center lg:items-start justify-center pointer-events-none opacity-0 will-change-transform will-change-opacity"
              >
                <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#8A0A9D] font-mono font-medium mb-2 sm:mb-2.5">
                  Strategic Velocity
                </div>
                <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-[1.85rem] xl:text-[2.15rem] font-bold tracking-tight uppercase max-w-sm sm:max-w-md xl:max-w-lg leading-[1.15] text-[#f5f5f7]">
                  Brands that command authority. Growth that redefines categories.
                </h2>
                <p className="mt-2.5 sm:mt-3 text-xs sm:text-[13px] md:text-sm text-[#9496a4] max-w-sm sm:max-w-md font-normal leading-relaxed">
                  We eliminate the divide between provocative brand strategy and commercial execution.
                </p>
              </div>

              {/* Milestone 2: Creative Mastery */}
              <div
                ref={storyLayer2Ref}
                id="hero-transformation-layer-2"
                className="absolute inset-0 w-full flex flex-col items-center lg:items-start justify-center pointer-events-none opacity-0 will-change-transform will-change-opacity"
              >
                <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#9496a4] font-mono font-medium mb-2 sm:mb-2.5">
                  Creative Mastery
                </div>
                <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-[1.85rem] xl:text-[2.15rem] font-bold tracking-tight uppercase max-w-sm sm:max-w-md xl:max-w-lg leading-[1.15] text-[#f5f5f7]">
                  Crafting the extraordinary for modern visionaries.
                </h2>
                <p className="mt-2.5 sm:mt-3 text-xs sm:text-[13px] md:text-sm text-[#9496a4] max-w-sm sm:max-w-md font-normal leading-relaxed">
                  Every touchpoint engineered with mathematical discipline and uncompromising visual art direction.
                </p>
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              RIGHT COLUMN: Desktop WebGL <DarkVeil /> Component
              Active on Desktop (lg:), seamlessly integrated into composition
              ───────────────────────────────────────────────────────────── */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-6 relative w-full h-[460px] xl:h-[520px] items-center justify-center">
            {/* Visual Frame */}
            <div
              ref={desktopVisualFrameRef}
              className="relative w-full h-full rounded-[28px] xl:rounded-[32px] overflow-hidden border border-white/[0.08] bg-[#090610] shadow-[0_20px_50px_rgba(0,0,0,0.75)] will-change-transform group"
            >
              {/* React Bits <DarkVeil /> WebGL Component */}
              <DarkVeil
                className="w-full h-full"
                color="#8A0A9D"
                speed={0.38}
                scale={1.05}
                flow={1.0}
                warp={0.3}
                sheen={0.5}
                glow={0.5}
                grain={0.02}
                quality={0.65}
                mouseInteraction={true}
                mouseStrength={1.2}
                fade={0.12}
                dpr={1.5}
              />

              {/* Organic Soft Edge Mask so visual breathes naturally */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, transparent 65%, rgba(9,6,16,0.4) 85%, rgba(9,6,16,0.8) 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Minimal Scroll Cue */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-1.5 pointer-events-none opacity-40 will-change-transform will-change-opacity"
        >
          <span className="text-[9px] sm:text-[10px] tracking-[0.25em] uppercase font-mono text-[#9496a4]">
            Scroll to explore
          </span>
          <div className="w-[1px] h-5 sm:h-6 bg-gradient-to-b from-white/30 to-transparent animate-pulse" />
        </div>
      </div>
    </div>
  );
};
