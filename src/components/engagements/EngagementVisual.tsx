import React from 'react';

interface EngagementVisualProps {
  stage: '01' | '02' | '03';
  isActive?: boolean;
}

export const EngagementVisual: React.FC<EngagementVisualProps> = ({ stage, isActive = false }) => {
  return (
    <div
      className="relative w-full h-36 sm:h-40 flex items-center justify-center select-none pointer-events-none overflow-hidden my-3 sm:my-4"
      aria-hidden="true"
    >
      {/* ─────────────────────────────────────────────────────────────
          Stage 01: BASIC — Foundational Sculpted Pedestal
          A solid, minimalist architectural prism grounded in spatial equilibrium.
          ───────────────────────────────────────────────────────────── */}
      {stage === '01' && (
        <svg
          viewBox="0 0 240 160"
          className="w-full h-full max-w-[210px] max-h-[145px] transition-transform duration-700 ease-out group-hover:-translate-y-1.5"
        >
          <defs>
            {/* Ambient base glow */}
            <radialGradient id="v1-ambient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8A0A9D" stopOpacity={isActive ? '0.3' : '0.18'} />
              <stop offset="60%" stopColor="#4C0560" stopOpacity={isActive ? '0.15' : '0.06'} />
              <stop offset="100%" stopColor="#08080a" stopOpacity="0" />
            </radialGradient>

            {/* Top platform facet */}
            <linearGradient id="v1-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#8A0A9D" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#250d30" stopOpacity="0.4" />
            </linearGradient>

            {/* Left shade facet */}
            <linearGradient id="v1-left" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e1838" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0d0e17" stopOpacity="0.95" />
            </linearGradient>

            {/* Right illuminated facet */}
            <linearGradient id="v1-right" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#31255e" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#131424" stopOpacity="0.95" />
            </linearGradient>

            {/* Floating focal prism */}
            <linearGradient id="v1-prism-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="v1-prism-side" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Soft ambient violet pool */}
          <ellipse cx="120" cy="115" rx="65" ry="30" fill="url(#v1-ambient)" />

          {/* Base shadow disc */}
          <ellipse cx="120" cy="118" rx="44" ry="14" fill="#050508" opacity="0.75" />

          {/* Foundational Pedestal Left Face */}
          <polygon
            points="76,96 120,118 120,134 76,112"
            fill="url(#v1-left)"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />

          {/* Foundational Pedestal Right Face */}
          <polygon
            points="120,118 164,96 164,112 120,134"
            fill="url(#v1-right)"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="0.8"
          />

          {/* Foundational Pedestal Top Surface */}
          <polygon
            points="120,74 164,96 120,118 76,96"
            fill="url(#v1-top)"
            stroke="rgba(196, 181, 253, 0.4)"
            strokeWidth="1"
            className="transition-all duration-500 group-hover:stroke-[#c4b5fd]"
          />

          {/* Sleek Specular Edge on Center Ridge */}
          <line
            x1="120"
            y1="74"
            x2="120"
            y2="134"
            stroke="#a78bfa"
            strokeWidth="1.2"
            opacity="0.6"
            className="transition-opacity duration-500 group-hover:opacity-90"
          />

          {/* Floating Minimalist Strategic Core Prism (Floating 18px above pedestal) */}
          <g className="transition-transform duration-700 ease-out group-hover:-translate-y-2">
            <polygon
              points="110,48 120,38 130,48 120,58"
              fill="url(#v1-prism-top)"
              stroke="rgba(255, 255, 255, 0.6)"
              strokeWidth="0.8"
            />
            <polygon
              points="110,48 120,58 120,68 110,58"
              fill="url(#v1-prism-side)"
              stroke="rgba(167, 139, 250, 0.5)"
              strokeWidth="0.8"
            />
            <polygon
              points="120,58 130,48 130,58 120,68"
              fill="url(#v1-prism-side)"
              opacity="0.85"
              stroke="rgba(167, 139, 250, 0.5)"
              strokeWidth="0.8"
            />
            {/* Luminous Core Light */}
            <circle cx="120" cy="53" r="1.5" fill="#ffffff" />
          </g>
        </svg>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Stage 02: START-UP — Ascending Stepped Horizon
          Two fluid, tiered sculptural plinths rising in deliberate progression.
          ───────────────────────────────────────────────────────────── */}
      {stage === '02' && (
        <svg
          viewBox="0 0 240 160"
          className="w-full h-full max-w-[210px] max-h-[145px] transition-transform duration-700 ease-out group-hover:-translate-y-1.5"
        >
          <defs>
            {/* Rich ambient purple-to-cyan aura */}
            <radialGradient id="v2-ambient" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#8A0A9D" stopOpacity={isActive ? '0.35' : '0.22'} />
              <stop offset="50%" stopColor="#4C0560" stopOpacity={isActive ? '0.2' : '0.1'} />
              <stop offset="100%" stopColor="#08080a" stopOpacity="0" />
            </radialGradient>

            {/* Lower Tier Plinth */}
            <linearGradient id="v2-tier1-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#31255e" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="v2-tier1-side" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#221b3d" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0d0e18" stopOpacity="0.95" />
            </linearGradient>

            {/* Elevated Focal Tier Plinth */}
            <linearGradient id="v2-tier2-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="40%" stopColor="#e9d5ff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="v2-tier2-side" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3e2d78" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#141228" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="v2-tier2-right" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f399b" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#1a1835" stopOpacity="0.95" />
            </linearGradient>

            {/* Progression trajectory vector glow */}
            <linearGradient id="v2-trajectory" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.25" />
              <stop offset="70%" stopColor="#8A0A9D" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Deep ambient radiance */}
          <ellipse cx="126" cy="90" rx="75" ry="36" fill="url(#v2-ambient)" />

          {/* TIER 1: Lower Grounded Platform (Left) */}
          <g>
            <polygon
              points="52,98 94,118 94,130 52,110"
              fill="url(#v2-tier1-side)"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.8"
            />
            <polygon
              points="94,118 132,98 132,110 94,130"
              fill="url(#v2-tier1-side)"
              opacity="0.8"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="0.8"
            />
            <polygon
              points="94,78 132,98 94,118 52,98"
              fill="url(#v2-tier1-top)"
              stroke="rgba(167, 139, 250, 0.3)"
              strokeWidth="1"
            />
          </g>

          {/* TIER 2: Elevated Rising Platform (Right - Accelerated Growth) */}
          <g className="transition-transform duration-700 ease-out group-hover:-translate-y-1">
            <polygon
              points="106,62 152,86 152,104 106,80"
              fill="url(#v2-tier2-side)"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="0.8"
            />
            <polygon
              points="152,86 196,62 196,80 152,104"
              fill="url(#v2-tier2-right)"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="0.8"
            />
            <polygon
              points="152,38 196,62 152,86 106,62"
              fill="url(#v2-tier2-top)"
              stroke="rgba(216, 180, 254, 0.6)"
              strokeWidth="1.2"
              className="transition-all duration-500 group-hover:stroke-[#e9d5ff]"
            />

            {/* Glowing Peak Rim Line */}
            <line
              x1="106"
              y1="62"
              x2="152"
              y2="38"
              stroke="#c084fc"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="152"
              y1="38"
              x2="196"
              y2="62"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Elevated Beacon Node */}
            <circle cx="152" cy="38" r="2.5" fill="#ffffff" />
            <circle cx="152" cy="38" r="5" fill="#38bdf8" opacity="0.3" />
          </g>

          {/* Luminous Upward Trajectory Arc Connecting Both Levels */}
          <path
            d="M 94 92 C 112 88, 130 68, 150 42"
            fill="none"
            stroke="url(#v2-trajectory)"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="transition-all duration-500 group-hover:stroke-width-2"
          />
        </svg>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Stage 03: BUSINESS — Full-Scale Interlocking Ecosystem
          A multi-tiered architectural pavilion balancing breadth, structure and apex.
          ───────────────────────────────────────────────────────────── */}
      {stage === '03' && (
        <svg
          viewBox="0 0 240 160"
          className="w-full h-full max-w-[210px] max-h-[145px] transition-transform duration-700 ease-out group-hover:-translate-y-1.5"
        >
          <defs>
            {/* Grand atmospheric indigo-violet glow */}
            <radialGradient id="v3-ambient" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#8A0A9D" stopOpacity={isActive ? '0.35' : '0.24'} />
              <stop offset="45%" stopColor="#4C0560" stopOpacity={isActive ? '0.2' : '0.1'} />
              <stop offset="100%" stopColor="#08080a" stopOpacity="0" />
            </radialGradient>

            {/* Left Foundation Plinth */}
            <linearGradient id="v3-base-l" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1e1838" stopOpacity="0.4" />
            </linearGradient>

            {/* Right Foundation Plinth */}
            <linearGradient id="v3-base-r" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1e1838" stopOpacity="0.4" />
            </linearGradient>

            {/* Central Monolith Core */}
            <linearGradient id="v3-core-face" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4C0560" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#17152b" stopOpacity="0.9" />
            </linearGradient>

            {/* Grand Floating Upper Canopy */}
            <linearGradient id="v3-canopy-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="45%" stopColor="#c084fc" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="v3-canopy-side" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#581c87" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#18112e" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Broad, expansive atmospheric glow */}
          <ellipse cx="120" cy="85" rx="80" ry="38" fill="url(#v3-ambient)" />

          {/* Left Wing Platform */}
          <polygon
            points="46,94 86,114 86,124 46,104"
            fill="#121320"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="86,114 116,98 116,108 86,124"
            fill="#181a2e"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="0.8"
          />
          <polygon
            points="86,76 116,98 86,114 46,94"
            fill="url(#v3-base-l)"
            stroke="rgba(167, 139, 250, 0.25)"
            strokeWidth="1"
          />

          {/* Right Wing Platform */}
          <polygon
            points="124,98 154,114 154,124 124,108"
            fill="#151728"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="0.8"
          />
          <polygon
            points="154,114 194,94 194,104 154,124"
            fill="#1e1b38"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="0.8"
          />
          <polygon
            points="154,76 194,94 154,114 124,98"
            fill="url(#v3-base-r)"
            stroke="rgba(167, 139, 250, 0.25)"
            strokeWidth="1"
          />

          {/* Central Keystone Pillar */}
          <polygon
            points="106,64 134,50 134,104 106,118"
            fill="url(#v3-core-face)"
            stroke="rgba(138, 10, 157, 0.45)"
            strokeWidth="1"
          />

          {/* Spanning Upper Strategic Canopy (Floating Apex) */}
          <g className="transition-transform duration-700 ease-out group-hover:-translate-y-1.5">
            <polygon
              points="74,56 120,78 120,90 74,68"
              fill="url(#v3-canopy-side)"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="0.8"
            />
            <polygon
              points="120,78 166,56 166,68 120,90"
              fill="#2e1065"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="0.8"
            />
            <polygon
              points="120,34 166,56 120,78 74,56"
              fill="url(#v3-canopy-top)"
              stroke="rgba(216, 180, 254, 0.65)"
              strokeWidth="1.2"
              className="transition-all duration-500 group-hover:stroke-white"
            />

            {/* Luminous Apex Ridges */}
            <line
              x1="74"
              y1="56"
              x2="120"
              y2="34"
              stroke="#c084fc"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="120"
              y1="34"
              x2="166"
              y2="56"
              stroke="#38bdf8"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Crown Apex Crystal Node */}
            <circle cx="120" cy="34" r="3" fill="#ffffff" />
            <circle cx="120" cy="34" r="6" fill="#c084fc" opacity="0.35" />
          </g>
        </svg>
      )}
    </div>
  );
};
