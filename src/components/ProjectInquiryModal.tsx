import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { SITE_CONTACT } from '../config/siteContact';
import { openEmailComposer, type EmailComposeResult } from '../lib/emailComposer';
import { EmailComposeFallback } from './EmailComposeFallback';

interface ProjectInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectInquiryModal: React.FC<ProjectInquiryModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [composeResult, setComposeResult] = useState<EmailComposeResult | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    const cleanEmail = email.trim();
    const cleanDetails = details.trim() || 'Initiated project dialogue via quick inquiry modal.';
    const subject = `Quick Project Inquiry | ${cleanEmail}`;
    const body = [
      'Hello Gothon Studio Team,',
      '',
      'I would like to start a project dialogue:',
      '',
      `Email: ${cleanEmail}`,
      '',
      'Project Scope & Trajectory:',
      cleanDetails,
    ].join('\n');

    const result = openEmailComposer(subject, body);
    setComposeResult(result);
  };

  const handleClose = () => {
    setComposeResult(null);
    onClose();
  };

  return (
    <div
      id="inquiry-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity duration-300"
      onClick={handleClose}
    >
      <div
        id="inquiry-modal-card"
        className="relative w-full max-w-lg bg-[#0e0f14] border border-white/[0.1] rounded-2xl p-8 md:p-10 shadow-2xl text-[#f5f5f7]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="inquiry-modal-close"
          type="button"
          onClick={handleClose}
          className="absolute top-6 right-6 text-[#9496a4] hover:text-white transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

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

          {composeResult && (
            <div className="mb-5">
              <EmailComposeFallback
                compact
                composeResult={composeResult}
                title="Email Draft Ready"
                description={`We opened a pre-filled email addressed to ${SITE_CONTACT.email}. Just hit Send — or use the options below if nothing opened.`}
              />
            </div>
          )}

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

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-full text-sm font-medium bg-[#8A0A9D] hover:bg-[#4C0560] text-white transition-all duration-300 shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Open Email to Send</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
