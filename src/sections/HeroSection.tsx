import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GothonLogo } from '../components/GothonLogo';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroPinRef = useRef<HTMLDivElement>(null);

  // Parallax background layers
  const gridBackgroundRef = useRef<HTMLDivElement>(null);
  const purpleGlowRef = useRef<HTMLDivElement>(null);
  const visualCoreRef = useRef<HTMLDivElement>(null);

  // Core brand and content refs
  const logoWrapperRef = useRef<HTMLDivElement>(null);
  const initialLayerRef = useRef<HTMLDivElement>(null);
  const storyLayer1Ref = useRef<HTMLDivElement>(null);
  const storyLayer2Ref = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // Active milestone state for indicator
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
          purpleGlowRef.current,
          visualCoreRef.current,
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
          scrub: 0.35, // Responsive and lag-free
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
      // CONTINUOUS PARALLAX DEPTH DRIVERS (Total duration: 2.0)
      // ----------------------------------------------------

      // Depth Plane 1: Subtle architectural grid drift (Slow - 0.2x)
      tl.to(
        gridBackgroundRef.current,
        {
          yPercent: -15,
          ease: 'none',
          duration: 2.0,
        },
        0
      );

      // Depth Plane 2: Ambient purple atmospheric halo (0.4x)
      tl.to(
        purpleGlowRef.current,
        {
          yPercent: -20,
          scale: 1.6,
          opacity: 0.75,
          ease: 'power1.inOut',
          duration: 2.0,
        },
        0
      );

      // Depth Plane 3: Architectural geometric motif (Concentric rings & needle)
      tl.to(
        visualCoreRef.current,
        {
          rotate: 120,
          scale: 1.65,
          yPercent: -15,
          ease: 'none',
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
      // (Strictly sequential: Initial layer exits completely before Layer 1 begins)
      // ----------------------------------------------------

      // Logo gently elevates to anchor the narrative space
      tl.to(
        logoWrapperRef.current,
        {
          y: -36,
          scale: 0.86,
          ease: 'power2.inOut',
          duration: 0.6,
        },
        0.2
      );

      // Initial Headline ("We Build Brands. We Drive Growth.") exits
      tl.to(
        initialLayerRef.current,
        {
          y: -35,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.35,
        },
        0.25
      );

      // Clean spatial buffer: 0.60 -> 0.70 (ZERO text overlap)

      // Story Layer 1 enters ("Brands that command authority...")
      tl.fromTo(
        storyLayer1Ref.current,
        {
          y: 40,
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
      // (Story Layer 1 exits completely before Layer 2 begins)
      // ----------------------------------------------------

      // Story Layer 1 exits
      tl.to(
        storyLayer1Ref.current,
        {
          y: -35,
          opacity: 0,
          ease: 'power2.in',
          duration: 0.35,
        },
        1.25
      );

      // Clean spatial buffer: 1.60 -> 1.70 (ZERO text overlap)

      // Story Layer 2 enters ("Crafting the extraordinary for modern visionaries...")
      // Reaches peak visibility at 2.0 and STAYS visible (NO exit fade out!)
      tl.fromTo(
        storyLayer2Ref.current,
        {
          y: 40,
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
      // When scrolling forward from the final hero scene (Stage 2),
      // the content never fades out to an empty screen.
      // Releasing scroll cleanly snaps directly into the About section!
      // ----------------------------------------------------
      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        ScrollTrigger.create({
          trigger: aboutEl,
          start: 'top bottom', // When About begins entering the viewport from the bottom
          end: 'top top',    // When About reaches the top of the viewport
          snap: {
            snapTo: (value, self) => {
              // Directional snap:
              // Scrolling down (direction > 0) past a slight threshold snaps directly to About (1)
              // Scrolling up (direction < 0) past threshold snaps back to Hero Stage 2 (0)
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
        className="relative w-full h-screen min-h-[640px] flex flex-col justify-center items-center overflow-hidden px-6 md:px-12"
      >
        {/* Parallax Background Plane: Fine Architectural Coordinate Grid */}
        <div
          ref={gridBackgroundRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.04] will-change-transform"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)`,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Parallax Depth Plane: Ambient Purple Aura */}
        <div
          ref={purpleGlowRef}
          aria-hidden="true"
          className="absolute pointer-events-none w-[520px] h-[520px] md:w-[780px] md:h-[780px] rounded-full purple-halo opacity-35 blur-3xl will-change-transform"
        />

        {/* Parallax Depth Plane: Geometric Core Visual Motif */}
        <div
          ref={visualCoreRef}
          aria-hidden="true"
          className="absolute pointer-events-none w-72 h-72 md:w-[420px] md:h-[420px] opacity-30 will-change-transform"
        >
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <circle
              cx="200"
              cy="200"
              r="170"
              fill="none"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle
              cx="200"
              cy="200"
              r="120"
              fill="none"
              stroke="rgba(124, 92, 252, 0.3)"
              strokeWidth="1.5"
            />
            <circle
              cx="200"
              cy="200"
              r="70"
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Directional compass needle glyph reflecting Gothon's motif */}
            <polygon
              points="200,135 238,245 200,225 162,245"
              fill="rgba(255, 255, 255, 0.18)"
            />
          </svg>
        </div>

        {/* Right-Edge Parallax Milestone Tracker (Zero clutter, architectural clarity) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex fixed right-10 top-1/2 -translate-y-1/2 flex-col space-y-5 z-20 pointer-events-none"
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
                className={`text-[10px] tracking-[0.2em] font-medium transition-colors duration-300 ${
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

        {/* Central Content Canvas */}
        <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center">
          {/* Exact Gothon Logo from assets — Pure transparency and sharp geometry */}
          <div
            ref={logoWrapperRef}
            id="hero-logo-container"
            className="mb-8 md:mb-12 flex items-center justify-center will-change-transform"
          >
            <GothonLogo className="w-52 sm:w-72 md:w-84 lg:w-96 h-auto drop-shadow-2xl" />
          </div>

          {/* Unified Story Messaging Slot (Zero-Overlap Stage) */}
          <div className="relative w-full min-h-[220px] sm:min-h-[260px] md:min-h-[290px] flex items-center justify-center">
            {/* Milestone 0: Initial Headline ("We Build Brands. We Drive Growth.") */}
            <div
              ref={initialLayerRef}
              id="hero-initial-layer"
              className="w-full flex flex-col items-center justify-center will-change-transform will-change-opacity"
            >
              <h1
                id="hero-main-headline"
                className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.06] uppercase"
              >
                <span className="inline-block text-[#f5f5f7] mr-3 sm:mr-5">
                  We Build Brands.
                </span>
                <span className="inline-block text-[#9496a4]">
                  We Drive Growth.
                </span>
              </h1>

              <p
                id="hero-supporting-copy"
                className="mt-6 md:mt-8 text-base sm:text-lg md:text-xl text-[#9496a4] max-w-2xl mx-auto font-normal leading-relaxed tracking-normal"
              >
                Shaping culture-defining identities and high-velocity digital ecosystems for ambitious category leaders.
              </p>
            </div>

            {/* Milestone 1: Strategic Velocity (Enters only after Milestone 0 exits) */}
            <div
              ref={storyLayer1Ref}
              id="hero-transformation-layer-1"
              className="absolute inset-0 w-full flex flex-col items-center justify-center pointer-events-none opacity-0 px-4 will-change-transform will-change-opacity"
            >
              <div className="text-xs uppercase tracking-[0.3em] text-[#7c5cfc] font-medium mb-4">
                Strategic Velocity
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight uppercase max-w-3xl leading-[1.1] text-[#f5f5f7]">
                Brands that command authority. Growth that redefines categories.
              </h2>
              <p className="mt-6 text-sm sm:text-base text-[#9496a4] max-w-xl font-normal leading-relaxed">
                We eliminate the divide between provocative brand strategy and commercial execution.
              </p>
            </div>

            {/* Milestone 2: Creative Mastery (Enters only after Milestone 1 exits) */}
            <div
              ref={storyLayer2Ref}
              id="hero-transformation-layer-2"
              className="absolute inset-0 w-full flex flex-col items-center justify-center pointer-events-none opacity-0 px-4 will-change-transform will-change-opacity"
            >
              <div className="text-xs uppercase tracking-[0.3em] text-[#9496a4] font-medium mb-4">
                Creative Mastery
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight uppercase max-w-3xl leading-[1.1] text-[#f5f5f7]">
                Crafting the extraordinary for modern visionaries.
              </h2>
              <p className="mt-6 text-sm sm:text-base text-[#9496a4] max-w-xl font-normal leading-relaxed">
                Every touchpoint engineered with mathematical discipline and uncompromising visual art direction.
              </p>
            </div>
          </div>
        </div>

        {/* Minimal Scroll Cue — subtle, no clutter, smoothly fades out */}
        <div
          ref={scrollCueRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2 pointer-events-none opacity-40 will-change-transform will-change-opacity"
        >
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#9496a4]">Scroll to explore</span>
          <div className="w-[1px] h-6 bg-gradient-to-b from-white/30 to-transparent animate-pulse" />
        </div>
      </div>
    </div>
  );
};
