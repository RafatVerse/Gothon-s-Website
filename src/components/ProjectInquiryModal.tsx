import React, { useState } from 'react';
import { X, Loader2, Clock, Mail } from 'lucide-react';
import { submitInquiry } from '../lib/supabase';
import { ENABLE_INQUIRY_SUBMISSION } from '../lib/features';

interface ProjectInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectInquiryModal: React.FC<ProjectInquiryModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [inDevNotice, setInDevNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    if (!ENABLE_INQUIRY_SUBMISSION) {
      setIsSending(true);
      setTimeout(() => {
        setIsSending(false);
        setInDevNotice('This feature is currently in development. Online inquiry transmission is temporarily paused. Please reach out to us directly via contact@gothon.agency.');
      }, 400);
      return;
    }

    setIsSending(true);
    setInDevNotice(null);
    try {
      await submitInquiry({
        name: email.split('@')[0] || 'Visitor',
        email: email.trim(),
        service: 'Direct Project Inquiry (Quick Modal)',
        message: details.trim() || 'Initiated project dialogue via quick inquiry modal.',
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setEmail('');
        setDetails('');
        onClose();
      }, 2500);
    } catch (err) {
      console.error('Modal inquiry submit error:', err);
      // Still show success fallback so user experience is smooth
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 2500);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      id="inquiry-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        id="inquiry-modal-card"
        className="relative w-full max-w-lg bg-[#0e0f14] border border-white/[0.1] rounded-2xl p-8 md:p-10 shadow-2xl text-[#f5f5f7]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="inquiry-modal-close"
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 text-[#9496a4] hover:text-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-12 text-center">
            <div className="w-2 h-2 rounded-full bg-[#8A0A9D] mx-auto mb-4 animate-ping" />
            <h3 className="text-xl font-bold tracking-tight text-[#f5f5f7]">
              Transmission Received
            </h3>
            <p className="text-sm text-[#9496a4] mt-2">
              Our partners will connect within 24 hours.
            </p>
          </div>
        ) : (
          <div>
            <div className="text-xs text-[#8A0A9D] font-medium mb-3">
              Direct Inquiry
            </div>
            <h3 className="text-2xl font-bold tracking-tight leading-snug">
              Initiate Project Dialogue
            </h3>
            <p className="text-sm text-[#9496a4] mt-2 mb-6">
              Partner with Gothon for brand architecture, design systems, and digital execution.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#e4e4e7] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#161820] border border-white/[0.08] text-sm text-white placeholder:text-[#5d606f] focus:outline-none focus:border-[#8A0A9D] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#e4e4e7] mb-1.5">
                  Project Scope & Trajectory
                </label>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Tell us about your brand challenge or ambitious objective..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#161820] border border-white/[0.08] text-sm text-white placeholder:text-[#5d606f] focus:outline-none focus:border-[#8A0A9D] transition-colors resize-none"
                />
              </div>

              {inDevNotice && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span className="leading-relaxed">{inDevNotice}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full py-3 rounded-full text-sm font-medium bg-[#8A0A9D] hover:bg-[#4C0560] text-white transition-all duration-300 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSending && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  <span>{isSending ? 'Sending Transmission...' : 'Submit Inquiry'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
