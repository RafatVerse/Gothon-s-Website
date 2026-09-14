import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const AboutVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Semantic SVG Layer References for GSAP Motion
  const structuralLayerRef = useRef<SVGGElement>(null);
  const primaryFormRef = useRef<SVGGElement>(null);
  const secondaryFormRef = useRef<SVGGElement>(null);
  const accentFormRef = useRef<SVGGElement>(null);
  const focalElementRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Subtle, disciplined viewport reveal
      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#about',
          start: 'top 75%',
          once: true,
        },
      });

      revealTl
        .fromTo(
          structuralLayerRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 1.0, ease: 'power2.out' }
        )
        .fromTo(
          primaryFormRef.current,
          { opacity: 0, y: 30, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power2.out' },
          '-=0.7'
        )
        .fromTo(
          secondaryFormRef.current,
          { opacity: 0, x: -20, scale: 0.95 },
          { opacity: 1, x: 0, scale: 1, duration: 1.0, ease: 'power2.out' },
          '-=0.75'
        )
        .fromTo(
          accentFormRef.current,
          { opacity: 0, y: 25, x: -10 },
          { opacity: 1, y: 0, x: 0, duration: 0.9, ease: 'power2.out' },
          '-=0.7'
        )
        .fromTo(
          focalElementRef.current,
          { opacity: 0, scale: 0.75 },
          { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' },
          '-=0.6'
        );

      // 2. Multi-layered optical parallax responding to page scroll (transformation in depth)
      // Primary monolithic form shifts with architectural stability
      if (primaryFormRef.current) {
        gsap.to(primaryFormRef.current, {
          y: -28,
          rotate: -1.5,
          transformOrigin: '250px 260px',
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      }

      // Secondary curved plane translates fluidly across the monolith
      if (secondaryFormRef.current) {
        gsap.to(secondaryFormRef.current, {
          y: -44,
          x: 8,
          rotate: 2,
          transformOrigin: '250px 250px',
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      }

      // Ascending accent shard drives upward momentum
      if (accentFormRef.current) {
        gsap.to(accentFormRef.current, {
          y: -54,
          x: 12,
          scale: 1.03,
          transformOrigin: '250px 230px',
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      // Focal intersection breathes with quiet synergy
      if (focalElementRef.current) {
        gsap.to(focalElementRef.current, {
          y: -36,
          scale: 1.06,
          transformOrigin: '250px 220px',
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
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
      className="relative w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[460px] aspect-square flex items-center justify-center select-none"
    >
      {/* Restrained ambient purple atmosphere behind the intersection point */}
      <div
        aria-hidden="true"
        className="absolute inset-16 bg-[#7c5cfc]/[0.09] blur-[80px] rounded-full pointer-events-none"
      />

      {/* Bespoke Abstract Visual Identity Sculpture */}
      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full will-change-transform"
        aria-label="Gothon abstract brand sculpture representing structure, transformation, and creative momentum"
      >
        <defs>
          {/* Monolith Primary Facet (Dark Obsidian to Architectural Charcoal) */}
          <linearGradient id="monolithFacetDark" x1="130" y1="120" x2="270" y2="410" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e2029" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#121319" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#0a0a0e" stopOpacity="1" />
          </linearGradient>

          {/* Monolith Secondary Beveled Facet (Light-catching Sheen) */}
          <linearGradient id="monolithFacetSheen" x1="250" y1="110" x2="350" y2="420" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2c2e3d" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#1c1d28" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#101117" stopOpacity="0.95" />
          </linearGradient>

          {/* Secondary Transformation Plane (Deep Purple to Translucent Veil) */}
          <linearGradient id="transformPlaneGradient" x1="100" y1="280" x2="420" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7c5cfc" stopOpacity="0.08" />
            <stop offset="40%" stopColor="#7c5cfc" stopOpacity="0.45" />
            <stop offset="75%" stopColor="#7c5cfc" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
          </linearGradient>

          {/* Directional Accent Shard Gradient (Luminous Edge of Momentum) */}
          <linearGradient id="accentShardGradient" x1="240" y1="230" x2="350" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7c5cfc" stopOpacity="0.3" />
            <stop offset="60%" stopColor="#7c5cfc" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>

          {/* Focal Intersection Shimmer */}
          <linearGradient id="focalNexusSheen" x1="220" y1="190" x2="280" y2="250" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#7c5cfc" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#121319" stopOpacity="0.4" />
          </linearGradient>

          {/* Ambient Core Glow */}
          <radialGradient id="ambientCoreGlow" cx="255" cy="225" r="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7c5cfc" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#7c5cfc" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Core Radial Glow */}
        <circle cx="255" cy="225" r="145" fill="url(#ambientCoreGlow)" />

        {/* ============================================================ */}
        {/* LAYER 1: Structural Details (Architectural Reference Frames) */}
        {/* ============================================================ */}
        <g ref={structuralLayerRef} id="about-visual-structural-details">
          {/* Gallery Framing Registration Marks (Top Left & Bottom Right) */}
          <path
            d="M 65 85 L 85 85 M 65 85 L 65 105"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M 435 415 L 415 415 M 435 415 L 435 395"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Ultra-subtle architectural diagonal construction guide */}
          <line
            x1="90"
            y1="410"
            x2="410"
            y2="90"
            stroke="rgba(255, 255, 255, 0.035)"
            strokeWidth="1"
          />
          <line
            x1="120"
            y1="440"
            x2="440"
            y2="120"
            stroke="rgba(124, 92, 252, 0.05)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 2: Primary Form (The Architectural Monolith / Structure)*/}
        {/* ============================================================ */}
        <g ref={primaryFormRef} id="about-visual-primary-form">
          {/* Shadow Facet — Grounds the mass with architectural weight */}
          <polygon
            points="140,165 255,115 275,370 160,420"
            fill="url(#monolithFacetDark)"
            stroke="rgba(255, 255, 255, 0.09)"
            strokeWidth="1"
          />

          {/* Reflective Facet — Highlights dimensional structure */}
          <polygon
            points="255,115 340,175 360,430 275,370"
            fill="url(#monolithFacetSheen)"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1"
          />

          {/* Monolith Central Spine Razor Line */}
          <line
            x1="255"
            y1="115"
            x2="275"
            y2="370"
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth="1.2"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 3: Secondary Form (The Fluid Transformation Plane)     */}
        {/* ============================================================ */}
        <g ref={secondaryFormRef} id="about-visual-secondary-form">
          {/* Sweeping dimensional ribbon threading across the monolithic structure */}
          <path
            d="M 95,295 C 145,215 225,185 295,225 C 375,270 415,215 435,155 L 410,140 C 385,200 355,235 290,200 C 225,165 155,195 110,275 Z"
            fill="url(#transformPlaneGradient)"
            stroke="rgba(124, 92, 252, 0.35)"
            strokeWidth="1"
          />

          {/* Delicate internal contour vector emphasizing flow */}
          <path
            d="M 115,270 C 165,195 235,170 300,210 C 365,250 395,210 415,160"
            fill="none"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
            strokeDasharray="2 4"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 4: Accent Form (Ascending Directional Momentum / Growth)*/}
        {/* ============================================================ */}
        <g ref={accentFormRef} id="about-visual-accent-form">
          {/* Directional Shard cutting diagonally upward */}
          <polygon
            points="255,225 355,90 325,80 238,205"
            fill="url(#accentShardGradient)"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1"
          />

          {/* High-tension leading edge highlight */}
          <line
            x1="255"
            y1="225"
            x2="355"
            y2="90"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeOpacity="0.85"
          />
        </g>

        {/* ============================================================ */}
        {/* LAYER 5: Focal Element (The Synergy Nexus)                   */}
        {/* ============================================================ */}
        <g ref={focalElementRef} id="about-visual-focal-element">
          {/* Rhombus nexus at the dimensional intersection */}
          <polygon
            points="255,195 285,225 255,255 225,225"
            fill="url(#focalNexusSheen)"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1"
          />

          {/* Inner dark counterpoint facet */}
          <polygon
            points="255,205 275,225 255,245 235,225"
            fill="#08080a"
            stroke="rgba(124, 92, 252, 0.6)"
            strokeWidth="1"
          />

          {/* Pure light origin point */}
          <circle
            cx="255"
            cy="225"
            r="3"
            fill="#ffffff"
            stroke="#7c5cfc"
            strokeWidth="1.5"
          />

          {/* Subtle directional trajectory spark */}
          <circle
            cx="315"
            cy="145"
            r="1.75"
            fill="#ffffff"
            opacity="0.8"
          />
        </g>
      </svg>
    </div>
  );
};
