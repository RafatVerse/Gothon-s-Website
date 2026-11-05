import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * AboutHeroVisual
 * Ascending Architectural Structure: decision → step → progress → growth
 * 
 * Distinct from the Home About visual:
 * - A monolithic tiered assembly of carefully positioned geometric blocks
 * - Beveled isometric surfaces in dark obsidian, deep violet, and electric blue
 * - Subtle ambient illumination defining selected facets
 * - Restrained entrance reveal & subtle scroll-linked parallax
 */
export const AboutHeroVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const ambientGlowRef = useRef<SVGGElement>(null);
  const tier1Ref = useRef<SVGGElement>(null); // Decision Base
  const tier2Ref = useRef<SVGGElement>(null); // Step Platform
  const tier3Ref = useRef<SVGGElement>(null); // Progress Monolith
  const tier4Ref = useRef<SVGGElement>(null); // Growth Apex Beacon
  const guideLinesRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Entrance sequence on load
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (ambientGlowRef.current) {
        tl.fromTo(
          ambientGlowRef.current,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 1.2 }
        );
      }

      if (guideLinesRef.current) {
        tl.fromTo(
          guideLinesRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.8 },
          '-=0.8'
        );
      }

      // Staggered upward assembly of architectural blocks
      const tiers = [tier1Ref.current, tier2Ref.current, tier3Ref.current, tier4Ref.current];
      tl.fromTo(
        tiers,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power2.out',
        },
        '-=0.6'
      );

      // 2. Subtle, restrained scroll parallax (never pinned, purely passive)
      if (tier3Ref.current) {
        gsap.to(tier3Ref.current, {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      if (tier4Ref.current) {
        gsap.to(tier4Ref.current, {
          y: -38,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.4,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      id="about-hero-artwork"
      className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[480px] aspect-square flex items-center justify-center select-none"
    >
      {/* Ambient background studio glow */}
      <div
        aria-hidden="true"
        className="absolute inset-4 bg-gradient-to-tr from-[#8A0A9D]/[0.18] via-[#4C0560]/[0.12] to-[#38bdf8]/[0.06] blur-[80px] rounded-full pointer-events-none"
      />

      <svg
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full will-change-transform"
        aria-label="Abstract ascending architectural structure representing deliberate strategy and growth"
      >
        <defs>
          {/* Obsidian & Violet Shading Gradients */}
          <linearGradient id="heroFacetDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1f2b" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#12131b" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#0a0a0f" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="heroFacetLit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#323447" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#212332" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#141520" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="heroFacetTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3d3856" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#252438" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#161724" stopOpacity="1" />
          </linearGradient>

          {/* Active Accent Gradient for Progress Monolith */}
          <linearGradient id="monolithActiveFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.35" />
            <stop offset="45%" stopColor="#26213f" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#11121d" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="beaconGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="35%" stopColor="#e9d5ff" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#8A0A9D" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>

          <radialGradient id="heroCenterRadial" cx="260" cy="250" r="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#4C0560" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#8A0A9D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Layer */}
        <g ref={ambientGlowRef} id="about-hero-ambient">
          <circle cx="260" cy="250" r="180" fill="url(#heroCenterRadial)" />
        </g>

        {/* Precision Registration & Calculation Guides */}
        <g ref={guideLinesRef} id="about-hero-guides">
          {/* Subtle axis angles */}
          <line
            x1="80"
            y1="430"
            x2="420"
            y2="100"
            stroke="rgba(138, 10, 157, 0.18)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <line
            x1="140"
            y1="440"
            x2="460"
            y2="140"
            stroke="rgba(255, 255, 255, 0.04)"
            strokeWidth="1"
          />
          {/* Registration marks */}
          <path
            d="M 60 70 L 76 70 M 60 70 L 60 86"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M 440 430 L 424 430 M 440 430 L 440 414"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>

        {/* ============================================================ */}
        {/* TIER 1: The Decision Base (Broad Grounded Anchor)            */}
        {/* ============================================================ */}
        <g ref={tier1Ref} id="hero-tier-1">
          {/* Bottom Shadow Plate */}
          <polygon
            points="90,410 180,445 180,458 90,423"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.06)"
            strokeWidth="0.8"
          />
          <polygon
            points="180,445 270,410 270,423 180,458"
            fill="url(#heroFacetLit)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          {/* Top Surface */}
          <polygon
            points="180,375 270,410 180,445 90,410"
            fill="url(#heroFacetTop)"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />
          {/* Tactical coordinate pin */}
          <circle cx="180" cy="410" r="3" fill="#8A0A9D" opacity="0.75" />
        </g>

        {/* ============================================================ */}
        {/* TIER 2: The Step Platform (Elevated Intermediate Foundation) */}
        {/* ============================================================ */}
        <g ref={tier2Ref} id="hero-tier-2">
          {/* Left Face */}
          <polygon
            points="170,335 250,370 250,395 170,360"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          {/* Right Face */}
          <polygon
            points="250,370 330,335 330,360 250,395"
            fill="url(#heroFacetLit)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="0.8"
          />
          {/* Top Surface */}
          <polygon
            points="250,300 330,335 250,370 170,335"
            fill="url(#monolithActiveFace)"
            stroke="rgba(138, 10, 157, 0.55)"
            strokeWidth="1.2"
          />
          {/* Precision Alignment Hatch */}
          <line
            x1="250"
            y1="315"
            x2="250"
            y2="355"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        </g>

        {/* ============================================================ */}
        {/* TIER 3: The Progress Monolith (Central Upward Vector)        */}
        {/* ============================================================ */}
        <g ref={tier3Ref} id="hero-tier-3">
          {/* Main Upright Column Facet - Shadowed */}
          <polygon
            points="215,310 250,295 258,160 228,172"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
          />
          {/* Main Upright Column Facet - Illuminated */}
          <polygon
            points="250,295 285,310 292,172 258,160"
            fill="url(#heroFacetLit)"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="1"
          />
          {/* Central Razor Specular Edge */}
          <line
            x1="250"
            y1="295"
            x2="258"
            y2="160"
            stroke="rgba(255, 255, 255, 0.65)"
            strokeWidth="1.2"
          />

          {/* Strategic Interlocking Collar */}
          <polygon
            points="220,175 258,160 296,175 258,188"
            fill="#1c1d2a"
            stroke="rgba(138, 10, 157, 0.7)"
            strokeWidth="1"
          />

          {/* Upper Stepped Riser Neck */}
          <polygon
            points="230,158 258,148 252,110 224,118"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
          />
          <polygon
            points="258,148 286,158 280,118 252,110"
            fill="url(#heroFacetLit)"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
          />
          <line
            x1="258"
            y1="148"
            x2="252"
            y2="110"
            stroke="rgba(255, 255, 255, 0.7)"
            strokeWidth="1.2"
          />
        </g>

        {/* ============================================================ */}
        {/* TIER 4: The Growth Apex & Beacon (Deliberate Climax)         */}
        {/* ============================================================ */}
        <g ref={tier4Ref} id="hero-tier-4">
          {/* Ascending Cantilever Step to the Upper Right */}
          <polygon
            points="310,215 375,245 375,262 310,232"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="375,245 440,215 440,232 375,262"
            fill="url(#heroFacetLit)"
            stroke="rgba(56, 189, 248, 0.2)"
            strokeWidth="0.8"
          />
          <polygon
            points="375,185 440,215 375,245 310,215"
            fill="url(#monolithActiveFace)"
            stroke="rgba(56, 189, 248, 0.5)"
            strokeWidth="1.2"
          />

          {/* Diamond Finial on the Main Monolith (Apex Crown) */}
          <polygon
            points="224,118 252,110 274,80 246,88"
            fill="url(#heroFacetDark)"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />
          <polygon
            points="252,110 280,118 274,80"
            fill="url(#beaconGlowGrad)"
            stroke="rgba(255, 255, 255, 0.5)"
            strokeWidth="1.2"
          />

          {/* The High-Precision Zenith Spark */}
          <circle cx="274" cy="80" r="4" fill="#ffffff" stroke="#8A0A9D" strokeWidth="1.5" />
          <circle cx="274" cy="80" r="10" fill="none" stroke="rgba(138, 10, 157, 0.45)" strokeWidth="1" />

          {/* Growth Vector Trajectory Line (Deliberate Move Forward) */}
          <path
            d="M 180,375 C 220,320 280,260 375,200"
            fill="none"
            stroke="url(#beaconGlowGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Tactical Target Reticle at Upper Reach */}
          <line x1="375" y1="190" x2="375" y2="210" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="365" y1="200" x2="385" y2="200" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="375" cy="200" r="3" fill="#ffffff" />
        </g>
      </svg>
    </div>
  );
};
