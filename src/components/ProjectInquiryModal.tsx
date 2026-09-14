import React, { useState } from 'react';
import { X } from 'lucide-react';

interface ProjectInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectInquiryModal: React.FC<ProjectInquiryModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
      setDetails('');
      onClose();
    }, 2200);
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
            <div className="w-2 h-2 rounded-full bg-[#7c5cfc] mx-auto mb-4 animate-ping" />
            <h3 className="text-xl font-bold uppercase tracking-tight text-[#f5f5f7]">
              Transmission Received
            </h3>
            <p className="text-sm text-[#9496a4] mt-2">
              Our partners will connect within 24 hours.
            </p>
          </div>
        ) : (
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-[#7c5cfc] font-medium mb-3">
              Direct Inquiry
            </div>
            <h3 className="text-2xl font-bold uppercase tracking-tight leading-snug">
              Initiate Project Dialogue
            </h3>
            <p className="text-xs text-[#9496a4] mt-2 mb-6">
              Partner with Gothon for brand architecture, design systems, and digital execution.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#9496a4] mb-1.5 font-medium">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-4 py-2.5 rounded-lg bg-[#161820] border border-white/[0.08] text-sm text-white placeholder:text-[#5d606f] focus:outline-none focus:border-[#7c5cfc] transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#9496a4] mb-1.5 font-medium">
                  Project Scope & Trajectory
                </label>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Tell us about your brand challenge or ambitious objective..."
                  className="w-full px-4 py-2.5 rounded-lg bg-[#161820] border border-white/[0.08] text-sm text-white placeholder:text-[#5d606f] focus:outline-none focus:border-[#7c5cfc] transition-colors resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-full text-xs uppercase tracking-[0.2em] font-semibold bg-[#7c5cfc] hover:bg-[#6c48f9] text-white transition-all duration-300 shadow-lg cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
