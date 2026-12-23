import React, { useState } from 'react';
import {
  ChevronLeft,
  Shield,
  Key,
  Check,
  AlertCircle,
} from 'lucide-react';
import { AdminAuthConfig } from '../../types/team';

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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
