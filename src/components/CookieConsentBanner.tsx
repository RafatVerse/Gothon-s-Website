import React, { useState, useEffect } from 'react';
import { ShieldCheck, Sparkles, X } from 'lucide-react';
import { getStoredConsent, setStoredConsent, triggerBackgroundWarmup } from '../lib/cacheManager';

interface CookieConsentBannerProps {
  onConsentChange?: (status: 'accepted' | 'declined') => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ onConsentChange }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    // Check if consent has already been given or declined
    const existing = getStoredConsent();

    if (existing === 'accepted') {
      // Warm up background cache immediately without showing banner
      triggerBackgroundWarmup();
      return;
    }

    if (existing === 'declined') {
      // User previously declined; do not show prompt
      return;
    }

    // Delay prompt appearance by 1.2s for an unhurried, polished entrance
    const timer = setTimeout(() => {
      setIsRendered(true);
      // Small tick for CSS animation transition
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  const handleAccept = () => {
    setIsVisible(false);
    setStoredConsent('accepted');
    onConsentChange?.('accepted');
    setTimeout(() => setIsRendered(false), 350);
  };

  const handleDecline = () => {
    setIsVisible(false);
    setStoredConsent('declined');
    onConsentChange?.('declined');
    setTimeout(() => setIsRendered(false), 350);
  };

  if (!isRendered) return null;

  return (
    <aside
      role="region"
      aria-label="Experience and Performance Preferences"
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100%-2rem)] sm:w-[410px] max-w-full transition-all duration-350 ease-out ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
      }`}
    >
      <div className="relative p-5 sm:p-6 rounded-[28px] bg-[#101118]/92 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.85),0_0_40px_rgba(138,10,157,0.12)]">
        {/* Ambient Top Highlight */}
        <div
          aria-hidden="true"
          className="absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#8A0A9D]/60 to-transparent pointer-events-none"
        />

        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#8A0A9D]/20 border border-[#8A0A9D]/40 flex items-center justify-center text-[#c084fc] flex-shrink-0">
              <Sparkles className="w-4 h-4 text-[#e9d5ff]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-white leading-tight">
                Experience & Performance
              </h3>
              <p className="text-[11px] text-[#8A0A9D] font-mono tracking-wide">
                Optimal responsiveness
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDecline}
            aria-label="Dismiss preferences"
            className="p-1 rounded-full text-[#71717a] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-[13px] text-[#9496a4] font-normal leading-relaxed mb-5">
          We use essential cookies and high-performance client caching to remember your preferences and deliver an ultra-smooth, responsive editorial experience across the site.
        </p>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleAccept}
            className="flex-1 py-2.5 px-4 rounded-full bg-[#8A0A9D] hover:bg-[#770887] active:bg-[#4C0560] text-white text-xs sm:text-sm font-medium tracking-wide transition-all shadow-[0_4px_16px_rgba(138,10,157,0.4)] active:scale-[0.98] cursor-pointer"
          >
            Accept
          </button>

          <button
            type="button"
            onClick={handleDecline}
            className="py-2.5 px-4 rounded-full bg-white/[0.05] hover:bg-white/[0.1] active:bg-white/[0.03] text-[#a1a1aa] hover:text-white border border-white/[0.08] text-xs sm:text-sm font-medium transition-all active:scale-[0.98] cursor-pointer"
          >
            Decline
          </button>
        </div>
      </div>
    </aside>
  );
};
