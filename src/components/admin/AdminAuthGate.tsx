import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
  ChevronLeft,
  Shield,
  Fingerprint,
} from 'lucide-react';
import { getAdminAuthConfig } from '../../lib/supabase';
import { verifyTotpCode } from '../../lib/totp';
import { AdminAuthConfig } from '../../types/team';

interface AdminAuthGateProps {
  onAuthenticated: () => void;
  onCancel: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  onAuthenticated,
  onCancel,
}) => {
  const [config, setConfig] = useState<AdminAuthConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'pin' | 'mfa'>('pin');

  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  // 60-second window timer state
  const [secondsRemaining, setSecondsRemaining] = useState(60);

  const pinInputRef = useRef<HTMLInputElement>(null);
  const mfaInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadConfig() {
      try {
        const conf = await getAdminAuthConfig();
        setConfig(conf);
      } catch (err) {
        console.error('Failed to load admin auth config:', err);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Autofocus input
  useEffect(() => {
    if (!loading && step === 'pin') {
      pinInputRef.current?.focus();
    } else if (step === 'mfa') {
      mfaInputRef.current?.focus();
    }
  }, [loading, step]);

  // 60s countdown ticker for TOTP window
  useEffect(() => {
    if (step !== 'mfa') return;

    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = 60 - (now % 60);
      setSecondsRemaining(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 450);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pin.trim()) {
      triggerShake();
      setError('Please enter your authorization PIN.');
      pinInputRef.current?.focus();
      return;
    }

    const currentPin = config?.pin || '1234';
    if (pin.trim() !== currentPin.trim()) {
      triggerShake();
      setError('Incorrect authorization PIN. Please verify your credentials.');
      setPin('');
      pinInputRef.current?.focus();
      return;
    }

    // If MFA is enabled and secret exists, go to MFA step
    if (config?.mfa_enabled && config?.totp_secret) {
      setStep('mfa');
      setError(null);
    } else {
      onAuthenticated();
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!totpCode || totpCode.length !== 6) {
      triggerShake();
      setError('Please enter the complete 6-digit authenticator code.');
      mfaInputRef.current?.focus();
      return;
    }

    if (!config?.totp_secret) {
      onAuthenticated();
      return;
    }

    setIsVerifying(true);
    try {
      // Verifies 6-digit code with SHA-256 (and SHA-1 fallback) across 30s to 60s step intervals
      const isValid = await verifyTotpCode(config.totp_secret, totpCode, [30, 60], ['SHA-256', 'SHA-1']);
      if (isValid) {
        onAuthenticated();
      } else {
        triggerShake();
        setError('Invalid or expired token. Please check your authenticator code and retry.');
        setTotpCode('');
        mfaInputRef.current?.focus();
      }
    } catch (err) {
      triggerShake();
      setError('Security verification failed. Please try again.');
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#07080b] font-sans">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#8A0A9D]/30 border-t-[#8A0A9D] animate-spin" />
          <Fingerprint className="w-5 h-5 text-[#8A0A9D] absolute" />
        </div>
        <p className="text-xs font-medium text-[#8e90a2] tracking-wider uppercase mt-4">
          Authenticating Enclave...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#07080b] text-[#f4f4f7] font-sans antialiased relative overflow-hidden select-none">
      {/* Background Soft Glow Aura (iOS Depth) */}
      <div
        className="pointer-events-none absolute w-[500px] h-[500px] rounded-full bg-gradient-to-br from-[#8A0A9D]/15 via-[#6366f1]/10 to-transparent blur-[140px] opacity-70 transform -translate-y-12"
        aria-hidden="true"
      />

      {/* Main iOS Glass Container */}
      <div
        className={`relative w-full max-w-[420px] bg-[#12131a]/85 backdrop-blur-3xl border border-white/[0.12] rounded-[32px] p-7 sm:p-9 shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_24px_64px_-16px_rgba(0,0,0,0.85)] transition-all duration-300 ${
          isShaking ? 'animate-ios-shake border-rose-500/40' : ''
        }`}
      >
        {/* Specular Edge Highlight (Apple Hardware Aesthetic) */}
        <div className="absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        {/* Top Header: iOS Navigation Pill & Lock Glyph */}
        <div className="flex items-center justify-between mb-8">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.1] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_6px_16px_rgba(0,0,0,0.4)] flex items-center justify-center text-[#a78bfa] relative group">
            {step === 'pin' ? (
              <Lock className="w-5 h-5 text-[#a78bfa] transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[#a78bfa] transition-transform duration-300 group-hover:scale-105" />
            )}
            <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#12131a]" />
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] active:scale-95 border border-white/[0.08] text-xs font-medium text-[#9496a4] hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 -ml-0.5" />
            <span>Back to Site</span>
          </button>
        </div>

        {/* Title & Description */}
        <div className="mb-7">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8A0A9D]/10 border border-[#8A0A9D]/25 text-[11px] font-semibold tracking-wider uppercase text-[#a78bfa] mb-2.5">
            <Shield className="w-3 h-3" />
            <span>{step === 'pin' ? 'Gothon Studio Admin' : 'Security Verification'}</span>
          </div>

          <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white leading-tight">
            {step === 'pin' ? 'Admin Access' : 'Two-Factor Token'}
          </h2>

          <p className="text-xs sm:text-[13px] text-[#8e90a2] mt-1.5 leading-relaxed">
            {step === 'pin'
              ? 'Enter master authorization PIN to unlock the Gothon Studio management console.'
              : 'Enter the 6-digit SHA-256 security code from your authenticator app (supports 30s & 60s windows).'}
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* STEP 1: PIN FORM */}
        {step === 'pin' && (
          <form onSubmit={handlePinSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="admin-pin-input"
                  className="text-xs font-medium text-[#a1a1aa] tracking-wide"
                >
                  Master PIN Code
                </label>
                {pin && (
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="text-[11px] text-[#8e90a2] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    {showPin ? (
                      <>
                        <EyeOff className="w-3 h-3" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" /> View
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* iOS Glass Input Field */}
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none">
                  <KeyRound className="w-4 h-4" />
                </div>

                <input
                  ref={pinInputRef}
                  id="admin-pin-input"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => {
                    setError(null);
                    setPin(e.target.value);
                  }}
                  placeholder={showPin ? 'Enter PIN' : '••••'}
                  autoFocus
                  autoComplete="current-password"
                  maxLength={12}
                  className="w-full bg-[#181a24]/90 border border-white/[0.12] focus:border-[#8A0A9D] rounded-2xl pl-11 pr-11 py-3.5 text-center text-lg tracking-[0.25em] text-white placeholder-white/20 outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] focus:ring-2 focus:ring-[#8A0A9D]/20 font-mono"
                />

                {pin && (
                  <button
                    type="button"
                    onClick={() => {
                      setPin('');
                      pinInputRef.current?.focus();
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/[0.1] hover:bg-white/[0.2] flex items-center justify-center text-[10px] text-white/70 hover:text-white transition-colors cursor-pointer"
                    aria-label="Clear PIN"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* iOS Primary Unlock Action Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#8A0A9D] hover:bg-[#4C0560] active:scale-[0.98] text-white text-sm font-medium tracking-wide transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_24px_-6px_rgba(138,10,157,0.5)] hover:shadow-[0_12px_32px_-6px_rgba(138,10,157,0.65)]"
            >
              <span>Unlock Admin Panel</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* iOS Security Micro-Badge */}
            <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-[#71717a]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8A0A9D]/80" />
              <span>Studio Secure Enclave • Encrypted Session</span>
            </div>
          </form>
        )}

        {/* STEP 2: 60s MFA FORM */}
        {step === 'mfa' && (
          <form onSubmit={handleMfaSubmit} className="space-y-6">
            {/* Live 30s-60s Countdown Bar */}
            <div className="bg-[#181a24]/80 p-3 rounded-2xl border border-white/[0.08] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#9b9cae]">
                <RefreshCw
                  className="w-3.5 h-3.5 text-[#8A0A9D] animate-spin"
                  style={{ animationDuration: '4s' }}
                />
                <span className="font-medium">SHA-256 • 30s / 60s Window</span>
              </div>
              <span className="text-white font-mono font-semibold">{secondsRemaining}s remaining</span>
            </div>

            <div>
              <label
                htmlFor="admin-mfa-input"
                className="block text-xs font-medium text-[#a1a1aa] mb-2"
              >
                6-Digit Authenticator Token
              </label>
              <input
                ref={mfaInputRef}
                id="admin-mfa-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={totpCode}
                onChange={(e) => {
                  setError(null);
                  setTotpCode(e.target.value.replace(/\D/g, ''));
                }}
                placeholder="000000"
                autoFocus
                className="w-full bg-[#181a24]/90 border border-white/[0.12] focus:border-[#8A0A9D] rounded-2xl px-4 py-3.5 text-2xl tracking-[0.35em] text-center text-white placeholder-white/20 outline-none transition-all font-mono font-bold shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] focus:ring-2 focus:ring-[#8A0A9D]/20"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep('pin');
                  setError(null);
                }}
                className="w-1/3 py-3.5 rounded-2xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] active:scale-[0.98] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isVerifying}
                className="flex-1 py-3.5 rounded-2xl bg-[#8A0A9D] hover:bg-[#4C0560] active:scale-[0.98] text-white text-sm font-medium tracking-wide transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_24px_-6px_rgba(138,10,157,0.5)] disabled:opacity-50"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Token</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
