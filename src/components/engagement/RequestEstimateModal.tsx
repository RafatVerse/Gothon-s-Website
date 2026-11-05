import React, { useState } from 'react';
import { X, CheckCircle2, Loader2, ArrowRight, ShieldCheck, ExternalLink } from 'lucide-react';
import {
  CalculatedEstimate,
  BillingCadence,
  EngagementTier,
} from '../../data/engagementEstimatorData';
import { submitInquiry } from '../../lib/supabase';
import { ENABLE_INQUIRY_SUBMISSION } from '../../lib/features';

interface RequestEstimateModalProps {
  isOpen: boolean;
  onClose: () => void;
  estimate: CalculatedEstimate;
  cadence: BillingCadence;
  tier: EngagementTier;
  selectedAddOns: string[];
  onNavigateContact?: () => void;
}

export const RequestEstimateModal: React.FC<RequestEstimateModalProps> = ({
  isOpen,
  onClose,
  estimate,
  cadence,
  tier,
  selectedAddOns,
  onNavigateContact,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isMonthly = cadence === 'monthly';
  const investmentDisplay =
    estimate.minTotal === estimate.maxTotal
      ? `$${estimate.minTotal}`
      : `$${estimate.minTotal}–$${estimate.maxTotal}`;

  // Build the structured text message that Gothon will receive
  const buildFormattedMessage = () => {
    const lines = [
      `[ENGAGEMENT ESTIMATE REQUEST]`,
      `Stage Level: ${tier.toUpperCase()}`,
      `Billing Cadence: ${isMonthly ? 'Monthly (10% discount applied)' : 'One-Time Project'}`,
      `Estimated Investment: ${investmentDisplay} ${isMonthly ? '/ mo' : ''}`,
      ``,
      `--- SELECTED SERVICES ---`,
    ];

    estimate.selectedItems.forEach(({ service, quantity, minPrice, maxPrice, isRange }) => {
      const priceText = isRange ? `$${minPrice}–$${maxPrice}` : `$${minPrice}`;
      lines.push(`• ${service.isUnitBased ? `${quantity}× ` : ''}${service.name} (${priceText})`);
    });

    if (selectedAddOns.length > 0) {
      lines.push(``);
      lines.push(`--- SELECTED ADD-ONS (CUSTOM SCOPE) ---`);
      selectedAddOns.forEach((addon) => {
        lines.push(`• ${addon}`);
      });
    }

    if (notes.trim()) {
      lines.push(``);
      lines.push(`--- CLIENT PROJECT NOTES ---`);
      lines.push(notes.trim());
    }

    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    if (!ENABLE_INQUIRY_SUBMISSION) {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setErrorMsg(
          'This feature is currently in development. Online estimate requests are temporarily paused. Please reach out to our team directly via email at contact@gothon.agency.'
        );
      }, 400);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const fullMessage = buildFormattedMessage();

    try {
      const result = await submitInquiry({
        name: name.trim(),
        email: email.trim(),
        company: company.trim() || undefined,
        service: `Engagement: ${tier.toUpperCase()} (${investmentDisplay})`,
        message: fullMessage,
      });

      if (result.success) {
        setIsSuccess(true);
      } else {
        setErrorMsg(result.error || 'Submission could not be completed. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenContactPage = () => {
    // Save draft message into localStorage so Contact page can pick it up
    try {
      localStorage.setItem('gothon_draft_engagement_inquiry', buildFormattedMessage());
    } catch {
      // ignore
    }
    onClose();
    onNavigateContact?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div
        className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0c0d16] border border-white/[0.12] p-4.5 sm:p-7 md:p-9 shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-[#9496a4] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {isSuccess ? (
          /* Success Screen */
          <div className="py-6 sm:py-8 text-center flex flex-col items-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5">
              <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-white mb-2">
              Estimate Request Received
            </h3>

            <p className="text-xs sm:text-sm text-[#9496a4] font-body max-w-sm mx-auto leading-relaxed mb-5">
              Thank you, {name}. Our team has received your custom engagement selection and will review the deliverables to confirm formal scope and pricing.
            </p>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-[11px] sm:text-xs font-body text-[#71717a] max-w-sm mb-6">
              We usually respond within 24 business hours to <span className="text-white font-medium">{email}</span>.
            </div>

            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-7 rounded-full font-body font-semibold text-xs uppercase tracking-wider text-white bg-[#8A0A9D] hover:bg-[#770887] active:bg-[#4C0560] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          /* Form Screen */
          <div>
            <div className="mb-4 sm:mb-6 pr-6">
              <span className="text-[10px] sm:text-xs font-body uppercase tracking-[0.2em] font-semibold text-[#8A0A9D]">
                07 — Request an Estimate
              </span>
              <h3 className="mt-1 font-display text-lg sm:text-2xl font-bold uppercase tracking-tight text-white">
                Initiate proposal review
              </h3>
              <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-[#9496a4] font-body">
                We'll review your selections and connect with a clear project roadmap.
              </p>
            </div>

            {/* Scope Summary Preview Box */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-4 sm:mb-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-body text-[#8b8e9e]">
                <span>Scope: <strong className="text-white uppercase">{tier}</strong> • {isMonthly ? 'Monthly' : 'One-Time'}</span>
                <span className="font-sans font-bold text-sm sm:text-base text-white tabular-nums">{investmentDisplay}</span>
              </div>

              <div className="text-[11px] font-body text-[#71717a] truncate">
                Includes {estimate.itemCount} core deliverable(s)
                {selectedAddOns.length > 0 && ` + ${selectedAddOns.length} specialized add-on(s)`}
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 mb-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-body text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-body uppercase tracking-wider text-[#8b8e9e] mb-1 font-medium">
                    Your Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rafat Hossain"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-white text-xs sm:text-sm font-body outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] sm:text-[11px] font-body uppercase tracking-wider text-[#8b8e9e] mb-1 font-medium">
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-white text-xs sm:text-sm font-body outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] sm:text-[11px] font-body uppercase tracking-wider text-[#8b8e9e] mb-1 font-medium">
                  Business / Brand (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Acme Studio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-white text-xs sm:text-sm font-body outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] sm:text-[11px] font-body uppercase tracking-wider text-[#8b8e9e] mb-1 font-medium">
                  Project Notes or Timeline (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any specific context, deadlines, or expectations..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-white text-xs sm:text-sm font-body outline-none transition-colors resize-none"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 rounded-full font-body font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-[#8A0A9D] via-[#770887] to-[#4C0560] hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[0_6px_20px_-6px_rgba(138,10,157,0.5)]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Estimate Request</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                {onNavigateContact && (
                  <button
                    type="button"
                    onClick={handleOpenContactPage}
                    className="text-xs font-body text-[#8b8e9e] hover:text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer py-1"
                  >
                    <span>Or open full Contact Desk</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="pt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] font-body text-[#71717a]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8A0A9D] flex-shrink-0" />
                <span>Zero obligations. All proposals are confirmed via mutual agreement.</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
