import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EngagementVisual } from './EngagementVisual';

export interface EngagementData {
  number: '01' | '02' | '03';
  name: 'STARTER' | 'GROWTH' | 'ENTERPRISE';
  positioning: string;
}

interface EngagementCardProps {
  data: EngagementData;
  isActive?: boolean;
  onExplore?: (tier: string) => void;
  className?: string;
}

export const EngagementCard: React.FC<EngagementCardProps> = ({
  data,
  isActive = false,
  onExplore,
  className = '',
}) => {
  const isGrowth = data.name === 'GROWTH';

  const handleClick = () => {
    onExplore?.(data.name);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`Explore ${data.name} engagement`}
      className={`group relative flex flex-col justify-between p-7 sm:p-8 md:p-10 rounded-2xl transition-all duration-500 cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080a] ${
        isGrowth
          ? 'bg-gradient-to-b from-[#241f3f]/90 via-[#1c1832]/85 to-[#131122]/90 backdrop-blur-xl border border-[#7c5cfc]/45 hover:border-[#9d84ff]/75 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8),inset_0_1px_1px_0_rgba(255,255,255,0.22)]'
          : 'bg-gradient-to-b from-[#181a26] via-[#141620] to-[#0f1118] border border-white/[0.16] hover:border-white/[0.32] shadow-[0_16px_45px_-15px_rgba(0,0,0,0.7)] hover:shadow-[0_24px_55px_-12px_rgba(0,0,0,0.85)]'
      } hover:-translate-y-1.5 ${
        isActive
          ? 'opacity-100 scale-100 border-[#9d84ff]/60'
          : 'opacity-85 sm:opacity-100'
      } ${className}`}
    >
      {/* Internal accent luminescence and glass reflection for Growth card (strictly contained inside the card) */}
      {isGrowth && (
        <>
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#7c5cfc]/20 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-white/[0.06] via-transparent to-black/20 pointer-events-none rounded-2xl"
            aria-hidden="true"
          />
        </>
      )}

      {/* Top edge specular highlight for crisp glass separation */}
      {isGrowth ? (
        <div
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#c4b5fd]/80 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      ) : (
        <div
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Card Header: Stage Number (clean, no duplicate stage label) */}
      <div className="w-full flex items-center justify-start">
        <span className="font-mono text-xs sm:text-sm tracking-widest text-[#9da0b0] group-hover:text-[#a48aff] transition-colors duration-300">
          {data.number}
        </span>
      </div>

      {/* Abstract Architectural Progression Artwork */}
      <EngagementVisual stage={data.number} isActive={isActive} />

      {/* Card Body: Name, Positioning & Minimal Text CTA */}
      <div className="w-full flex flex-col justify-end mt-4 sm:mt-6">
        <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] text-[#f5f5f7] group-hover:text-white transition-colors duration-300">
          {data.name}
        </h3>

        <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-[#a5a8ba] group-hover:text-[#e4e5ee] font-normal leading-relaxed min-h-[2.75rem] transition-colors duration-300">
          {data.positioning}
        </p>

        {/* Subtle divider & Text-Based CTA */}
        <div className="mt-6 sm:mt-8 pt-4 border-t border-white/[0.1] flex items-center justify-between text-xs sm:text-sm font-medium text-[#f5f5f7] group-hover:text-white transition-colors duration-300">
          <span className="tracking-wide text-xs sm:text-sm text-[#d8dae5] group-hover:text-white transition-colors duration-300">
            Explore engagement
          </span>
          <ArrowRight className="w-4 h-4 text-[#7c5cfc] group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300 ease-out" />
        </div>
      </div>
    </div>
  );
};
