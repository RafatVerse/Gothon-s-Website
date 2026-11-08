import React, { useEffect, useState } from 'react';

// Direct static Vite asset imports for guaranteed 100% resolution & bundling
import graphicDesignImg from '../../assets/graphic-design.png';
import videoEditingImg from '../../assets/video-editing.png';
import socialMediaManagementImg from '../../assets/social-media-management.png';
import digitalMarketingImg from '../../assets/digital-marketing.png';
import leadGenerationImg from '../../assets/lead-generation.png';
import webDesignDevelopmentImg from '../../assets/web-design-development.png';
import threeDDesignImg from '../../assets/3d-design.png';
import brandingImg from '../../assets/branding.png';

export interface ServiceVisualProps {
  index: number;
  isActive: boolean;
  intensity: number; // 0 (far) to 1 (active center)
  serviceId?: string;
  serviceTitle?: string;
}

export const SERVICE_ID_ORDER = [
  'graphic-design',
  'video-editing',
  'social-media-management',
  'digital-marketing',
  'lead-generation',
  'web-design-development',
  '3d-design',
  'branding',
];

export const SERVICE_IMAGES_BY_ID: Record<string, string> = {
  'graphic-design': graphicDesignImg,
  'video-editing': videoEditingImg,
  'social-media-management': socialMediaManagementImg,
  'digital-marketing': digitalMarketingImg,
  'lead-generation': leadGenerationImg,
  'web-design-development': webDesignDevelopmentImg,
  '3d-design': threeDDesignImg,
  'branding': brandingImg,
};

export const SERVICE_IMAGES_BY_INDEX: string[] = [
  graphicDesignImg,
  videoEditingImg,
  socialMediaManagementImg,
  digitalMarketingImg,
  leadGenerationImg,
  webDesignDevelopmentImg,
  threeDDesignImg,
  brandingImg,
];

/**
 * 1:1 SERVICE VISUAL SYSTEM
 *
 * Uses direct bundled PNG artwork for the 8 services with guaranteed resolution.
 * Also supports public fallback paths if custom assets are dropped into /assets/services/.
 */
