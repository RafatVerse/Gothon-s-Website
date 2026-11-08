import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * AboutVisual - Abstract Brand Sculpture
 * Visual Concept: CHESS → MOVE → PROGRESS → GROWTH
 *
 * Communicates Gothon's core brand philosophy:
 * "Growth isn't luck, it's strategy. Every move is deliberate. Every step is calculated.
 * We help brands make their next move count."
 *
 * Composition:
 * - One primary abstract chess-piece-inspired geometric monolith form
 * - Ascending geometric steps/platforms communicating progression upward
 * - Subtle directional trajectory and precision calculation lines
 * - Controlled deep-violet and electric-blue ambient lighting
 */
export const AboutVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Semantic SVG Layer References for GSAP Motion
  const ambientLayerRef = useRef<SVGGElement>(null);
  const stepsLayerRef = useRef<SVGGElement>(null);
  const trajectoryLayerRef = useRef<SVGGElement>(null);
  const chessMonolithRef = useRef<SVGGElement>(null);
  const growthApexRef = useRef<SVGGElement>(null);

  // Individual steps for tiered depth parallax
  const step1Ref = useRef<SVGGElement>(null);
  const step2Ref = useRef<SVGGElement>(null);
  const step3Ref = useRef<SVGGElement>(null);
  const step4Ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      const triggerTarget = document.getElementById('about') || containerRef.current;
      if (!triggerTarget) return;

      // 1. Coordinated viewport entrance reveal
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerTarget,
          start: 'top 75%',
          once: true,
        },
      });

      revealTl
        // Ambient illumination breathes in
        .fromTo(
          ambientLayerRef.current,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }
        )
        // Ascending steps reveal in an upward sequential cascade
        .fromTo(
          [step1Ref.current, step2Ref.current, step3Ref.current, step4Ref.current],
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power2.out',
          },
          '-=0.8'
        )
        // Trajectory and calculation vectors draw smoothly
        .fromTo(
          trajectoryLayerRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' },
          '-=0.6'
        )
        // The abstract chess-piece form arrives into its deliberate position
        .fromTo(
          chessMonolithRef.current,
          { opacity: 0, y: 40, x: -15, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            duration: 1.15,
            ease: 'power3.out',
          },
          '-=0.75'
        )
        // Growth apex node activates
        .fromTo(
          growthApexRef.current,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.4)' },
          '-=0.5'
        );

      // 2. Restrained, luxury scroll-driven parallax (calculated progression in depth)
      // The chess monolith executes a subtle, deliberate forward & upward translation
      if (chessMonolithRef.current) {
        gsap.to(chessMonolithRef.current, {
          y: -30,
          x: 10,
          rotate: 1.2,
          transformOrigin: '240px 260px',
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.0,
          },
        });
      }

      // Stepped platforms have tiered depth offsets, amplifying upward progression
      if (step1Ref.current) {
        gsap.to(step1Ref.current, {
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }

      if (step2Ref.current) {
        gsap.to(step2Ref.current, {
          y: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      }

      if (step3Ref.current) {
        gsap.to(step3Ref.current, {
          y: -34,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }

      if (step4Ref.current) {
        gsap.to(step4Ref.current, {
          y: -46,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      // Trajectory guides shift subtly along the diagonal vector
      if (trajectoryLayerRef.current) {
        gsap.to(trajectoryLayerRef.current, {
          y: -26,
          x: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerTarget,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.05,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      id="about-visual-component"
      className="relative w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[460px] aspect-square flex items-center justify-center select-none"
    >
      {/* Restrained atmospheric ambient tone behind the upward progression vector */}
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.16) 0%, rgba(76, 5, 96, 0.08) 45%, rgba(56, 189, 248, 0.03) 60%, transparent 72%)',
          transform: 'translate3d(0,0,0)',
        }}
      />

      {/* Custom Brand Artwork: CHESS → MOVE → PROGRESS → GROWTH */}
      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full will-change-transform"
        aria-label="Abstract brand artwork representing deliberate strategy, calculated movement, and upward progression"
      >
        <defs>
          {/* Platform Surface Gradients (Beveled Architectural Plinths) */}
          <linearGradient id="stepTopGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2c2d3d" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#1a1c26" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#111218" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="stepTopActive" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.4" />
            <stop offset="40%" stopColor="#312a52" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#161722" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="stepTopZenith" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#8A0A9D" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#181a28" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="stepSideDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#14151e" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0a0a0f" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="stepSideLight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#222433" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0e0f16" stopOpacity="1" />
          </linearGradient>

          {/* Chess Monolith Shading: Faceted Obsidian & Specular Sheen */}
          <linearGradient id="monolithFacetDark" x1="180" y1="120" x2="250" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#262838" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#151620" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#0b0c12" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="monolithFacetLit" x1="250" y1="110" x2="330" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3a3d54" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#242638" stopOpacity="0.92" />
            <stop offset="75%" stopColor="#161824" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#0d0e15" stopOpacity="1" />
          </linearGradient>

          {/* Chess Crown / Diamond Apex Sheen */}
          <linearGradient id="crownFacetSheen" x1="220" y1="80" x2="280" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#e9d5ff" stopOpacity="0.8" />
            <stop offset="70%" stopColor="#8A0A9D" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.3" />
          </linearGradient>

          {/* Directional Trajectory Gradient (Calculated Move Arc) */}
          <linearGradient id="moveTrajectoryGrad" x1="180" y1="360" x2="420" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.25" />
            <stop offset="45%" stopColor="#8A0A9D" stopOpacity="0.85" />
            <stop offset="80%" stopColor="#38bdf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>

          {/* Ambient Core Radial Glow */}
          <radialGradient id="artAmbientGlow" cx="290" cy="240" r="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#4C0560" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#8A0A9D" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="apexSparkGlow" cx="415" cy="125" r="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
            <stop offset="40%" stopColor="#8A0A9D" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ============================================================ */}
        {/* LAYER 1: Ambient Lighting & Studio Reference Guides           */}
        {/* ============================================================ */}
        <g ref={ambientLayerRef} id="about-visual-ambient-layer">
          {/* Core Soft Ambient Violet Sphere */}
          <circle cx="280" cy="240" r="170" fill="url(#artAmbientGlow)" />

          {/* Precision Architectural Calibration Marks (Subtle Registration Details) */}
          <path
            d="M 50 70 L 66 70 M 50 70 L 50 86"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M 450 430 L 434 430 M 450 430 L 450 414"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Strategic Grid Construction Guidelines (Subtle, purposeful vectors) */}
          <line
            x1="80"
            y1="420"
            x2="440"
            y2="100"
            stroke="rgba(138, 10, 157, 0.15)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <line
            x1="120"
            y1="450"
            x2="470"
            y2="140"
            stroke="rgba(255, 255, 255, 0.025)"
            strokeWidth="1"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 2: Ascending Progression Platforms (4 Stepped Plinths)   */}
        {/* ============================================================ */}
        <g ref={stepsLayerRef} id="about-visual-ascending-steps">
          {/* STEP 1: Foundation (Lower Left - Starting Level) */}
          <g ref={step1Ref} id="about-step-1">
            {/* Left face */}
            <polygon
              points="70,395 130,425 130,442 70,412"
              fill="url(#stepSideDark)"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth="0.8"
            />
            {/* Right face */}
            <polygon
              points="130,425 190,395 190,412 130,442"
              fill="url(#stepSideLight)"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.8"
            />
            {/* Top surface */}
            <polygon
              points="130,365 190,395 130,425 70,395"
              fill="url(#stepTopGlow)"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="1"
            />
            {/* Step 1 Coordinate Node */}
            <circle cx="130" cy="395" r="2.5" fill="#8A0A9D" opacity="0.75" />
          </g>

          {/* STEP 2: Strategic Launchpad (Mid Left - Where Move is Initiated) */}
          <g ref={step2Ref} id="about-step-2">
            {/* Left face */}
            <polygon
              points="155,325 225,360 225,380 155,345"
              fill="url(#stepSideDark)"
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="0.8"
            />
            {/* Right face */}
            <polygon
              points="225,360 295,325 295,345 225,380"
              fill="url(#stepSideLight)"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="0.8"
            />
            {/* Top surface (Active Platform under the Monolith) */}
            <polygon
              points="225,290 295,325 225,360 155,325"
              fill="url(#stepTopActive)"
              stroke="rgba(138, 10, 157, 0.55)"
              strokeWidth="1.2"
            />
            {/* Internal geometric marker */}
            <line
              x1="225"
              y1="305"
              x2="225"
              y2="345"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          </g>

          {/* STEP 3: Advancement Threshold (Center Right - Progress Achieved) */}
          <g ref={step3Ref} id="about-step-3">
            {/* Left face */}
            <polygon
              points="260,240 330,275 330,295 260,260"
              fill="url(#stepSideDark)"
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="0.8"
            />
            {/* Right face */}
            <polygon
              points="330,275 400,240 400,260 330,295"
              fill="url(#stepSideLight)"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="0.8"
            />
            {/* Top surface */}
            <polygon
              points="330,205 400,240 330,275 260,240"
              fill="url(#stepTopGlow)"
              stroke="rgba(138, 10, 157, 0.45)"
              strokeWidth="1"
            />
            {/* Forward progression target cross */}
            <path
              d="M 326 240 L 334 240 M 330 236 L 330 244"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="1.2"
            />
          </g>

          {/* STEP 4: Growth Zenith (Upper Right - Future Compound Horizon) */}
          <g ref={step4Ref} id="about-step-4">
            {/* Left face */}
            <polygon
              points="350,150 415,182 415,200 350,168"
              fill="url(#stepSideDark)"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.8"
            />
            {/* Right face */}
            <polygon
              points="415,182 475,152 475,170 415,200"
              fill="url(#stepSideLight)"
              stroke="rgba(56, 189, 248, 0.2)"
              strokeWidth="0.8"
            />
            {/* Top surface (Illuminated Peak) */}
            <polygon
              points="415,120 475,152 415,182 350,150"
              fill="url(#stepTopZenith)"
              stroke="rgba(56, 189, 248, 0.5)"
              strokeWidth="1.2"
            />
          </g>
        </g>

        {/* ============================================================ */}
        {/* LAYER 3: Directional Trajectory & Tactical Vector Guides     */}
        {/* ============================================================ */}
        <g ref={trajectoryLayerRef} id="about-visual-trajectory-layer">
          {/* Stepped elevation riser lines connecting platform heights */}
          <line
            x1="190"
            y1="395"
            x2="225"
            y2="360"
            stroke="rgba(138, 10, 157, 0.45)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="295"
            y1="325"
            x2="330"
            y2="275"
            stroke="rgba(138, 10, 157, 0.55)"
            strokeWidth="1.2"
          />
          <line
            x1="400"
            y1="240"
            x2="415"
            y2="182"
            stroke="rgba(56, 189, 248, 0.5)"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />

          {/* The Dynamic Calculated Move Vector (Arc of Forward Advancement) */}
          <path
            d="M 170,350 C 210,310 250,270 330,240 C 370,225 390,180 415,145"
            fill="none"
            stroke="url(#moveTrajectoryGrad)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Precision calculated tick nodes along the advancement path */}
          <circle cx="215" cy="318" r="2.5" fill="#8A0A9D" />
          <circle cx="270" cy="272" r="2" fill="#e9d5ff" />
          <circle cx="330" cy="240" r="3" fill="#ffffff" stroke="#8A0A9D" strokeWidth="1.5" />
          <circle cx="375" cy="192" r="2" fill="#38bdf8" />
        </g>

        {/* ============================================================ */}
        {/* LAYER 4: The Abstract Chess-Piece-Inspired Monolith Form    */}
        {/* Standing strategically on the active platform, advancing up  */}
        {/* ============================================================ */}
        <g ref={chessMonolithRef} id="about-visual-chess-monolith">
          {/* Base / Pedestal of the Monolith (Geometric bevel firmly planted on Step 2) */}
          <polygon
            points="185,320 225,340 265,320 225,302"
            fill="#101118"
            stroke="rgba(138, 10, 157, 0.5)"
            strokeWidth="1"
          />
          <polygon
            points="185,320 225,340 225,348 185,328"
            fill="#090a0f"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="225,340 265,320 265,328 225,348"
            fill="#171822"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="0.8"
          />

          {/* Monolith Lower Column / Tapered Body (Shadowed West Facet) */}
          <polygon
            points="198,312 225,302 232,185 208,195"
            fill="url(#monolithFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />

          {/* Monolith Lower Column / Tapered Body (Illuminated East Facet) */}
          <polygon
            points="225,302 252,312 258,195 232,185"
            fill="url(#monolithFacetLit)"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />

          {/* Central Architectural Razor Spine (High-Precision Vertical Dividing Edge) */}
          <line
            x1="225"
            y1="302"
            x2="232"
            y2="185"
            stroke="rgba(255, 255, 255, 0.6)"
            strokeWidth="1.2"
          />

          {/* Geometric Collar / Tactical Interlocking Ring */}
          <polygon
            points="202,192 232,182 262,192 232,200"
            fill="#1d1f2c"
            stroke="rgba(138, 10, 157, 0.7)"
            strokeWidth="1"
          />

          {/* Upper Capital / Architectural Neck (Ascending forward stance) */}
          <polygon
            points="206,184 232,176 226,138 202,146"
            fill="url(#monolithFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />
          <polygon
            points="232,176 258,184 254,146 226,138"
            fill="url(#monolithFacetLit)"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="1"
          />
          <line
            x1="232"
            y1="176"
            x2="226"
            y2="138"
            stroke="rgba(255, 255, 255, 0.7)"
            strokeWidth="1.2"
          />

          {/* Abstract Chess Crown / Finial: Faceted Architectural Diamond Apex */}
          {/* Shadow facet */}
          <polygon
            points="202,142 226,134 222,96 198,104"
            fill="url(#monolithFacetDark)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
          />
          {/* Reflective primary facet */}
          <polygon
            points="226,134 254,142 248,104 222,96"
            fill="url(#crownFacetSheen)"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="1.2"
          />
          {/* Top faceted crown cap */}
          <polygon
            points="198,104 222,96 248,104 222,82"
            fill="#ffffff"
            fillOpacity="0.85"
            stroke="#e9d5ff"
            strokeWidth="1"
          />

          {/* Crown Apex Light Node: Pure Strategic Intent */}
          <circle
            cx="222"
            cy="82"
            r="3.5"
            fill="#ffffff"
            stroke="#8A0A9D"
            strokeWidth="1.5"
          />
          <circle
            cx="222"
            cy="82"
            r="8"
            fill="none"
            stroke="rgba(138, 10, 157, 0.45)"
            strokeWidth="1"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 5: Growth Apex Node & Horizon Horizon Glow             */}
        {/* ============================================================ */}
        <g ref={growthApexRef} id="about-visual-growth-apex">
          {/* Ambient Peak Illumination on Step 4 */}
          <circle cx="415" cy="125" r="45" fill="url(#apexSparkGlow)" />

          {/* Precision Star / Target of Growth */}
          <line
            x1="415"
            y1="112"
            x2="415"
            y2="138"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="402"
            y1="125"
            x2="428"
            y2="125"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle
            cx="415"
            cy="125"
            r="4"
            fill="#38bdf8"
            stroke="#ffffff"
            strokeWidth="1.5"
          />

          {/* Micro Satellite Strategic Coordinate Spark */}
          <circle cx="438" cy="98" r="1.5" fill="#ffffff" opacity="0.85" />
          <circle cx="452" cy="110" r="1" fill="#c4b5fd" opacity="0.6" />
        </g>
      </svg>
    </div>
  );
};
