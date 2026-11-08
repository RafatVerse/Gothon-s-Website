import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EngagementVisual } from './EngagementVisual';
import {
  EngagementData,
  EngagementBillingMode,
  calculateEngagementPrice,
} from '../../data/engagementsData';

export type { EngagementData };

interface EngagementCardProps {
  data: EngagementData;
  billingMode?: EngagementBillingMode;
  isActive?: boolean;
  onExplore?: (tier: string) => void;
  onSeeMoreServices?: (tier: string) => void;
  className?: string;
}

export const EngagementCard: React.FC<EngagementCardProps> = ({
  data,
  billingMode = 'one-time',
  isActive = false,
  onExplore,
  onSeeMoreServices,
  className = '',
}) => {
  const isStartUp = data.name === 'START-UP';
  const isBusiness = data.name === 'BUSINESS';
  const isBasic = data.name === 'BASIC';

  const activeBillingMode: EngagementBillingMode =
    billingMode === 'monthly' ? 'monthly' : 'one-time';
  const displayedPrice = calculateEngagementPrice(data.oneTimeBasePrice, activeBillingMode);

  const handleClick = () => {
    onExplore?.(data.name);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const handleSeeMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSeeMoreServices) {
      onSeeMoreServices(data.name);
    } else {
      onExplore?.(data.name);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label={`Explore ${data.name} engagement`}
      className={`group relative flex flex-col justify-between p-7 sm:p-8 rounded-2xl transition-all duration-500 cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A0A9D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080a] ${
        isStartUp
          ? 'bg-gradient-to-b from-[#250d30]/90 via-[#180920]/85 to-[#0e0714]/90 backdrop-blur-xl border border-[#8A0A9D]/50 hover:border-[#b834ce]/80 shadow-[0_20px_50px_-20px_rgba(138,10,157,0.3)]'
          : isBusiness
          ? 'bg-gradient-to-b from-[#141624]/90 via-[#10121c]/85 to-[#0b0c14]/90 backdrop-blur-xl border border-white/[0.14] hover:border-white/[0.3] shadow-[0_16px_45px_-15px_rgba(0,0,0,0.7)] hover:shadow-[0_24px_55px_-12px_rgba(0,0,0,0.85)]'
          : 'bg-gradient-to-b from-[#11131c]/90 via-[#0e1017]/85 to-[#090a10]/90 backdrop-blur-xl border border-white/[0.1] hover:border-white/[0.25] shadow-[0_16px_45px_-15px_rgba(0,0,0,0.6)]'
      } hover:-translate-y-1.5 ${
        isActive
          ? 'opacity-100 scale-100 border-[#b834ce]/60'
          : 'opacity-90 sm:opacity-100'
      } ${className}`}
    >
      {/* Contained top specular highlight reflecting the tier's architectural depth */}
      {isStartUp ? (
        <>
          <div
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, rgba(138, 10, 157, 0.28) 0%, rgba(76, 5, 96, 0.12) 45%, transparent 70%)',
              transform: 'translate3d(0, 0, 0)',
            }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#e9d5ff]/80 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </>
      ) : isBusiness ? (
        <div
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#818cf8]/50 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      ) : (
        <div
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          TOP BLOCK: Plan Number, Stage Label, Plan Name, Positioning
          ───────────────────────────────────────────────────────────── */}
      <div className="w-full flex flex-col">
        {/* Plan Number & Category Identifier */}
        <div className="flex items-center justify-between w-full mb-3">
          <span className="font-display text-sm sm:text-base font-bold tracking-wider text-[#9d84ff] group-hover:text-white transition-colors duration-300">
            {data.number}
          </span>
          <span className="text-[10px] font-body tracking-wider font-semibold text-[#71717a] group-hover:text-[#a1a1aa] transition-colors">
            {isBasic ? 'Foundation' : isStartUp ? 'Growth' : 'Full scale'}
          </span>
        </div>

        {/* Plan Name */}
        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f5f7] group-hover:text-white transition-colors duration-300">
          {data.name}
        </h3>

        {/* Short Positioning Copy */}
        <p className="mt-2 text-xs sm:text-sm text-[#9da0b0] group-hover:text-[#e4e5ee] font-body font-normal leading-relaxed min-h-[2.5rem] transition-colors duration-300">
          {data.positioning}
        </p>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ABSTRACT ARCHITECTURAL ARTWORK (Visual Progression)
          ───────────────────────────────────────────────────────────── */}
      <EngagementVisual stage={data.number} isActive={isActive} />

      {/* ─────────────────────────────────────────────────────────────
          COMPACT SERVICE PREVIEW
          ───────────────────────────────────────────────────────────── */}
      <div className="w-full mt-2 pt-4 border-t border-white/[0.07] flex flex-col">
        <div className="flex items-center justify-between text-[11px] font-body tracking-wider font-medium text-[#71717a] mb-2.5">
          <span>Curated preview</span>
          <span className="text-[10px] tracking-[0.12em] text-[#52525b]">
            {activeBillingMode === 'monthly' ? 'monthly' : 'one-time'}
          </span>
        </div>

        {/* Small representative list of services with compact frequency */}
        <ul className="space-y-1.5 w-full">
          {data.services.map((service, index) => (
            <li
              key={index}
              className="flex items-center justify-between text-xs text-[#c4c6d4] group-hover:text-[#f0f1f8] transition-colors duration-200 py-0.5"
            >
              <span className="truncate pr-2 font-body font-normal">{service.name}</span>
              <span className="font-body text-xs text-[#71717a] group-hover:text-[#a1a1aa] whitespace-nowrap transition-colors">
                {activeBillingMode === 'monthly'
                  ? service.monthlyQty || '× / month'
                  : service.oneTimeQty || '1×'}
              </span>
            </li>
          ))}
        </ul>

        {/* Subtle "See more services →" link */}
        <div className="mt-3.5 pt-2 flex items-center justify-start">
          <button
            type="button"
            onClick={handleSeeMore}
            className="inline-flex items-center gap-1.5 text-xs font-body tracking-wider font-semibold text-[#9d84ff] hover:text-[#c4b5fd] transition-colors duration-200 cursor-pointer group/link focus:outline-none"
          >
            <span>See more services</span>
            <span className="group-hover/link:translate-x-1 transition-transform duration-200" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          PRICE & CTA SECTION (Approximate Reference, NOT a Checkout)
          ───────────────────────────────────────────────────────────── */}
      <div className="w-full mt-5 pt-4 border-t border-white/[0.08] flex flex-col gap-4">
        {/* Approximate Price Indicator */}
        <div className="flex items-baseline justify-between w-full">
          <div className="flex items-baseline gap-2">
            <span className="text-xs tracking-wider text-[#8b8e9e] font-body font-medium">
              From
            </span>
            <span className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight transition-all duration-300">
              ${displayedPrice}
            </span>
            <span className="text-xs text-[#71717a] font-body font-normal">
              {activeBillingMode === 'monthly' ? '/ mo (approx.)' : '(approx.)'}
            </span>
          </div>

          {activeBillingMode === 'monthly' && (
            <span className="text-[11px] font-body font-semibold tracking-wide text-[#e9d5ff] bg-[#8A0A9D]/20 px-2.5 py-0.5 rounded-full border border-[#8A0A9D]/40">
              10% off
            </span>
          )}
        </div>

        {/* Clear CTA Button */}
        <div className="w-full pt-1 flex items-center justify-between text-xs sm:text-sm font-medium text-[#f5f5f7] group-hover:text-white transition-colors duration-300">
          <span className="tracking-wider text-xs sm:text-sm font-body font-semibold text-[#d8dae5] group-hover:text-white transition-colors duration-300">
            Explore engagement
          </span>
          <div className="w-8 h-8 rounded-full bg-white/[0.04] group-hover:bg-[#8A0A9D]/25 border border-white/[0.08] group-hover:border-[#8A0A9D]/50 flex items-center justify-center transition-all duration-300">
            <ArrowRight className="w-4 h-4 text-[#8A0A9D] group-hover:text-white group-hover:translate-x-0.5 transition-all duration-300 ease-out" />
          </div>
        </div>
      </div>
    </div>
  );
};
