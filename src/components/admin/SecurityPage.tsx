import React, { useState } from 'react';
import {
  ChevronLeft,
  Shield,
  Key,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { adminChangePin } from '../../lib/adminApi';

interface SecurityPageProps {
  onBack: () => void;
  onPinChanged: () => void;
}

const MIN_PIN_LENGTH = 6;

export const SecurityPage: React.FC<SecurityPageProps> = ({
  onBack,
  onPinChanged,
}) => {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPins, setShowPins] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPin.trim()) {
      setError('Please enter your current PIN.');
      return;
    }
    if (!newPin.trim() || newPin.trim().length < MIN_PIN_LENGTH) {
      setError(`New PIN must be at least ${MIN_PIN_LENGTH} characters.`);
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setError('New PIN and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      await adminChangePin(currentPin.trim(), newPin.trim());
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      onPinChanged();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update admin PIN.');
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
          {/* Master PIN Rotation Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] shadow-xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#8A0A9D]/15 text-[#c4b5fd]">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Change Master Admin PIN</h3>
                  <p className="text-xs text-[#71717a]">
                    PINs are hashed securely on the server and never exposed to the browser.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPins((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-medium text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
              >
                {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPins ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="security-current-pin"
                  className="block text-xs font-semibold text-[#c4c6d0] mb-1.5"
                >
                  Current PIN
                </label>
                <input
                  id="security-current-pin"
                  type={showPins ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value)}
                  placeholder="Enter current PIN"
                  className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-3 text-sm tracking-widest text-white outline-none font-mono transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="security-new-pin"
                    className="block text-xs font-semibold text-[#c4c6d0] mb-1.5"
                  >
                    New PIN
                  </label>
                  <input
                    id="security-new-pin"
                    type={showPins ? 'text' : 'password'}
                    required
                    minLength={MIN_PIN_LENGTH}
                    maxLength={64}
                    autoComplete="new-password"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder={`Minimum ${MIN_PIN_LENGTH} characters`}
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-3 text-sm tracking-widest text-white outline-none font-mono transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="security-confirm-pin"
                    className="block text-xs font-semibold text-[#c4c6d0] mb-1.5"
                  >
                    Confirm New PIN
                  </label>
                  <input
                    id="security-confirm-pin"
                    type={showPins ? 'text' : 'password'}
                    required
                    minLength={MIN_PIN_LENGTH}
                    maxLength={64}
                    autoComplete="new-password"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder="Re-enter new PIN"
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-3 text-sm tracking-widest text-white outline-none font-mono transition-colors"
                  />
                </div>
              </div>

              <span className="text-[11px] text-[#71717a] block">
                Use at least {MIN_PIN_LENGTH} numeric or alphanumeric characters for strong protection.
              </span>
            </div>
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
              <span>{saving ? 'Updating...' : 'Update PIN'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
