import React from 'react';
import { EngagementTier } from '../../data/engagementEstimatorData';

interface EngagementLevelSelectorProps {
  currentTier: EngagementTier;
  onTierChange: (tier: EngagementTier) => void;
}

export const EngagementLevelSelector: React.FC<EngagementLevelSelectorProps> = ({
  currentTier,
  onTierChange,
}) => {
  const tiers: { id: EngagementTier; number: string; title: string; subtitle: string }[] = [
    {
      id: 'basic',
      number: '01',
      title: 'BASIC',
      subtitle: 'For businesses getting started.',
    },
    {
      id: 'startup',
      number: '02',
      title: 'START-UP',
      subtitle: 'For businesses building momentum.',
    },
    {
      id: 'business',
      number: '03',
      title: 'BUSINESS',
      subtitle: 'For established businesses ready to scale.',
    },
  ];

  return (
    <div className="w-full mb-8 sm:mb-10">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div>
          <span className="text-[10px] sm:text-xs font-body uppercase tracking-[0.18em] font-semibold text-[#8b8e9e]">
            Stage Calibration
          </span>
          <h2 className="text-base sm:text-lg md:text-xl font-display font-bold uppercase tracking-tight text-[#f5f5f7]">
            Select your operational scale
          </h2>
        </div>
        <span className="text-[11px] sm:text-xs text-[#71717a] font-body hidden sm:inline">
          Pricing adapts dynamically
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
        {tiers.map((t) => {
          const isSelected = currentTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTierChange(t.id)}
              className={`text-left p-3.5 sm:p-4.5 rounded-2xl transition-all duration-300 border cursor-pointer relative overflow-hidden group ${
                isSelected
                  ? 'bg-gradient-to-b from-[#1b1730]/90 to-[#121124]/90 border-[#7c5cfc]/60 shadow-[0_12px_28px_-10px_rgba(124,92,252,0.3)]'
                  : 'bg-white/[0.02] hover:bg-white/[0.04] border-white/[0.08] hover:border-white/[0.2]'
              }`}
            >
              {isSelected && (
                <div
                  className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#a78bfa] to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              )}

              <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                <span
                  className={`text-xs font-sans font-bold tabular-nums tracking-widest ${
                    isSelected ? 'text-[#a78bfa]' : 'text-[#71717a] group-hover:text-[#a1a1aa]'
                  }`}
                >
                  {t.number}
                </span>

                {t.id === 'startup' && (
                  <span className="text-[9px] sm:text-[10px] font-body font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#7c5cfc]/15 text-[#c4b5fd] border border-[#7c5cfc]/30">
                    Recommended
                  </span>
                )}
              </div>

              <div className="text-sm sm:text-base font-display font-bold uppercase tracking-tight text-white mb-0.5 sm:mb-1">
                {t.title}
              </div>

              <p className="text-[11px] sm:text-xs font-body text-[#9496a4] leading-relaxed">
                {t.subtitle}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
