import React from 'react';

interface EngagementVisualProps {
  stage: '01' | '02' | '03';
  isActive?: boolean;
}

export const EngagementVisual: React.FC<EngagementVisualProps> = ({ stage, isActive = false }) => {
  return (
    <div
      className="relative w-full h-36 sm:h-44 md:h-48 flex items-center justify-center select-none pointer-events-none overflow-hidden my-3 sm:my-5"
      aria-hidden="true"
    >
      {/* ─────────────────────────────────────────────────────────────
          Stage 01: STARTER — Focused, Contained Architectural Foundation
          Two intersecting minimal geometric planes creating spatial balance.
          ───────────────────────────────────────────────────────────── */}
      {stage === '01' && (
        <svg
          viewBox="0 0 240 180"
          className="w-full h-full max-w-[220px] max-h-[160px] transition-transform duration-700 ease-out group-hover:-translate-y-1"
        >
          <defs>
            <linearGradient id="starter-plane-fill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={isActive ? '0.04' : '0.02'} />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.08' : '0.03'} />
            </linearGradient>
            <linearGradient id="starter-monolith-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.22' : '0.12'} />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Ambient soft glow centered under the foundational plane */}
          <ellipse
            cx="120"
            cy="115"
            rx="50"
            ry="25"
            fill="#7c5cfc"
            opacity={isActive ? '0.1' : '0.04'}
            className="transition-opacity duration-500 group-hover:opacity-10"
          />

          {/* Base Grounding Plane (Rhomboid isometric floor) */}
          <polygon
            points="70,115 120,92 170,115 120,138"
            fill="url(#starter-plane-fill)"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-white/30"
          />

          {/* Precision inner isometric accent line on base */}
          <line
            x1="85"
            y1="115"
            x2="120"
            y2="99"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />

          {/* Vertical Architectural Monolith Plane */}
          <polygon
            points="105,62 145,44 145,102 105,120"
            fill="url(#starter-monolith-fill)"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-white/40"
          />

          {/* Subtle structural projection guide hairline */}
          <line
            x1="145"
            y1="44"
            x2="145"
            y2="102"
            stroke="#7c5cfc"
            strokeWidth="1.2"
            opacity={isActive ? '0.85' : '0.5'}
            className="transition-opacity duration-500 group-hover:opacity-90"
          />

          {/* Restrained purple top edge highlight */}
          <line
            x1="105"
            y1="62"
            x2="145"
            y2="44"
            stroke="#7c5cfc"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Minimal coordinate registration tick */}
          <line
            x1="65"
            y1="115"
            x2="70"
            y2="115"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Stage 02: GROWTH — Expanded Cascading Planes with Focal Depth
          Three tiered planes ascending in spatial perspective.
          ───────────────────────────────────────────────────────────── */}
      {stage === '02' && (
        <svg
          viewBox="0 0 240 180"
          className="w-full h-full max-w-[220px] max-h-[160px] transition-transform duration-700 ease-out group-hover:-translate-y-1"
        >
          <defs>
            <linearGradient id="growth-plane-low" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="growth-plane-mid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.18' : '0.1'} />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="growth-plane-high" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={isActive ? '0.08' : '0.05'} />
              <stop offset="50%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.28' : '0.16'} />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.04" />
            </linearGradient>
          </defs>

          {/* Richer ambient spatial depth glow */}
          <ellipse
            cx="124"
            cy="95"
            rx="65"
            ry="35"
            fill="#7c5cfc"
            opacity={isActive ? '0.18' : '0.09'}
            className="transition-opacity duration-500 group-hover:opacity-20"
          />

          {/* Tier 1: Lower Grounding Plane */}
          <polygon
            points="55,124 105,101 145,119 95,142"
            fill="url(#growth-plane-low)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-white/25"
          />

          {/* Vertical Structural Guide Lines connecting tiers */}
          <line
            x1="105"
            y1="101"
            x2="105"
            y2="76"
            stroke="rgba(124, 92, 252, 0.3)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <line
            x1="145"
            y1="119"
            x2="145"
            y2="94"
            stroke="rgba(124, 92, 252, 0.3)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Tier 2: Intermediate Ascending Plane */}
          <polygon
            points="95,96 145,73 185,91 135,114"
            fill="url(#growth-plane-mid)"
            stroke="rgba(124, 92, 252, 0.35)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-[#a48aff]"
          />

          {/* Vertical Guide to Elevated Tier */}
          <line
            x1="135"
            y1="68"
            x2="135"
            y2="46"
            stroke="#7c5cfc"
            strokeWidth="1"
            strokeDasharray="2 2"
            opacity="0.6"
          />

          {/* Tier 3: Elevated Floating Primary Plane (Focal Point) */}
          <polygon
            points="70,68 135,39 175,57 110,86"
            fill="url(#growth-plane-high)"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1.2"
            className="transition-colors duration-500 group-hover:stroke-white/50"
          />

          {/* Luminous Purple Accent Crest on Elevated Plane */}
          <line
            x1="70"
            y1="68"
            x2="135"
            y2="39"
            stroke="#7c5cfc"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="transition-colors duration-500 group-hover:stroke-[#a48aff]"
          />
          <line
            x1="135"
            y1="39"
            x2="175"
            y2="57"
            stroke="#7c5cfc"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Delicate architectural alignment tick */}
          <line
            x1="175"
            y1="57"
            x2="182"
            y2="57"
            stroke="#7c5cfc"
            strokeWidth="1.2"
            opacity="0.75"
          />
        </svg>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Stage 03: ENTERPRISE — Comprehensive Multi-Planar Pavilion
          An interconnected spatial matrix balancing canopy and foundations.
          ───────────────────────────────────────────────────────────── */}
      {stage === '03' && (
        <svg
          viewBox="0 0 240 180"
          className="w-full h-full max-w-[220px] max-h-[160px] transition-transform duration-700 ease-out group-hover:-translate-y-1"
        >
          <defs>
            <linearGradient id="enterprise-canopy-fill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={isActive ? '0.07' : '0.03'} />
              <stop offset="50%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.15' : '0.08'} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="enterprise-core-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7c5cfc" stopOpacity={isActive ? '0.22' : '0.12'} />
              <stop offset="100%" stopColor="#7c5cfc" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Broad atmospheric ambient field */}
          <ellipse
            cx="120"
            cy="90"
            rx="75"
            ry="40"
            fill="#7c5cfc"
            opacity={isActive ? '0.15' : '0.07'}
            className="transition-opacity duration-500 group-hover:opacity-15"
          />

          {/* Left Foundation Plinth Plane */}
          <polygon
            points="48,118 92,98 122,111 78,131"
            fill="rgba(255, 255, 255, 0.02)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-white/25"
          />

          {/* Right Foundation Plinth Plane */}
          <polygon
            points="118,118 162,98 192,111 148,131"
            fill="rgba(255, 255, 255, 0.02)"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-white/25"
          />

          {/* Vertical Structural Tie Lines between foundations and canopy */}
          <line
            x1="78"
            y1="64"
            x2="78"
            y2="105"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <line
            x1="162"
            y1="51"
            x2="162"
            y2="98"
            stroke="rgba(124, 92, 252, 0.35)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Central Interlocking Structural Core Plane */}
          <polygon
            points="104,74 140,58 140,114 104,130"
            fill="url(#enterprise-core-fill)"
            stroke="rgba(124, 92, 252, 0.4)"
            strokeWidth="1"
            className="transition-colors duration-500 group-hover:stroke-[#a48aff]"
          />

          {/* Comprehensive Spanning Upper Canopy Plane */}
          <polygon
            points="72,58 152,22 192,40 112,76"
            fill="url(#enterprise-canopy-fill)"
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1.2"
            className="transition-colors duration-500 group-hover:stroke-white/45"
          />

          {/* Internal Structural Rib Line on Canopy */}
          <line
            x1="112"
            y1="40"
            x2="152"
            y2="58"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="1"
          />

          {/* Perimeter Accent Crest on Canopy */}
          <line
            x1="72"
            y1="58"
            x2="152"
            y2="22"
            stroke="#7c5cfc"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="152"
            y1="22"
            x2="192"
            y2="40"
            stroke="#7c5cfc"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Minimal Cardinal Coordinate Registration Notches */}
          <line
            x1="192"
            y1="40"
            x2="198"
            y2="40"
            stroke="#7c5cfc"
            strokeWidth="1.2"
            opacity="0.8"
          />
          <line
            x1="42"
            y1="118"
            x2="48"
            y2="118"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="1"
          />
        </svg>
      )}
    </div>
  );
};
