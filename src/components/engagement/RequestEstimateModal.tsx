import React, { useState } from 'react';
import { X, ArrowRight, ShieldCheck, ExternalLink } from 'lucide-react';
import {
  CalculatedEstimate,
  BillingCadence,
  EngagementTier,
} from '../../data/engagementEstimatorData';
import { SITE_CONTACT } from '../../config/siteContact';
import { openEmailComposer, type EmailComposeResult } from '../../lib/emailComposer';
import { EmailComposeFallback } from '../EmailComposeFallback';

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

  const [composeResult, setComposeResult] = useState<EmailComposeResult | null>(null);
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
      `Hello Gothon Studio Team,`,
      ``,
      `I would like to request a formal estimate based on the following selection:`,
      ``,
      `--- CLIENT DETAILS ---`,
      `Name: ${name.trim() || 'Not specified'}`,
      `Email: ${email.trim() || 'Not specified'}`,
      `Company / Brand: ${company.trim() || 'Not specified'}`,
      ``,
      `--- ESTIMATE SUMMARY ---`,
      `Stage Level: ${tier.toUpperCase()}`,
      `Billing Cadence: ${isMonthly ? 'Monthly (-10%)' : 'One-Time'}`,
      `Estimated Investment: ${investmentDisplay}${isMonthly ? ' / mo' : ''}`,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    setErrorMsg(null);
    const subject = `Estimate Request — ${tier.toUpperCase()} (${investmentDisplay}) | ${name.trim()}`;
    const body = buildFormattedMessage();
    const result = openEmailComposer(subject, body);
    setComposeResult(result);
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

        {/* Form Screen */}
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

            {composeResult && (
              <div className="mb-4">
                <EmailComposeFallback
                  compact
                  composeResult={composeResult}
                  title="Estimate Email Draft Ready"
                  description={`We opened a pre-filled estimate email addressed to ${SITE_CONTACT.email}. Click Send in your mail client — or use a fallback option below.`}
                />
              </div>
            )}

            {errorMsg && (
              <div className="p-3 mb-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-body text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-[10px] sm:text-[11px] font-body tracking-wider text-[#8b8e9e] mb-1 font-medium">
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
                  <label className="block text-[10px] sm:text-[11px] font-body tracking-wider text-[#8b8e9e] mb-1 font-medium">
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
                <label className="block text-[10px] sm:text-[11px] font-body tracking-wider text-[#8b8e9e] mb-1 font-medium">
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
                <label className="block text-[10px] sm:text-[11px] font-body tracking-wider text-[#8b8e9e] mb-1 font-medium">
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
                  className="w-full sm:w-auto px-6 py-3 rounded-full font-body font-semibold text-xs tracking-wider text-white bg-gradient-to-r from-[#8A0A9D] via-[#770887] to-[#4C0560] hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[0_6px_20px_-6px_rgba(138,10,157,0.5)]"
                >
                  <span>Send Estimate Request</span>
                  <ArrowRight className="w-3.5 h-3.5" />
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
                <span>Zero obligations. Opens a pre-filled email to {SITE_CONTACT.email}.</span>
              </div>
            </form>
          </div>
      </div>
    </div>
  );
};
