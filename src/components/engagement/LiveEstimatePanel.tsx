import React, { useState } from 'react';
import { ArrowRight, ChevronUp, ChevronDown, RotateCcw, Sparkles } from 'lucide-react';
import { CalculatedEstimate, BillingCadence } from '../../data/engagementEstimatorData';

interface LiveEstimatePanelProps {
  estimate: CalculatedEstimate;
  cadence: BillingCadence;
  selectedAddOns: string[];
  onRequestEstimate: () => void;
  onClearSelections: () => void;
}

export const LiveEstimatePanel: React.FC<LiveEstimatePanelProps> = ({
  estimate,
  cadence,
  selectedAddOns,
  onRequestEstimate,
  onClearSelections,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const hasSelections = estimate.itemCount > 0 || selectedAddOns.length > 0;
  const isMonthly = cadence === 'monthly';

  // Format investment range using tabular numbers
  const investmentDisplay =
    estimate.minTotal === estimate.maxTotal
      ? `$${estimate.minTotal}`
      : `$${estimate.minTotal}–$${estimate.maxTotal}`;

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          DESKTOP PERSISTENT STICKY ESTIMATE CARD (>= lg)
          ───────────────────────────────────────────────────────────── */}
      <aside
        id="desktop-estimate-panel"
        aria-label="Live Engagement Estimate"
        className="hidden lg:flex flex-col sticky top-28 p-5 xl:p-6 rounded-3xl bg-gradient-to-b from-[#141522]/95 via-[#0e0f17]/95 to-[#080910]/95 border border-white/[0.12] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-300"
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D] animate-pulse" />
            <h2 className="font-display text-[11px] tracking-[0.2em] uppercase font-bold text-white">
              Your Estimate
            </h2>
          </div>

          {hasSelections && (
            <button
              type="button"
              onClick={onClearSelections}
              className="flex items-center gap-1 text-[11px] font-body text-[#71717a] hover:text-[#f5f5f7] transition-colors cursor-pointer"
              title="Reset selections"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Content Area */}
        {!hasSelections ? (
          /* Empty State */
          <div className="py-10 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-[#8A0A9D] mb-3">
              <Sparkles className="w-4 h-4 opacity-80" />
            </div>
            <div className="font-display text-sm font-bold uppercase tracking-tight text-white mb-1">
              Your engagement starts here
            </div>
            <p className="text-[11px] font-body text-[#8b8e9e] leading-relaxed max-w-[200px]">
              Select the services you need to build your customized investment estimate.
            </p>
          </div>
        ) : (
          /* Active Selections Breakdown */
          <div className="py-4 flex flex-col space-y-3.5">
            {/* Cadence Tag */}
            <div className="flex items-center justify-between text-xs font-body">
              <span className="text-[#8b8e9e]">Billing Frequency:</span>
              <span className="font-semibold text-white uppercase tracking-wider text-[11px]">
                {isMonthly ? 'Monthly (-10%)' : 'One-Time'}
              </span>
            </div>

            {/* Selected Core Services List */}
            {estimate.selectedItems.length > 0 && (
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                {estimate.selectedItems.map(({ service, quantity, minPrice, maxPrice, isRange }) => (
                  <div
                    key={service.id}
                    className="flex items-baseline justify-between text-xs font-body py-0.5 border-b border-white/[0.04]"
                  >
                    <div className="flex items-baseline gap-1.5 truncate pr-2">
                      {service.isUnitBased && (
                        <span className="font-sans font-bold text-[#a78bfa] tabular-nums text-xs">
                          {quantity}×
                        </span>
                      )}
                      <span className="text-[#e2e4ef] truncate text-[11px] sm:text-xs">
                        {service.name}
                      </span>
                    </div>
                    <span className="font-sans font-bold text-white whitespace-nowrap text-xs tabular-nums">
                      {isRange ? `$${minPrice}–$${maxPrice}` : `$${minPrice}`}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Add-ons */}
            {selectedAddOns.length > 0 && (
              <div className="pt-2 border-t border-white/[0.06] space-y-1">
                <div className="text-[10px] font-body uppercase tracking-wider text-[#8b8e9e] font-semibold">
                  Add-Ons ({selectedAddOns.length}):
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedAddOns.map((addon) => (
                    <span
                      key={addon}
                      className="text-[10px] font-body text-[#e9d5ff] bg-[#8A0A9D]/20 px-2 py-0.5 rounded-full border border-[#8A0A9D]/40"
                    >
                      {addon}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Investment Summary */}
            <div className="mt-3 pt-4 border-t border-white/[0.1] flex flex-col gap-1">
              <div className="text-[10px] font-body uppercase tracking-[0.16em] font-semibold text-[#8b8e9e]">
                Estimated investment
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-sans font-extrabold text-2xl xl:text-3xl text-white tracking-tight tabular-nums">
                  {investmentDisplay}
                </span>

                <span className="text-xs font-body text-[#71717a]">
                  {isMonthly ? '/ month (approx.)' : '(approx.)'}
                </span>
              </div>

              {isMonthly && (
                <div className="text-[10px] font-body text-[#e9d5ff] mt-0.5">
                  10% monthly discount applied across deliverables
                </div>
              )}
            </div>

            {/* Primary Action Button */}
            <button
              id="desktop-request-estimate-btn"
              type="button"
              onClick={onRequestEstimate}
              className="mt-3 w-full py-3 px-5 rounded-full font-body font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-[#8A0A9D] via-[#770887] to-[#4C0560] hover:opacity-95 shadow-[0_8px_20px_-5px_rgba(138,10,157,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Request an Estimate</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="text-[10px] font-body text-[#71717a] text-center leading-relaxed">
              Subject to project scoping. No payment required.
            </p>
          </div>
        )}
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE COMPACT STICKY BOTTOM BAR (< lg)
          ───────────────────────────────────────────────────────────── */}
      {/* Backdrop overlay when expanded */}
      {mobileExpanded && (
        <div
          onClick={() => setMobileExpanded(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          aria-hidden="true"
        />
      )}

      <div
        id="mobile-estimate-drawer"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0c0d16]/95 border-t border-white/[0.12] backdrop-blur-2xl shadow-[0_-10px_35px_rgba(0,0,0,0.8)] px-4 py-3 pb-safe transition-all duration-300"
      >
        {/* Expanded Drawer Details (Toggled) */}
        {mobileExpanded && (
          <div className="pb-3 mb-3 border-b border-white/[0.08] max-h-[45vh] overflow-y-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs font-body pb-1.5 border-b border-white/[0.06]">
              <span className="font-bold uppercase tracking-wider text-white text-[11px]">Selected Breakdown</span>
              {hasSelections && (
                <button
                  type="button"
                  onClick={onClearSelections}
                  className="text-[11px] text-[#71717a] hover:text-white"
                >
                  Reset All
                </button>
              )}
            </div>

            {estimate.selectedItems.map(({ service, quantity, minPrice, maxPrice, isRange }) => (
              <div
                key={service.id}
                className="flex items-center justify-between text-xs font-body text-[#d1d3e2]"
              >
                <span className="truncate pr-2">
                  {service.isUnitBased && (
                    <strong className="font-sans font-bold text-[#a78bfa] tabular-nums mr-1">
                      {quantity}×
                    </strong>
                  )}
                  {service.name}
                </span>
                <span className="font-sans font-bold text-white whitespace-nowrap tabular-nums text-xs">
                  {isRange ? `$${minPrice}–$${maxPrice}` : `$${minPrice}`}
                </span>
              </div>
            ))}

            {selectedAddOns.length > 0 && (
              <div className="pt-1.5 text-xs font-body text-[#a78bfa]">
                + {selectedAddOns.length} custom add-on(s)
              </div>
            )}
          </div>
        )}

        {/* Collapsed Bar Summary & Trigger */}
        <div className="flex items-center justify-between gap-3">
          <div
            onClick={() => setMobileExpanded(!mobileExpanded)}
            className="flex flex-col cursor-pointer min-w-0"
          >
            <div className="flex items-center gap-1 text-[10px] font-body uppercase tracking-wider text-[#8b8e9e]">
              <span>Estimated Investment</span>
              {mobileExpanded ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronUp className="w-3 h-3" />
              )}
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="font-sans font-bold text-lg text-white tracking-tight tabular-nums truncate">
                {hasSelections ? investmentDisplay : '—'}
              </span>
              <span className="text-[10px] font-body text-[#71717a]">
                {isMonthly ? '/ mo' : ''}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasSelections}
            onClick={onRequestEstimate}
            className="py-2 px-4.5 rounded-full font-body font-semibold text-xs uppercase tracking-wider text-white bg-[#8A0A9D] hover:bg-[#770887] active:bg-[#4C0560] disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[0_4px_16px_-4px_rgba(138,10,157,0.5)] flex-shrink-0"
          >
            <span>Request</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
