import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Linkedin,
  Twitter,
  Instagram,
  Github,
  Globe,
  Clock,
  Briefcase,
} from 'lucide-react';
import { TeamMember } from '../../types/team';

interface MemberProfileModalProps {
  member: TeamMember | null;
  onClose: () => void;
}

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  member,
  onClose,
}) => {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (member) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [member, onClose]);

  if (!member) return null;

  // Filter existing social accounts
  const socialLinks = member.social_links || {};
  const hasLinkedIn = Boolean(socialLinks.linkedin?.trim());
  const hasTwitter = Boolean(socialLinks.twitter?.trim());
  const hasInstagram = Boolean(socialLinks.instagram?.trim());
  const hasGithub = Boolean(socialLinks.github?.trim());
  const hasWebsite = Boolean(socialLinks.website?.trim());
  const hasAnySocial =
    hasLinkedIn || hasTwitter || hasInstagram || hasGithub || hasWebsite;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/85 backdrop-blur-xl"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-modal-name"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl bg-[#0d0e14] border border-white/[0.1] rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] md:max-h-[82vh]"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-[#0a0b10]/80 hover:bg-white/[0.1] text-[#9b9cae] hover:text-white border border-white/[0.08] backdrop-blur-md transition-all cursor-pointer"
            aria-label="Close profile modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Column: Portrait Image */}
          <div className="relative w-full md:w-5/12 bg-[#090a0f] flex-shrink-0 aspect-[4/5] md:aspect-auto overflow-hidden">
            <img
              src={member.photo_url}
              alt={member.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
            {/* Subtle vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e14] via-transparent to-transparent md:hidden" />
          </div>

          {/* Right Column: Member Details & Information */}
          <div className="flex-1 p-6 sm:p-8 md:p-10 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              {/* Header: Department pill & Role & Name */}
              <div>
                {member.department && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7c5cfc]/15 border border-[#7c5cfc]/30 text-[#c4b5fd] text-xs font-semibold tracking-wide uppercase mb-3">
                    <Briefcase className="w-3 h-3 text-[#7c5cfc]" />
                    <span>{member.department}</span>
                  </div>
                )}

                <h2
                  id="member-modal-name"
                  className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight"
                >
                  {member.name}
                </h2>

                <p className="text-sm sm:text-base font-medium text-[#7c5cfc] mt-1.5">
                  {member.role}
                </p>

                {/* Experience Badge (only if available) */}
                {member.experience?.trim() && (
                  <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-[#c4c6d0]">
                    <Clock className="w-3.5 h-3.5 text-[#7c5cfc]" />
                    <span>{member.experience}</span>
                  </div>
                )}
              </div>

              {/* Bio / Description (only if available) */}
              {member.bio?.trim() && (
                <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                  <p className="text-sm sm:text-base text-[#9b9cae] leading-relaxed whitespace-pre-line font-normal">
                    {member.bio}
                  </p>
                </div>
              )}
            </div>

            {/* Social Accounts (only if available) */}
            {hasAnySocial && (
              <div className="pt-6 mt-6 border-t border-white/[0.06]">
                <span className="text-[11px] uppercase tracking-wider text-[#71717a] font-semibold block mb-3">
                  Connect & Links
                </span>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {hasLinkedIn && (
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#9b9cae] hover:text-[#c4b5fd] transition-all duration-200"
                      title="LinkedIn"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  {hasTwitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#9b9cae] hover:text-[#c4b5fd] transition-all duration-200"
                      title="Twitter / X"
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}
                  {hasInstagram && (
                    <a
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#9b9cae] hover:text-[#c4b5fd] transition-all duration-200"
                      title="Instagram"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                  {hasGithub && (
                    <a
                      href={socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#9b9cae] hover:text-[#c4b5fd] transition-all duration-200"
                      title="GitHub"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {hasWebsite && (
                    <a
                      href={socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#9b9cae] hover:text-[#c4b5fd] transition-all duration-200"
                      title="Personal Website"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
