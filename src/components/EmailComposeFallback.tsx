import React, { useState } from 'react';
import { CheckCircle2, Mail, ExternalLink, Copy, Check } from 'lucide-react';
import {
  RECIPIENT_EMAIL,
  formatEmailForClipboard,
  type EmailComposeResult,
} from '../lib/emailComposer';

interface EmailComposeFallbackProps {
  composeResult: EmailComposeResult;
  title?: string;
  description?: string;
  compact?: boolean;
}

export const EmailComposeFallback: React.FC<EmailComposeFallbackProps> = ({
  composeResult,
  title = 'Email Draft Ready',
  description = `We opened a pre-filled email addressed to ${RECIPIENT_EMAIL}. Just click Send in your email client — or use the options below if nothing opened.`,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const fullText = formatEmailForClipboard(composeResult.subject, composeResult.body);
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div
      className={`${
        compact ? 'p-4' : 'p-5'
      } rounded-2xl bg-[#8A0A9D]/10 border border-[#8A0A9D]/30 text-left space-y-3 animate-fadeIn`}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#e879f9] mt-0.5 flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-white">{title}</p>
          <p className="text-xs text-[#c4b5fd]/85 leading-relaxed mt-1">{description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <a
          href={composeResult.gmailUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#8A0A9D] hover:bg-[#770887] text-white text-xs font-medium transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open Gmail Web</span>
        </a>

        <a
          href={composeResult.mailtoUrl}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[#f5f5f7] text-xs font-medium transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Open Default Mail App</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[#f5f5f7] text-xs font-medium transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Email Text</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
