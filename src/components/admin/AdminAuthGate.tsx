import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, ArrowRight, AlertCircle, RefreshCw, KeyRound, Sparkles } from 'lucide-react';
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
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // 60-second window timer state
  const [secondsRemaining, setSecondsRemaining] = useState(60);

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

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pin) {
      setError('Please enter your admin master PIN.');
      return;
    }

    const currentPin = config?.pin || '1234';
    if (pin.trim() !== currentPin.trim()) {
      setError('Invalid master PIN. Default PIN is 1234.');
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
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    if (!config?.totp_secret) {
      onAuthenticated();
      return;
    }

    setIsVerifying(true);
    try {
      const isValid = await verifyTotpCode(config.totp_secret, totpCode, 60);
      if (isValid) {
        onAuthenticated();
      } else {
        setError('Invalid or expired token. Please check the code and retry.');
      }
    } catch (err) {
      setError('Verification error. Please retry.');
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 font-sans">
        <div className="w-8 h-8 rounded-full border-2 border-[#7c5cfc] border-t-transparent animate-spin mb-4" />
        <p className="text-sm font-medium text-[#9b9cae]">
          Verifying security configuration...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#07080b] text-[#f4f4f7] font-sans antialiased">
      <div className="relative w-full max-w-md bg-[#0d0e14] border border-white/[0.08] rounded-2xl p-8 sm:p-10 shadow-2xl overflow-hidden">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#7c5cfc] to-transparent" />

        {/* Header Icon & Exit */}
        <div className="flex items-center justify-between mb-8">
          <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#7c5cfc] shadow-inner">
            {step === 'pin' ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
          >
            ← Back to Site
          </button>
        </div>

        {/* Title */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7c5cfc] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{step === 'pin' ? 'Gothon Studio Admin' : 'Security Verification'}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {step === 'pin' ? 'Admin Access' : 'Two-Factor Token'}
          </h2>
          <p className="text-sm text-[#9b9cae] mt-1.5 leading-relaxed">
            {step === 'pin'
              ? 'Enter master authorization PIN to manage Gothon team members and roster content.'
              : 'Enter the 6-digit code from your 60-second authenticator app.'}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: PIN Form */}
        {step === 'pin' && (
          <form onSubmit={handlePinSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-semibold text-[#c4c6d0] mb-2"
              >
                Master PIN Code
              </label>
              <div className="relative">
                <input
                  id="admin-pin-input"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  autoFocus
                  maxLength={12}
                  className="w-full bg-[#13141c] border border-white/[0.1] focus:border-[#7c5cfc] rounded-xl px-4 py-3.5 text-lg tracking-widest text-center text-white placeholder-white/20 outline-none transition-all"
                />
                <KeyRound className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              </div>
              <p className="mt-2 text-xs text-[#71717a] text-center">
                Default PIN: <span className="text-[#c4c6d0] bg-white/[0.06] px-2 py-0.5 rounded font-medium">1234</span>
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6d46f9] text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#7c5cfc]/25 hover:shadow-[#7c5cfc]/40"
            >
              <span>Unlock Admin Panel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* STEP 2: 60s MFA Form */}
        {step === 'mfa' && (
          <form onSubmit={handleMfaSubmit} className="space-y-5">
            {/* Live 60s Countdown Bar */}
            <div className="bg-[#13141c] p-3 rounded-xl border border-white/[0.08] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-[#9b9cae]">
                <RefreshCw className="w-3.5 h-3.5 text-[#7c5cfc] animate-spin" style={{ animationDuration: '4s' }} />
                <span className="font-medium">60s Token Window</span>
              </div>
              <span className="text-white font-semibold">{secondsRemaining}s remaining</span>
            </div>

            <div>
              <label
                htmlFor="admin-mfa-input"
                className="block text-xs font-semibold text-[#c4c6d0] mb-2"
              >
                6-Digit Authenticator Token
              </label>
              <input
                id="admin-mfa-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                className="w-full bg-[#13141c] border border-white/[0.1] focus:border-[#7c5cfc] rounded-xl px-4 py-3.5 text-2xl tracking-[0.35em] text-center text-white placeholder-white/20 outline-none transition-all font-semibold"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep('pin');
                  setError(null);
                }}
                className="w-1/3 py-3 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isVerifying}
                className="flex-1 py-3 rounded-xl bg-[#7c5cfc] hover:bg-[#6d46f9] text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#7c5cfc]/25 disabled:opacity-50"
              >
                <span>{isVerifying ? 'Verifying...' : 'Verify Token'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