const ServiceVisualComponent: React.FC<ServiceVisualProps> = ({
  index,
  isActive,
  intensity,
  serviceId,
  serviceTitle,
}) => {
  const currentId = serviceId || SERVICE_ID_ORDER[index] || 'service';
  const bundledAsset = SERVICE_IMAGES_BY_ID[currentId] || SERVICE_IMAGES_BY_INDEX[index];
  const primarySrc = bundledAsset || `/assets/services/${currentId}.png`;
  const alternateSrc = `/assets/services/${currentId}.png`;

  const [imgSrc, setImgSrc] = useState<string>(primarySrc);
  const [hasImageLoaded, setHasImageLoaded] = useState<boolean>(true);
  const [hasFailedAll, setHasFailedAll] = useState<boolean>(false);

  useEffect(() => {
    const src = bundledAsset || `/assets/services/${currentId}.png`;
    setImgSrc(src);
    setHasImageLoaded(true);
    setHasFailedAll(false);
  }, [bundledAsset, currentId]);

  const handleImgLoad = () => {
    setHasImageLoaded(true);
    setHasFailedAll(false);
  };

  const handleImgError = () => {
    if (imgSrc !== alternateSrc) {
      setImgSrc(alternateSrc);
    } else {
      setHasFailedAll(true);
      setHasImageLoaded(false);
    }
  };

  const strokeHighlight = isActive ? 'rgba(255, 255, 255, 0.32)' : 'rgba(255, 255, 255, 0.08)';

  return (
    <div
      className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 lg:w-60 lg:h-60 xl:w-64 xl:h-64 aspect-square mx-auto flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Restrained atmospheric purple ambient illumination — 60fps GPU Composited without heavy filter blur */}
      <div
        className="service-visual-glow absolute inset-1 sm:inset-2 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.28) 0%, rgba(138, 10, 157, 0.12) 40%, rgba(76, 5, 96, 0.04) 60%, transparent 75%)',
          opacity: 0.3 + intensity * 0.7,
          transform: isActive ? 'scale3d(1.06, 1.06, 1)' : 'scale3d(0.94, 0.94, 1)',
          transition: 'transform 0.35s ease-out, opacity 0.35s ease-out',
        }}
      />

      {/* 1:1 PNG Service Artwork Layer */}
      {!hasFailedAll && (
        <img
          src={imgSrc}
          alt={serviceTitle || currentId}
          onLoad={handleImgLoad}
          onError={handleImgError}
          className={`relative z-10 w-full h-full object-contain p-2 transition-all duration-300 will-change-transform ${
            hasImageLoaded ? 'opacity-100' : 'opacity-0 absolute pointer-events-none'
          }`}
          style={{
            transform: isActive ? 'scale3d(1.04, 1.04, 1)' : 'scale3d(0.95, 0.95, 1)',
            filter: isActive
              ? 'drop-shadow(0 16px 30px rgba(138, 10, 157, 0.35)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.8))'
              : 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.7))',
          }}
          loading="eager"
        />
      )}

      {/* Fallback to SVG abstract artwork when PNG is loading or not yet provided */}
      {(!hasImageLoaded || hasFailedAll) && (
        <svg
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 w-full h-full overflow-visible will-change-transform"
        >
        <defs>
          {/* Shared Material 1: Architectural Monolith Dark Facet */}
          <linearGradient id={`monoDark-${index}`} x1="120" y1="90" x2="280" y2="330" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#222430" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#13141a" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#0a0a0e" stopOpacity="1" />
          </linearGradient>

          {/* Shared Material 2: Architectural Beveled Sheen Facet */}
          <linearGradient id={`monoSheen-${index}`} x1="100" y1="80" x2="300" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#323547" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#1e202c" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#101117" stopOpacity="0.98" />
          </linearGradient>

          {/* Shared Material 3: Translucent Violet Transformation Plane */}
          <linearGradient id={`purplePlane-${index}`} x1="80" y1="120" x2="320" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity={0.12 + intensity * 0.12} />
            <stop offset="45%" stopColor="#8A0A9D" stopOpacity={0.42 + intensity * 0.35} />
            <stop offset="85%" stopColor="#c084fc" stopOpacity={0.2 + intensity * 0.28} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0.04} />
          </linearGradient>

          {/* Shared Material 4: Luminous Directional Accent Edge */}
          <linearGradient id={`accentEdge-${index}`} x1="90" y1="280" x2="310" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4C0560" stopOpacity="0.4" />
            <stop offset="65%" stopColor="#8A0A9D" stopOpacity={0.85 + intensity * 0.15} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0.95} />
          </linearGradient>

          {/* Shared Ambient Core Radial Glow */}
          <radialGradient id={`ambientCore-${index}`} cx="200" cy="200" r="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8A0A9D" stopOpacity={0.20 + intensity * 0.2} />
            <stop offset="50%" stopColor="#4C0560" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#4C0560" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Core Radial Glow */}
        <circle cx="200" cy="200" r="140" fill={`url(#ambientCore-${index})`} />

        {/* ========================================================================= */}
        {/* SHARED ARCHITECTURAL FOUNDATION: Precision Registration Brackets & Datum  */}
        {/* ========================================================================= */}
        <g stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" strokeLinecap="round">
          {/* Top-Left Registration Mark */}
          <path d="M 65 85 L 85 85 M 65 85 L 65 105" />
          {/* Bottom-Right Registration Mark */}
          <path d="M 335 315 L 315 315 M 335 315 L 335 295" />
          {/* Faint Architectural Datum Guide Line */}
          <line x1="85" y1="325" x2="315" y2="325" stroke="rgba(255, 255, 255, 0.035)" />
        </g>

        {/* ========================================================================= */}
        {/* THE 8 DISTINCT ARCHITECTURAL EXPRESSIONS                                  */}
        {/* ========================================================================= */}

        {index === 0 && (
          /* 1. GRAPHIC DESIGN: Layered Dimensional Planes & Compositional Tension */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02) translate(-4, -4)' : 'scale(1)'}>
            {/* Rear obsidian plane */}
            <rect
              x="125"
              y="115"
              width="150"
              height="180"
              rx="6"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
              transform="rotate(-5 200 205)"
            />
            {/* Intersecting translucent purple plane */}
            <rect
              x="100"
              y="145"
              width="160"
              height="135"
              rx="8"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.45)"
              strokeWidth="1.2"
              transform="rotate(3 180 212)"
            />
            {/* Floating foreground precision structural frame */}
            <rect
              x="145"
              y="95"
              width="145"
              height="165"
              rx="5"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
              transform="rotate(6 217 177)"
            />
            {/* Razor-sharp luminous top accent edge */}
            <line x1="135" y1="102" x2="275" y2="116" stroke={`url(#accentEdge-${index})`} strokeWidth="1.8" strokeLinecap="round" />
            {/* Editorial focal pin */}
            <circle cx="195" cy="190" r="3" fill="#ffffff" />
            <circle cx="195" cy="190" r="7" stroke="rgba(138, 10, 157, 0.55)" strokeWidth="1" strokeDasharray="2 3" />
          </g>
        )}

        {index === 1 && (
          /* 2. VIDEO EDITING: Sequential Spatial Depth & Temporal Rhythm */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02) translate(-2, -3)' : 'scale(1)'}>
            {/* Tier 1 (Rear Cadence Plane) */}
            <rect
              x="95"
              y="105"
              width="115"
              height="160"
              rx="4"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="1"
              transform="rotate(-8 152 185)"
            />
            {/* Tier 2 (Mid Sheen Plane) */}
            <rect
              x="135"
              y="120"
              width="120"
              height="160"
              rx="4"
              fill={`url(#monoSheen-${index})`}
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1"
              transform="rotate(-2 195 200)"
            />
            {/* Tier 3 (Foreground Violet Plane) */}
            <rect
              x="175"
              y="135"
              width="125"
              height="160"
              rx="4"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.5)"
              strokeWidth="1.2"
              transform="rotate(4 237 215)"
            />
            {/* Continuous horizontal cadence datum line cutting through tiers */}
            <line x1="75" y1="200" x2="325" y2="200" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1" />
            <line x1="140" y1="200" x2="295" y2="200" stroke={`url(#accentEdge-${index})`} strokeWidth="1.8" strokeLinecap="round" />
            {/* Temporal cadence ticks along datum */}
            <line x1="150" y1="194" x2="150" y2="206" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1" />
            <line x1="190" y1="194" x2="190" y2="206" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1" />
            <line x1="235" y1="192" x2="235" y2="208" stroke="#8A0A9D" strokeWidth="1.5" />
            <line x1="280" y1="194" x2="280" y2="206" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        )}

        {index === 2 && (
          /* 3. SOCIAL MEDIA MANAGEMENT: Modular Interlocking Planes & Coordinated Symmetry */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02)' : 'scale(1)'}>
            {/* Balanced 4-facet modular array in dynamic tension */}
            {/* Facet Top-Left */}
            <rect
              x="105"
              y="105"
              width="85"
              height="85"
              rx="12"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Facet Top-Right (Active violet accent plane) */}
            <rect
              x="210"
              y="95"
              width="85"
              height="95"
              rx="14"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.45)"
              strokeWidth="1.2"
            />
            {/* Facet Bottom-Left (Sheen plane) */}
            <rect
              x="95"
              y="210"
              width="95"
              height="85"
              rx="14"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
            />
            {/* Facet Bottom-Right */}
            <rect
              x="210"
              y="210"
              width="85"
              height="85"
              rx="12"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Interlocking coordinated structural boundary loop */}
            <rect
              x="135"
              y="135"
              width="130"
              height="130"
              rx="22"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth="1"
              fill="none"
              strokeDasharray="4 6"
            />
            <path
              d="M 135 170 L 135 155 Q 135 135 155 135 L 180 135"
              stroke={`url(#accentEdge-${index})`}
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
            {/* Central harmonic synthesis pin */}
            <circle cx="200" cy="200" r="3.5" fill="#ffffff" />
          </g>
        )}

        {index === 3 && (
          /* 4. DIGITAL MARKETING: Ascending Structural Monolith & Upward Velocity */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02) translate(0, -4)' : 'scale(1)'}>
            {/* Ascending Architectural Base Monolith (Rising from bottom-left to top-right) */}
            <polygon
              points="100,290 160,310 295,130 255,95 185,185 125,235"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Ascending Translucent Folded Ribbon (Confident upward expansion) */}
            <polygon
              points="125,265 195,180 305,80 275,65 180,165 95,245"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.5)"
              strokeWidth="1.2"
            />
            {/* Front Sheen Facet */}
            <polygon
              points="160,310 295,130 280,110 145,290"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
            />
            {/* Razor-sharp Ascending Skyward Blade Edge (Unmistakable positive momentum) */}
            <line
              x1="90"
              y1="250"
              x2="310"
              y2="60"
              stroke={`url(#accentEdge-${index})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Architectural Vertical Elevation Markers */}
            <line x1="210" y1="160" x2="210" y2="240" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="280" y1="80" x2="280" y2="180" stroke="rgba(138, 10, 157, 0.4)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="310" cy="60" r="3.5" fill="#ffffff" />
          </g>
        )}

        {index === 4 && (
          /* 5. LEAD GENERATION: Convergent Spatial Nexus & Magnetic Focal Architecture */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02)' : 'scale(1)'}>
            {/* Left Cantilevered Inward Wedge */}
            <polygon
              points="75,120 175,170 175,230 75,280"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            <line x1="75" y1="120" x2="175" y2="170" stroke={strokeHighlight} strokeWidth="1" />

            {/* Right Cantilevered Inward Wedge */}
            <polygon
              points="325,120 225,170 225,230 325,280"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            <line x1="225" y1="170" x2="325" y2="120" stroke={strokeHighlight} strokeWidth="1" />

            {/* Central Translucent Focal Blade Piercing the Aperture */}
            <polygon
              points="170,80 230,110 230,290 170,320"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.45)"
              strokeWidth="1.2"
            />

            {/* Precision Horizontal Alignment Vector */}
            <line x1="60" y1="200" x2="340" y2="200" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" />
            <line x1="130" y1="200" x2="270" y2="200" stroke={`url(#accentEdge-${index})`} strokeWidth="1.8" strokeLinecap="round" />

            {/* Radiant Core Nexus Anchor */}
            <circle cx="200" cy="200" r="4.5" fill="#ffffff" />
            <circle cx="200" cy="200" r="14" stroke="rgba(138, 10, 157, 0.6)" strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}

        {index === 5 && (
          /* 6. WEB DESIGN & DEVELOPMENT: Architectural Tectonic Framework & Interlocking Slabs */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02) translate(-2, -2)' : 'scale(1)'}>
            {/* Primary Vertical Obsidian Monolith Column */}
            <rect
              x="170"
              y="75"
              width="95"
              height="240"
              rx="6"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Interlocking Translucent Cantilever Beam */}
            <rect
              x="85"
              y="155"
              width="230"
              height="72"
              rx="6"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.4)"
              strokeWidth="1.2"
            />
            {/* Foreground Architectural Beveled Plate */}
            <rect
              x="135"
              y="125"
              width="115"
              height="125"
              rx="6"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
            />
            {/* Architectural L-Frame Datum Guide */}
            <path
              d="M 85 240 L 85 95 L 285 95"
              stroke={`url(#accentEdge-${index})`}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            {/* Tectonic joint pins */}
            <circle cx="150" cy="140" r="2.5" fill="#ffffff" />
            <circle cx="235" cy="140" r="2.5" fill="#ffffff" />
            <circle cx="192" cy="190" r="3" fill="#8A0A9D" />
          </g>
        )}

        {index === 6 && (
          /* 7. 3D DESIGN: Spatial Volumetric Polyhedron & Intersecting Dimensional Slices */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02)' : 'scale(1)'}>
            {/* Top Light-Catching Violet Facet */}
            <polygon
              points="200,85 295,135 200,185 105,135"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.5)"
              strokeWidth="1.2"
            />
            {/* Left Shadow Facet */}
            <polygon
              points="105,135 200,185 200,295 105,245"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Right Sheen Facet */}
            <polygon
              points="200,185 295,135 295,245 200,295"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
            />
            {/* Floating Translucent Planar Cross-Section Passing Through Volume */}
            <polygon
              points="75,175 245,125 325,195 155,245"
              fill="rgba(138, 10, 157, 0.12)"
              stroke={`url(#accentEdge-${index})`}
              strokeWidth="1.4"
              strokeDasharray="8 4"
            />
            {/* Central Axial Highlight Spine */}
            <line x1="200" y1="85" x2="200" y2="295" stroke="#ffffff" strokeWidth="1.4" opacity={0.65 + intensity * 0.35} />
            <circle cx="200" cy="185" r="3.5" fill="#ffffff" />
          </g>
        )}

        {index === 7 && (
          /* 8. BRANDING: Monolithic Identity Totem & Harmonious Synthesis */
          <g className="transition-transform duration-300 ease-out" transform={isActive ? 'scale(1.02) translate(0, -2)' : 'scale(1)'}>
            {/* Left Pillar Facet */}
            <polygon
              points="180,75 200,65 200,320 180,330"
              fill={`url(#monoSheen-${index})`}
              stroke={strokeHighlight}
              strokeWidth="1"
            />
            {/* Right Pillar Facet */}
            <polygon
              points="200,65 220,75 220,330 200,320"
              fill={`url(#monoDark-${index})`}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
            {/* Balanced Harmonious Curved Translucent Collar */}
            <rect
              x="90"
              y="155"
              width="220"
              height="80"
              rx="40"
              fill={`url(#purplePlane-${index})`}
              stroke="rgba(138, 10, 157, 0.45)"
              strokeWidth="1.2"
            />
            {/* Floating Identity Axis Plumbline */}
            <line
              x1="200"
              y1="45"
              x2="200"
              y2="350"
              stroke={`url(#accentEdge-${index})`}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Monolithic Pinnacle Crown Ring */}
            <ellipse
              cx="200"
              cy="115"
              rx="55"
              ry="18"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="1"
              fill="none"
              strokeDasharray="4 6"
            />
            {/* Synthesis Summit Node */}
            <circle cx="200" cy="65" r="4" fill="#ffffff" />
          </g>
        )}
      </svg>
      )}
    </div>
  );
};

export const ServiceVisual = React.memo(ServiceVisualComponent);
