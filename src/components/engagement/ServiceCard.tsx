import React from 'react';
import { Plus, Minus, Check } from 'lucide-react';
import {
  EstimatorService,
  EngagementTier,
  BillingCadence,
  MONTHLY_DISCOUNT,
} from '../../data/engagementEstimatorData';

interface ServiceCardProps {
  service: EstimatorService;
  tier: EngagementTier;
  cadence: BillingCadence;
  quantity: number; // 0 = not selected
  onToggleSelect: (serviceId: string) => void;
  onQuantityChange: (serviceId: string, quantity: number) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  tier,
  cadence,
  quantity,
  onToggleSelect,
  onQuantityChange,
}) => {
  const isSelected = quantity > 0;
  const isMonthly = cadence === 'monthly';
  const discountMultiplier = isMonthly ? 1 - MONTHLY_DISCOUNT : 1.0;

  const tierPricing = service.pricing[tier];

  // Price formatting
  let priceDisplay = '';
  let unitText = '';

  if (tierPricing.pricePerUnit !== undefined) {
    const rawPrice = tierPricing.pricePerUnit * discountMultiplier;
    const finalPrice = Math.round(rawPrice);
    priceDisplay = `$${finalPrice}`;
    unitText = `/${tierPricing.unitLabel}`;
  } else if (tierPricing.priceRange !== undefined) {
    const [low, high] = tierPricing.priceRange;
    const finalLow = Math.round(low * discountMultiplier);
    const finalHigh = Math.round(high * discountMultiplier);
    priceDisplay = `$${finalLow}–$${finalHigh}`;
    unitText = tierPricing.unitLabel ? `(${tierPricing.unitLabel})` : '';
  }

  const handleStepMinus = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity > 1) {
      onQuantityChange(service.id, quantity - 1);
    }
  };

  const handleStepPlus = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuantityChange(service.id, quantity + 1);
  };

  const handleNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1) {
      onQuantityChange(service.id, Math.min(val, 999));
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onToggleSelect(service.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleSelect(service.id);
        }
      }}
      aria-pressed={isSelected}
      aria-label={`${service.name}: ${priceDisplay} ${unitText}. ${isSelected ? 'Selected' : 'Not selected'}`}
      className={`group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden border ${
        isSelected
          ? 'bg-gradient-to-b from-[#240d2f]/95 via-[#16091e]/95 to-[#0e0714]/95 border-[#8A0A9D]/75 shadow-[0_12px_32px_-12px_rgba(138,10,157,0.35)] ring-1 ring-[#8A0A9D]/50'
          : 'bg-[#0e1017]/80 hover:bg-[#131520]/90 border-white/[0.08] hover:border-white/[0.2] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)]'
      }`}
    >
      {/* Top subtle highlight when selected */}
      {isSelected && (
        <div
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#e9d5ff] to-transparent pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div>
        {/* Header: Service Name & Select Checkmark */}
        <div className="flex items-start justify-between gap-2.5 mb-1.5">
          <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-tight text-[#f5f5f7] group-hover:text-white transition-colors">
            {service.name}
          </h3>

          <div
            className={`w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
              isSelected
                ? 'bg-[#8A0A9D] text-white shadow-[0_0_10px_rgba(138,10,157,0.7)]'
                : 'border border-white/20 text-transparent group-hover:border-white/40'
            }`}
          >
            <Check className="w-3 h-3 stroke-[2.5]" />
          </div>
        </div>

        {/* Short One-line Description */}
        <p className="text-[11px] sm:text-xs text-[#9496a4] font-body leading-relaxed mb-3">
          {service.description}
        </p>

        {/* Special Note if applicable */}
        {service.note && (
          <div className="text-[10px] sm:text-[11px] font-body text-[#e9d5ff] bg-[#8A0A9D]/15 border border-[#8A0A9D]/30 px-2 py-0.5 rounded-md mb-2.5 inline-block">
            {service.note}
          </div>
        )}

        {service.pricing[tier].monthlyOnly && !isMonthly && (
          <div className="text-[10px] sm:text-[11px] font-body text-amber-300/90 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md mb-2.5 inline-block">
            Ongoing monthly service
          </div>
        )}
      </div>

      {/* Footer: Price Display & Quantity Stepper */}
      <div className="mt-3 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
        {/* Price Area: Using clean font-sans & tabular-nums for crisp numerals */}
        <div className="flex items-baseline gap-1 truncate pr-1">
          <span className="font-sans font-bold text-base sm:text-lg md:text-xl text-white tracking-tight tabular-nums">
            {priceDisplay}
          </span>
          {unitText && (
            <span className="text-[11px] sm:text-xs font-body text-[#71717a] truncate">
              {unitText}
            </span>
          )}
        </div>

        {/* Quantity Controls (Visible only if unit-based and selected) */}
        {service.isUnitBased && isSelected ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 p-0.5 sm:p-1 rounded-lg bg-black/50 border border-white/[0.12] flex-shrink-0"
          >
            <button
              type="button"
              onClick={handleStepMinus}
              disabled={quantity <= 1}
              aria-label={`Decrease ${service.name} quantity`}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded flex items-center justify-center text-[#9496a4] hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>

            <input
              type="number"
              min="1"
              max="999"
              value={quantity}
              onChange={handleNumberInput}
              aria-label={`${service.name} quantity count`}
              className="w-7 sm:w-9 text-center font-sans font-bold text-xs sm:text-sm text-white bg-transparent border-0 focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />

            <button
              type="button"
              onClick={handleStepPlus}
              aria-label={`Increase ${service.name} quantity`}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded flex items-center justify-center text-[#9496a4] hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <span className="text-[10px] sm:text-[11px] font-body tracking-wider uppercase font-semibold text-[#71717a] group-hover:text-[#a48aff] transition-colors whitespace-nowrap">
            {isSelected ? 'Included' : 'Select'}
          </span>
        )}
      </div>
    </div>
  );
};
