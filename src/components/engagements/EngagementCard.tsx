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
      className={`group relative flex flex-col justify-between p-7 sm:p-8 md:p-10 rounded-2xl transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c5cfc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080a] ${
        isGrowth
          ? 'bg-gradient-to-b from-[#1c1833] via-[#161326] to-[#120f20] border border-[#7c5cfc]/50 hover:border-[#7c5cfc]/80 shadow-[0_16px_45px_-12px_rgba(124,92,252,0.28)] hover:shadow-[0_24px_55px_-10px_rgba(124,92,252,0.38)]'
          : 'bg-gradient-to-b from-[#181a26] via-[#141620] to-[#0f1118] border border-white/[0.16] hover:border-white/[0.32] shadow-[0_16px_45px_-15px_rgba(0,0,0,0.7)] hover:shadow-[0_24px_55px_-12px_rgba(0,0,0,0.85)]'
      } hover:-translate-y-1.5 ${
        isActive
          ? 'opacity-100 scale-100 border-white/[0.3]'
          : 'opacity-85 sm:opacity-100'
      } ${className}`}
    >
      {/* Top edge specular highlight for crisp card separation */}
      {isGrowth ? (
        <div
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#9d84ff] to-transparent pointer-events-none"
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
