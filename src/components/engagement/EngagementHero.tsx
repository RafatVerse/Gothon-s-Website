import React from 'react';

export const EngagementHero: React.FC = () => {
  return (
    <section className="relative w-full pt-28 pb-10 sm:pt-36 sm:pb-16 md:pt-40 md:pb-20 px-4 sm:px-8 lg:px-12 overflow-hidden">
      {/* Ambient background illumination */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[600px] h-[250px] sm:h-[350px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.1) 45%, transparent 70%)',
          transform: 'translate3d(0, 0, 0)',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Left Column: Editorial Headline & Purpose */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="flex items-center gap-2.5 text-[11px] sm:text-xs tracking-wider font-body font-semibold text-[#8A0A9D] mb-3 sm:mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D] animate-pulse" />
            <span>Engagements</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] text-[#f5f5f7]">
            Build what your <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-white via-[#e2e3eb] to-[#e9d5ff] bg-clip-text text-transparent">
              business needs.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-[#9496a4] font-body font-normal leading-relaxed max-w-xl">
            Choose the services you need, shape your engagement, and get a clear estimate before you talk to us.
          </p>

          <p className="mt-2 sm:mt-2.5 text-xs sm:text-sm text-[#71717a] font-body font-normal leading-relaxed max-w-lg">
            No fixed packages. No unnecessary commitments. Just the services your business actually needs.
          </p>

          {/* Quick Step Indicators */}
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/[0.08] flex items-center flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-xs font-body text-[#8b8e9e]">
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-[10px] font-sans font-bold text-white">1</span>
              <span>Select Services</span>
            </div>
            <span className="text-white/20 select-none">→</span>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-[10px] font-sans font-bold text-white">2</span>
              <span>Adjust Quantities</span>
            </div>
            <span className="text-white/20 select-none">→</span>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-[10px] font-sans font-bold text-white">3</span>
              <span>Receive Estimate</span>
            </div>
          </div>
        </div>

        {/* Right Column: Abstract Sculptural Brand Artwork (Scaled Responsively) */}
        <div className="lg:col-span-5 flex items-center justify-center relative select-none pointer-events-none mt-4 lg:mt-0">
          <div className="relative w-full max-w-[220px] sm:max-w-[280px] lg:max-w-[340px] aspect-square flex items-center justify-center">
            {/* Ambient Violet Ring */}
            <div
              className="absolute inset-4 rounded-3xl pointer-events-none"
              style={{
                background: 'radial-gradient(circle at center, rgba(138, 10, 157, 0.22) 0%, rgba(56, 189, 248, 0.05) 50%, transparent 72%)',
                transform: 'translate3d(0, 0, 0)',
              }}
            />

            <svg
              viewBox="0 0 320 320"
              className="w-full h-full transition-transform duration-1000 ease-out"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="hero-block-1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#8A0A9D" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#250d30" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="hero-block-2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#c084fc" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.3" />
                </linearGradient>
                <linearGradient id="hero-side-dark" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1e1638" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#0b0c14" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="hero-side-light" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#332463" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#121324" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#8A0A9D" stopOpacity="0.32" />
                  <stop offset="70%" stopColor="#08080a" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Ambient radial aura */}
              <ellipse cx="160" cy="180" rx="110" ry="55" fill="url(#hero-glow)" />

              {/* Foundation Platform (Isometric Base Step) */}
              <g>
                <polygon
                  points="60,200 160,245 160,265 60,220"
                  fill="url(#hero-side-dark)"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="0.8"
                />
                <polygon
                  points="160,245 260,200 260,220 160,265"
                  fill="url(#hero-side-light)"
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="0.8"
                />
                <polygon
                  points="160,155 260,200 160,245 60,200"
                  fill="url(#hero-block-1)"
                  stroke="rgba(196, 181, 253, 0.45)"
                  strokeWidth="1.2"
                />
              </g>

              {/* Intermediate Strategy Block (Tier 2 Assembling) */}
              <g>
                <polygon
                  points="105,140 160,165 160,185 105,160"
                  fill="url(#hero-side-dark)"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="0.8"
                />
                <polygon
                  points="160,165 215,140 215,160 160,185"
                  fill="url(#hero-side-light)"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="0.8"
                />
                <polygon
                  points="160,115 215,140 160,165 105,140"
                  fill="url(#hero-block-2)"
                  stroke="rgba(216, 180, 254, 0.6)"
                  strokeWidth="1.2"
                />
              </g>

              {/* Apex Geometric Monolith (Representing Calculated Growth) */}
              <g>
                <polygon
                  points="135,90 160,70 185,90 160,110"
                  fill="#ffffff"
                  fillOpacity="0.25"
                  stroke="rgba(255, 255, 255, 0.7)"
                  strokeWidth="1"
                />
                <polygon
                  points="135,90 160,110 160,126 135,106"
                  fill="#8A0A9D"
                  fillOpacity="0.8"
                  stroke="rgba(233, 213, 255, 0.5)"
                  strokeWidth="0.8"
                />
                <polygon
                  points="160,110 185,90 185,106 160,126"
                  fill="#38bdf8"
                  fillOpacity="0.65"
                  stroke="rgba(233, 213, 255, 0.5)"
                  strokeWidth="0.8"
                />
                {/* Luminous beacon crest */}
                <circle cx="160" cy="70" r="3" fill="#ffffff" />
                <circle cx="160" cy="70" r="7" fill="#38bdf8" opacity="0.35" />
              </g>

              {/* Precision alignment guide vector line */}
              <line
                x1="60"
                y1="200"
                x2="160"
                y2="70"
                stroke="rgba(138, 10, 157, 0.35)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
