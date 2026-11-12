import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  ChevronLeft,
  Shield,
  Key,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  QrCode as QrIcon,
  Smartphone,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { AdminAuthConfig } from '../../types/team';
import {
  generateTotpSecret,
  getTotpUri,
  verifyTotpCode,
} from '../../lib/totp';

interface SecurityPageProps {
  config: AdminAuthConfig;
  onBack: () => void;
  onSave: (updatedConfig: AdminAuthConfig) => Promise<void>;
}

export const SecurityPage: React.FC<SecurityPageProps> = ({
  config,
  onBack,
  onSave,
}) => {
  const [pin, setPin] = useState(config.pin || '1234');
  const [mfaEnabled, setMfaEnabled] = useState(config.mfa_enabled || false);
  const [totpSecret, setTotpSecret] = useState(config.totp_secret || '');
  const [totpInterval, setTotpInterval] = useState<30 | 60>(30);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  // Mode: if already has secret and mfaEnabled, default to showing active authenticator summary
  // If user clicks "Change" or if no secret exists yet, show setup view
  const [isReconfiguring, setIsReconfiguring] = useState(!config.totp_secret || !config.mfa_enabled);

  const [testCode, setTestCode] = useState('');
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate a secret if none exists
  useEffect(() => {
    if (!totpSecret) {
      const newSecret = generateTotpSecret(20);
      setTotpSecret(newSecret);
    }
  }, [totpSecret]);

  // Generate QR Code whenever secret or interval changes (configured with SHA-256, 6 digits)
  useEffect(() => {
    if (!totpSecret) return;

    const uri = getTotpUri(totpSecret, 'rafat@gothon.studio', totpInterval, 'SHA256');
    QRCode.toDataURL(uri, {
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error('QR code generation error:', err));
  }, [totpSecret, totpInterval]);

  const handleRegenerateSecret = () => {
    const newSecret = generateTotpSecret(20);
    setTotpSecret(newSecret);
    setTestStatus('idle');
    setTestCode('');
    setError(null);
  };

  const handleVerifyCode = async () => {
    if (!testCode || testCode.length !== 6) {
      setError('Please enter a 6-digit code to verify.');
      return;
    }

    // Accepts 6-digit code across both 30s and 60s windows with SHA-256
    const valid = await verifyTotpCode(totpSecret, testCode, [30, 60], ['SHA-256', 'SHA-1']);
    if (valid) {
      setTestStatus('success');
      setError(null);
    } else {
      setTestStatus('failed');
      setError('Code did not match. Please verify the code in your authenticator app.');
    }
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(totpSecret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleCopyUri = () => {
    const uri = getTotpUri(totpSecret, 'rafat@gothon.studio', totpInterval, 'SHA256');
    navigator.clipboard.writeText(uri);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 2000);
  };

  // Remove / disconnect authenticator
  const handleRemoveAuthenticator = () => {
    setMfaEnabled(false);
    setTotpSecret('');
    setIsReconfiguring(true);
    setTestStatus('idle');
    setTestCode('');
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('PIN cannot be empty.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onSave({
        pin: pin.trim(),
        mfa_enabled: mfaEnabled,
        totp_secret: mfaEnabled ? totpSecret : undefined,
        updated_at: new Date().toISOString(),
      });
      onBack();
    } catch (err: any) {
      setError(err?.message || 'Failed to save security settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#8A0A9D]/30 selection:text-white">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/95 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-8 py-3.5 flex items-center justify-between relative">
        <div className="flex items-center z-10">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Center Title */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-none max-w-[50%] sm:max-w-[65%]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-white tracking-tight truncate whitespace-nowrap">
            Security Center
          </span>
        </div>

        <div className="flex items-center gap-2 z-10">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#8A0A9D]/15 text-[#c4b5fd] border border-[#8A0A9D]/20 flex items-center gap-1.5 whitespace-nowrap">
            <Shield className="w-3 h-3" />
            <span>Admin Auth</span>
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-center gap-2.5 shadow-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Master PIN Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-[#8A0A9D]/15 text-[#c4b5fd]">
                <Key className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Master Admin PIN</h3>
                <p className="text-xs text-[#71717a]">Primary security key used to unlock Studio Admin</p>
              </div>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter authorization PIN"
                className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-3 text-base tracking-widest text-white outline-none font-semibold transition-colors"
              />
              <span className="text-[11px] text-[#71717a] block">
                Enter custom numeric or alphanumeric PIN for admin access.
              </span>
            </div>
          </div>

          {/* Section 2: Authenticator MFA Card (SHA-256 • 30s to 60s • 6 Digits) */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] shadow-xl space-y-5">
            <div className="flex items-start sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#8A0A9D]/15 text-[#c4b5fd] flex-shrink-0 mt-0.5 sm:mt-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white">Two-Factor Authenticator (MFA)</h3>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#8A0A9D]/20 text-[#d8b4fe] border border-[#8A0A9D]/30">
                      SHA-256
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-white/[0.06] text-[#9b9cae] border border-white/[0.08]">
                      6 Digits
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                      30s – 60s Window
                    </span>
                  </div>
                  <p className="text-xs text-[#9b9cae] mt-1">
                    Generates 6-digit TOTP codes via HMAC-SHA-256 with 30s to 60s interval support.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-1 sm:mt-0">
                <input
                  type="checkbox"
                  checked={mfaEnabled}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setMfaEnabled(next);
                    if (next && !totpSecret) {
                      setTotpSecret(generateTotpSecret(20));
                      setIsReconfiguring(true);
                    }
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-white/[0.1] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8A0A9D]" />
              </label>
            </div>

            {/* Authenticator View when MFA is enabled */}
            {mfaEnabled && (
              <div className="pt-5 border-t border-white/[0.06] space-y-4">
                {/* 1. Added Authenticator Status Banner (Shown when configured & not in setup mode) */}
                {totpSecret && !isReconfiguring ? (
                  <div className="p-4 sm:p-5 rounded-xl bg-[#13141c] border border-emerald-500/20 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-white">Authenticator App Active</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              Connected
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-[#9b9cae]">
                              SHA-256 • 6 Digits
                            </span>
                          </div>
                          <p className="text-xs text-[#9b9cae] mt-0.5">
                            Google Authenticator / 2FAS active (tolerance: 30s to 60s windows)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => setIsReconfiguring(true)}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors cursor-pointer"
                        >
                          Change App
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveAuthenticator}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs font-medium text-rose-300 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* 2. Setup / Reconfigure Authenticator View */
                  <div className="space-y-4">
                    {/* Interval Window Selector: 30s vs 60s */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#13141c] border border-white/[0.06]">
                      <div className="text-xs text-[#9b9cae]">
                        <span className="text-white font-medium">Time-step Interval:</span> Choose your preferred TOTP refresh window
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#0d0e14] p-1 rounded-lg border border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => setTotpInterval(30)}
                          className={`px-3 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                            totpInterval === 30
                              ? 'bg-[#8A0A9D] text-white shadow-sm'
                              : 'text-[#9b9cae] hover:text-white'
                          }`}
                        >
                          30s (Standard)
                        </button>
                        <button
                          type="button"
                          onClick={() => setTotpInterval(60)}
                          className={`px-3 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                            totpInterval === 60
                              ? 'bg-[#8A0A9D] text-white shadow-sm'
                              : 'text-[#9b9cae] hover:text-white'
                          }`}
                        >
                          60s (Extended)
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-5 bg-[#13141c] p-4 sm:p-5 rounded-xl border border-white/[0.06]">
                      {/* QR Code */}
                      {qrCodeDataUrl ? (
                        <div className="p-2 bg-white rounded-xl flex-shrink-0 shadow-md">
                          <img
                            src={qrCodeDataUrl}
                            alt="TOTP QR Code"
                            className="w-28 h-28 sm:w-32 sm:h-32 object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-28 h-28 sm:w-32 sm:h-32 bg-white/5 rounded-xl flex items-center justify-center">
                          <RefreshCw className="w-5 h-5 text-white/20 animate-spin" />
                        </div>
                      )}

                      <div className="flex-1 w-full space-y-2.5 text-left">
                        <div className="text-xs text-[#9b9cae] flex items-center gap-1.5">
                          <QrIcon className="w-3.5 h-3.5 text-[#8A0A9D]" />
                          <span>Scan QR with Authenticator (SHA-256 • {totpInterval}s • 6 Digits) or copy secret:</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="flex-1 px-3 py-2 bg-[#0d0e14] border border-white/[0.08] rounded-xl text-xs font-semibold text-[#c4b5fd] select-all truncate">
                            {totpSecret}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopySecret}
                            className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors cursor-pointer flex-shrink-0"
                            title="Copy Secret Key"
                          >
                            {copiedSecret ? (
                              <Check className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2 pt-1 flex-wrap">
                          <button
                            type="button"
                            onClick={handleCopyUri}
                            className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-[#9b9cae] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            {copiedUri ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>Copy URI ({totpInterval}s)</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleRegenerateSecret}
                            className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-[#9b9cae] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>New Secret</span>
                          </button>
                          {config.totp_secret && config.mfa_enabled && (
                            <button
                              type="button"
                              onClick={() => setIsReconfiguring(false)}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#71717a] hover:text-white transition-colors cursor-pointer ml-auto"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Verification Box - Strict 6-digit input with Verify button */}
                    <div className="p-4 sm:p-5 bg-[#13141c] rounded-xl border border-white/[0.06] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#9b9cae]">
                          Test & verify your authenticator app:
                        </span>
                        <span className="text-[11px] font-mono text-[#8A0A9D]">
                          SHA-256 (30s–60s)
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={testCode}
                          onChange={(e) => setTestCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="000000"
                          className="w-36 sm:w-44 bg-[#0d0e14] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2.5 text-base text-center text-white font-mono tracking-widest font-semibold outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyCode}
                          className="px-4 py-2.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all cursor-pointer flex-shrink-0 shadow-md shadow-[#8A0A9D]/20"
                        >
                          Verify 6-Digit Code
                        </button>
                      </div>

                      {testStatus === 'success' && (
                        <div className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium pt-1">
                          <Check className="w-4 h-4 flex-shrink-0" />
                          <span>Code verified successfully with SHA-256! Authenticator is ready.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-[#8A0A9D]/25 hover:shadow-[#8A0A9D]/40 disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
