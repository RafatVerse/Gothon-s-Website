import React from 'react';
import { Check, Plus } from 'lucide-react';
import { ADD_ON_GROUPS } from '../../data/engagementEstimatorData';

interface AddOnsSectionProps {
  selectedAddOns: string[];
  onToggleAddOn: (name: string) => void;
}

export const AddOnsSection: React.FC<AddOnsSectionProps> = ({
  selectedAddOns,
  onToggleAddOn,
}) => {
  return (
    <section className="w-full mt-14 sm:mt-18 pt-10 sm:pt-14 border-t border-white/[0.08]">
      <div className="max-w-2xl mb-8 sm:mb-10">
        <span className="text-[10px] sm:text-xs font-body uppercase tracking-[0.2em] font-semibold text-[#8A0A9D]">
          05 — Specialized Add-Ons
        </span>
        <h2 className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-display font-bold uppercase tracking-tight text-[#f5f5f7]">
          Need something beyond core services?
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-[#9496a4] font-body leading-relaxed">
          Explore additional capabilities you can attach to your engagement. Add-on deliverables are estimated based on your bespoke project scope and confirmed during consultation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {ADD_ON_GROUPS.map((group) => (
          <div
            key={group.id}
            className="flex flex-col p-4 sm:p-5 md:p-6 rounded-2xl bg-white/[0.02] border border-white/[0.07] backdrop-blur-sm"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
              <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-tight text-white">
                {group.categoryName}
              </h3>
              <span className="text-[9px] sm:text-[10px] font-body tracking-[0.14em] uppercase text-[#71717a]">
                Scope-based
              </span>
            </div>

            <ul className="space-y-1.5 sm:space-y-2">
              {group.items.map((item) => {
                const isSelected = selectedAddOns.includes(item);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => onToggleAddOn(item)}
                      aria-pressed={isSelected}
                      className={`w-full flex items-center justify-between p-2 sm:p-2.5 rounded-xl text-left text-xs font-body transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#8A0A9D]/20 border border-[#8A0A9D]/50 text-white font-medium shadow-sm'
                          : 'hover:bg-white/[0.04] text-[#a4a6b8] hover:text-white border border-transparent'
                      }`}
                    >
                      <span className="truncate pr-2 text-[11px] sm:text-xs">{item}</span>

                      <div
                        className={`w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#8A0A9D] text-white'
                            : 'border border-white/20 text-[#71717a]'
                        }`}
                      >
                        {isSelected ? (
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        ) : (
                          <Plus className="w-3 h-3" />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
