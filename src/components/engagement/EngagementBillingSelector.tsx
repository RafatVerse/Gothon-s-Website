import React from 'react';
import { BillingCadence } from '../../data/engagementEstimatorData';

interface EngagementBillingSelectorProps {
  cadence: BillingCadence;
  onCadenceChange: (cadence: BillingCadence) => void;
}

export const EngagementBillingSelector: React.FC<EngagementBillingSelectorProps> = ({
  cadence,
  onCadenceChange,
}) => {
  return (
    <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 md:p-6 rounded-2xl bg-gradient-to-r from-white/[0.03] to-white/[0.01] border border-white/[0.08] backdrop-blur-sm">
      <div className="flex flex-col">
        <span className="text-[10px] sm:text-[11px] font-body uppercase tracking-[0.18em] font-semibold text-[#8b8e9e]">
          Billing Cadence
        </span>
        <span className="text-xs sm:text-sm md:text-base font-body text-[#f5f5f7] font-medium mt-0.5">
          {cadence === 'one-time'
            ? 'Individual milestone & project-based scope'
            : 'Ongoing partnership with active 10% monthly discount'}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 self-start sm:self-center">
        <div
          role="radiogroup"
          aria-label="Billing cadence selector"
          className="inline-flex items-center p-1 rounded-full bg-white/[0.04] border border-white/[0.1]"
        >
          <button
            type="button"
            role="radio"
            aria-checked={cadence === 'one-time'}
            onClick={() => onCadenceChange('one-time')}
            className={`px-3.5 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-body tracking-[0.14em] uppercase transition-all duration-300 cursor-pointer ${
              cadence === 'one-time'
                ? 'bg-white text-[#08080a] font-bold shadow-md'
                : 'text-[#9496a4] font-medium hover:text-white'
            }`}
          >
            ONE-TIME
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={cadence === 'monthly'}
            onClick={() => onCadenceChange('monthly')}
            className={`px-3.5 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-body tracking-[0.14em] uppercase transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
              cadence === 'monthly'
                ? 'bg-[#7c5cfc] text-white font-bold shadow-[0_0_18px_rgba(124,92,252,0.4)]'
                : 'text-[#9496a4] font-medium hover:text-white'
            }`}
          >
            <span>MONTHLY</span>
            <span
              className={`text-[9px] sm:text-[10px] tracking-normal font-sans font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                cadence === 'monthly'
                  ? 'bg-black/25 text-white'
                  : 'bg-[#7c5cfc]/20 text-[#c4b5fd]'
              }`}
            >
              -10%
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
