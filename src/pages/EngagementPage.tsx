import React, { useState, useEffect } from 'react';
import { ArrowRight, HelpCircle, Sparkles } from 'lucide-react';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { EngagementHero } from '../components/engagement/EngagementHero';
import { EngagementBillingSelector } from '../components/engagement/EngagementBillingSelector';
import { EngagementLevelSelector } from '../components/engagement/EngagementLevelSelector';
import { ServiceCard } from '../components/engagement/ServiceCard';
import { AddOnsSection } from '../components/engagement/AddOnsSection';
import { LiveEstimatePanel } from '../components/engagement/LiveEstimatePanel';
import { RequestEstimateModal } from '../components/engagement/RequestEstimateModal';
import {
  BillingCadence,
  EngagementTier,
  ESTIMATOR_CATEGORIES,
  ESTIMATOR_SERVICES,
  calculateEstimate,
} from '../data/engagementEstimatorData';

interface EngagementPageProps {
  onNavigateHome: () => void;
  onNavigateContact: () => void;
  onNavigateAbout: () => void;
  onNavigateAdmin?: () => void;
}

export const EngagementPage: React.FC<EngagementPageProps> = ({
  onNavigateHome,
  onNavigateContact,
  onNavigateAbout,
  onNavigateAdmin,
}) => {
  // 1. Cadence & Tier State (Default: One-time, Start-up)
  const [cadence, setCadence] = useState<BillingCadence>('one-time');
  const [currentTier, setCurrentTier] = useState<EngagementTier>('startup');

  // 2. Active Service Selections (serviceId -> quantity). 0 = unselected.
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});

  // 3. Selected Add-ons (array of names)
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);

  // 4. Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Set document title and meta
  useEffect(() => {
    const originalTitle = document.title;
    document.title = 'Engagements & Estimator — Custom Service Builder | Gothon';
    window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      document.title = originalTitle;
    };
  }, []);

  // Toggle Service Selection
  const handleToggleService = (serviceId: string) => {
    setSelectedServices((prev) => {
      const currentQty = prev[serviceId] || 0;
      if (currentQty > 0) {
        // Deselect
        const next = { ...prev };
        delete next[serviceId];
        return next;
      } else {
        // Select with default quantity
        const s = ESTIMATOR_SERVICES.find((item) => item.id === serviceId);
        return {
          ...prev,
          [serviceId]: s ? s.defaultQuantity : 1,
        };
      }
    });
  };

  // Adjust Service Quantity
  const handleQuantityChange = (serviceId: string, qty: number) => {
    setSelectedServices((prev) => ({
      ...prev,
      [serviceId]: Math.max(1, qty),
    }));
  };

  // Toggle Add-on
  const handleToggleAddOn = (name: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  // Clear all selections
  const handleClearSelections = () => {
    setSelectedServices({});
    setSelectedAddOns([]);
  };

  // Live Estimate Engine
  const estimate = calculateEstimate(selectedServices, currentTier, cadence);

  const investmentDisplay =
    estimate.minTotal === estimate.maxTotal
      ? `$${estimate.minTotal}`
      : `$${estimate.minTotal}–$${estimate.maxTotal}`;

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#7c5cfc]/30 selection:text-white pb-24 lg:pb-0">
      {/* Universal Navigation */}
      <Navigation
        onNavigateHome={onNavigateHome}
        onNavigateContact={onNavigateContact}
        onNavigateAbout={onNavigateAbout}
        onNavigateEngagement={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onContactClick={() => setIsModalOpen(true)}
      />

      <main className="relative w-full overflow-hidden">
        {/* Subtle atmospheric ambient glow composition */}
        <div
          aria-hidden="true"
          className="absolute top-40 -left-24 w-[540px] h-[540px] rounded-full bg-[#7c5cfc]/[0.05] blur-[150px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 -right-20 w-[480px] h-[480px] rounded-full bg-[#5b2bb5]/[0.04] blur-[140px] pointer-events-none"
        />

        {/* 01 — Hero Introduction */}
        <EngagementHero />

        {/* 02, 03, 04 — Interactive Builder Layout */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pb-16 sm:pb-20 z-10">
          {/* 02 — Billing Mode Switch */}
          <div className="mb-8 sm:mb-10">
            <EngagementBillingSelector
              cadence={cadence}
              onCadenceChange={(newCadence) => setCadence(newCadence)}
            />
          </div>

          {/* Main 2-Column Grid: Services (Left) vs Sticky Live Estimate (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
            {/* Left Column: Stage Selector & Categories */}
            <div className="lg:col-span-8 flex flex-col min-w-0">
              {/* 03a — Engagement Level Calibration */}
              <EngagementLevelSelector
                currentTier={currentTier}
                onTierChange={(newTier) => setCurrentTier(newTier)}
              />

              {/* 03b — Service Categories & Interactive Cards */}
              <div className="space-y-10 sm:space-y-14">
                {ESTIMATOR_CATEGORIES.map((category) => {
                  const categoryServices = ESTIMATOR_SERVICES.filter(
                    (s) => s.categoryId === category.id
                  );
                  if (categoryServices.length === 0) return null;

                  return (
                    <div key={category.id} className="space-y-3.5 sm:space-y-4">
                      {/* Category Header */}
                      <div className="pb-2.5 sm:pb-3 border-b border-white/[0.08]">
                        <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-tight text-white">
                          {category.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#8b8e9e] font-body mt-0.5">
                          {category.tagline}
                        </p>
                      </div>

                      {/* Service Cards Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {categoryServices.map((service) => (
                          <ServiceCard
                            key={service.id}
                            service={service}
                            tier={currentTier}
                            cadence={cadence}
                            quantity={selectedServices[service.id] || 0}
                            onToggleSelect={handleToggleService}
                            onQuantityChange={handleQuantityChange}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 05 — Specialized Add-Ons Section */}
              <AddOnsSection
                selectedAddOns={selectedAddOns}
                onToggleAddOn={handleToggleAddOn}
              />

              {/* 06 & 07 — In-line Final Engagement Summary Block */}
              {estimate.itemCount > 0 && (
                <div className="mt-12 sm:mt-16 p-5 sm:p-7 md:p-9 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#16142a]/80 to-[#0e0d1a]/80 border border-[#7c5cfc]/30 shadow-[0_16px_40px_-15px_rgba(124,92,252,0.25)] flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <div className="flex items-center gap-2 text-[10px] sm:text-xs font-body uppercase tracking-[0.2em] font-semibold text-[#a78bfa]">
                      <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Engagement Summary</span>
                    </div>

                    <div className="flex items-baseline flex-wrap gap-2 text-white">
                      <span className="text-xs sm:text-sm font-body uppercase tracking-wider text-[#8b8e9e]">
                        Estimated Investment:
                      </span>
                      <span className="font-sans font-bold text-xl sm:text-2xl md:text-3xl text-white tracking-tight tabular-nums">
                        {investmentDisplay}
                      </span>
                      <span className="text-xs font-body text-[#9496a4]">
                        {cadence === 'monthly' ? '/ month (approx.)' : '(approx.)'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#9da0b0] font-body max-w-lg leading-relaxed">
                      Ready to build your roadmap? Submit your selections and our lead team will formulate a precise project scope.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="py-3 px-6 sm:py-3.5 sm:px-7 rounded-full font-body font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-[#7c5cfc] via-[#6d4cf4] to-[#5833e2] hover:opacity-95 shadow-[0_10px_25px_-5px_rgba(124,92,252,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer flex-shrink-0 self-start md:self-center group"
                  >
                    <span>Request an Estimate</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}

              {/* 08 — Pricing Disclaimer */}
              <div className="mt-8 sm:mt-12 p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex items-start gap-3 text-xs font-body text-[#71717a] leading-relaxed">
                <HelpCircle className="w-4 h-4 text-[#8b8e9e] flex-shrink-0 mt-0.5" />
                <p>
                  These estimates are intended as a starting point. Final pricing depends on scope, requirements, quantity, and the details of the project. Gothon will confirm the final quotation after reviewing your needs.
                </p>
              </div>
            </div>

            {/* Right Column: Live Estimate Panel (Desktop sticky col-span-4) */}
            <div className="lg:col-span-4">
              <LiveEstimatePanel
                estimate={estimate}
                cadence={cadence}
                selectedAddOns={selectedAddOns}
                onRequestEstimate={() => setIsModalOpen(true)}
                onClearSelections={handleClearSelections}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Universal Footer */}
      <Footer
        onNavigateHome={onNavigateHome}
        onNavigateContact={onNavigateContact}
        onNavigateAbout={onNavigateAbout}
        onNavigateAdmin={onNavigateAdmin}
        onNavigateEngagement={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* 07 — Modal for Requesting Estimate */}
      <RequestEstimateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        estimate={estimate}
        cadence={cadence}
        tier={currentTier}
        selectedAddOns={selectedAddOns}
        onNavigateContact={onNavigateContact}
      />
    </div>
  );
};
