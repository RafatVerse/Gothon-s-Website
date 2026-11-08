import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * AboutNameMeaningVisual
 * 
 * Visualizes Gothon's Brand Philosophy:
 * 01 — EVERY MOVE (Deliberate chess form)
 * 02 — EVERY STEP (Ascending geometric tiers)
 * 03 — MAKE IT COUNT (Upward direction toward calculated growth)
 * 
 * Interactive assembly via ScrollTrigger:
 * Blocks assemble, the chess-inspired strategic form settles into place,
 * and the upward trajectory illuminates.
 */
export const AboutNameMeaningVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<SVGGElement>(null);
  const stepOneRef = useRef<SVGGElement>(null);
  const stepTwoRef = useRef<SVGGElement>(null);
  const stepThreeRef = useRef<SVGGElement>(null);
  const chessPawnRef = useRef<SVGGElement>(null);
  const progressVectorRef = useRef<SVGGElement>(null);
  const targetBeaconRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Coordinated viewport entrance assembly
      const assembleTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      assembleTl
        // 1. Atmospheric glow breathes in
        .fromTo(
          glowRef.current,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 1.1, ease: 'power2.out' }
        )
        // 2. Ascending steps assemble sequentially from foundation upward
        .fromTo(
          [stepOneRef.current, stepTwoRef.current, stepThreeRef.current],
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.16,
            ease: 'power3.out',
          },
          '-=0.7'
        )
        // 3. The chess-inspired deliberate piece translates into its strategic platform
        .fromTo(
          chessPawnRef.current,
          { opacity: 0, y: -25, x: -10, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            duration: 0.95,
            ease: 'back.out(1.2)',
          },
          '-=0.45'
        )
        // 4. Upward progression trajectory and apex target illuminate
        .fromTo(
          [progressVectorRef.current, targetBeaconRef.current],
          { opacity: 0, scale: 0.92 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power2.out',
          },
          '-=0.3'
        );

      // Subtle scroll parallax
      if (chessPawnRef.current) {
        gsap.to(chessPawnRef.current, {
          y: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }

      if (targetBeaconRef.current) {
        gsap.to(targetBeaconRef.current, {
          y: -32,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.3,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      id="about-name-meaning-artwork"
      className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[480px] aspect-square flex items-center justify-center select-none"
    >
      {/* Background Soft Radiant Aura */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.12) 40%, rgba(56, 189, 248, 0.04) 65%, transparent 75%)',
          transform: 'translate3d(0, 0, 0)',
        }}
      />

      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full will-change-transform"
        aria-label="Abstract artwork illustrating deliberate strategy, ascending steps, and calculated growth"
      >
        <defs>
          <linearGradient id="meaningFacetDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e202d" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#12131b" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#0a0a0e" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="meaningFacetLit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35384d" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#242637" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#151722" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="meaningPlatformLit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#2b254a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#151624" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="meaningVectorGrad" x1="160" y1="380" x2="420" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#8A0A9D" stopOpacity="0.85" />
            <stop offset="85%" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>

          <radialGradient id="meaningCoreGlow" cx="260" cy="260" r="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.25" />
            <stop offset="55%" stopColor="#4C0560" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#8A0A9D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Core Lighting */}
        <g ref={glowRef} id="meaning-ambient-glow">
          <circle cx="260" cy="260" r="170" fill="url(#meaningCoreGlow)" />
          {/* Subtle grid lines */}
          <line
            x1="70"
            y1="430"
            x2="430"
            y2="100"
            stroke="rgba(138, 10, 157, 0.16)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        </g>

        {/* ============================================================ */}
        {/* STEP 1: Foundation Decision Plinth (01 — EVERY MOVE)          */}
        {/* ============================================================ */}
        <g ref={stepOneRef} id="meaning-step-1">
          <polygon
            points="70,395 150,432 150,448 70,411"
            fill="url(#meaningFacetDark)"
            stroke="rgba(255, 255, 255, 0.07)"
            strokeWidth="0.8"
          />
          <polygon
            points="150,432 230,395 230,411 150,448"
            fill="url(#meaningFacetLit)"
            stroke="rgba(255, 255, 255, 0.09)"
            strokeWidth="0.8"
          />
          <polygon
            points="150,358 230,395 150,432 70,395"
            fill="#1d1e2b"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />
          {/* Step 1 Coordinate Node */}
          <circle cx="150" cy="395" r="2.5" fill="#8A0A9D" opacity="0.75" />
        </g>

        {/* ============================================================ */}
        {/* STEP 2: Strategic Progression Step (02 — EVERY STEP)         */}
        {/* ============================================================ */}
        <g ref={stepTwoRef} id="meaning-step-2">
          <polygon
            points="170,320 250,355 250,375 170,340"
            fill="url(#meaningFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="250,355 330,320 330,340 250,375"
            fill="url(#meaningFacetLit)"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="0.8"
          />
          {/* Active Lit Top Surface (The Launching Ground) */}
          <polygon
            points="250,285 330,320 250,355 170,320"
            fill="url(#meaningPlatformLit)"
            stroke="rgba(138, 10, 157, 0.6)"
            strokeWidth="1.2"
          />
          {/* Alignment guide */}
          <line
            x1="250"
            y1="300"
            x2="250"
            y2="340"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        </g>

        {/* ============================================================ */}
        {/* STEP 3: Direction Zenith Step (03 — MAKE IT COUNT)          */}
        {/* ============================================================ */}
        <g ref={stepThreeRef} id="meaning-step-3">
          <polygon
            points="280,230 355,265 355,285 280,250"
            fill="url(#meaningFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="355,265 430,230 430,250 355,285"
            fill="url(#meaningFacetLit)"
            stroke="rgba(56, 189, 248, 0.18)"
            strokeWidth="0.8"
          />
          <polygon
            points="355,195 430,230 355,265 280,230"
            fill="url(#meaningPlatformLit)"
            stroke="rgba(56, 189, 248, 0.5)"
            strokeWidth="1.2"
          />
        </g>

        {/* ============================================================ */}
        {/* THE CHESS-INSPIRED STRATEGIC FORM (The Deliberate Piece)     */}
        {/* Positioned purposefully on Step 2, looking forward and up    */}
        {/* ============================================================ */}
        <g ref={chessPawnRef} id="meaning-chess-form">
          {/* Pedestal bevel */}
          <polygon
            points="210,318 250,336 290,318 250,300"
            fill="#12131d"
            stroke="rgba(138, 10, 157, 0.55)"
            strokeWidth="1"
          />
          {/* Tapered Monolith Body - Shadow Facet */}
          <polygon
            points="224,310 250,300 256,180 234,190"
            fill="url(#meaningFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />
          {/* Tapered Monolith Body - Lit Facet */}
          <polygon
            points="250,300 276,310 282,190 256,180"
            fill="url(#meaningFacetLit)"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth="1"
          />
          {/* Central Razor Spine */}
          <line
            x1="250"
            y1="300"
            x2="256"
            y2="180"
            stroke="rgba(255, 255, 255, 0.65)"
            strokeWidth="1.2"
          />

          {/* Strategic Collar */}
          <polygon
            points="228,188 256,178 284,188 256,196"
            fill="#1e202f"
            stroke="rgba(138, 10, 157, 0.7)"
            strokeWidth="1"
          />

          {/* Upper Crown Finial (Faceted Diamond) */}
          <polygon
            points="234,176 256,168 252,126 230,134"
            fill="url(#meaningFacetDark)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
          />
          <polygon
            points="256,168 278,176 274,134 252,126"
            fill="url(#meaningFacetLit)"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="1"
          />
          {/* Crown Apex Diamond Cap */}
          <polygon
            points="230,134 252,126 274,134 252,108"
            fill="#ffffff"
            fillOpacity="0.9"
            stroke="#e9d5ff"
            strokeWidth="1"
          />
          <circle cx="252" cy="108" r="3" fill="#ffffff" stroke="#8A0A9D" strokeWidth="1.5" />
        </g>

        {/* ============================================================ */}
        {/* PROGRESSION TRAJECTORY & GROWTH ZENITH BEACON                */}
        {/* ============================================================ */}
        <g ref={progressVectorRef} id="meaning-progress-trajectory">
          {/* Smooth upward trajectory connecting the moves */}
          <path
            d="M 150,395 C 200,350 250,290 355,225 C 385,205 405,170 425,130"
            fill="none"
            stroke="url(#meaningVectorGrad)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Calculation Waypoints */}
          <circle cx="195" cy="355" r="2" fill="#8A0A9D" />
          <circle cx="250" cy="300" r="2.5" fill="#e9d5ff" />
          <circle cx="355" cy="225" r="3" fill="#ffffff" stroke="#8A0A9D" strokeWidth="1.5" />
        </g>

        <g ref={targetBeaconRef} id="meaning-target-beacon">
          {/* Upper Growth Star & Reticle */}
          <circle cx="425" cy="130" r="35" fill="none" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="1" />
          <line x1="425" y1="115" x2="425" y2="145" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="410" y1="130" x2="440" y2="130" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="425" cy="130" r="4" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          {/* Coordinate spark */}
          <circle cx="448" cy="106" r="1.5" fill="#ffffff" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
};
