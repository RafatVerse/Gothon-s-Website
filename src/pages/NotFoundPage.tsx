import React from 'react';
import { ArrowLeft, Home, Mail, Compass } from 'lucide-react';
import { GothonLogo } from '../components/GothonLogo';

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onNavigateContact: () => void;
  onNavigateAbout: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigateHome,
  onNavigateContact,
  onNavigateAbout,
}) => {
  return (
    <div className="min-h-screen bg-[#08080a] text-[#f4f4f6] flex flex-col justify-between selection:bg-[#8A0A9D]/30 selection:text-white">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 flex items-center justify-between border-b border-white/[0.06]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          aria-label="Gothon Home"
          className="cursor-pointer focus:outline-none"
        >
          <GothonLogo className="w-28 sm:w-32 h-auto opacity-95 hover:opacity-100 transition-opacity" />
        </a>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2 text-xs text-[#a1a1aa] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Site</span>
        </a>
      </header>

      {/* Main 404 Content */}
      <main className="relative max-w-3xl mx-auto px-6 py-20 text-center flex flex-col items-center overflow-hidden">
        {/* Subtle atmospheric ambient glow */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, rgba(138, 10, 157, 0.16) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 70%)',
            transform: 'translate3d(0, 0, 0)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[11px] font-mono text-[#a1a1aa] tracking-wider mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
            <span>HTTP 404 — Route not located</span>
          </div>

        <h1 className="text-4xl sm:text-6xl font-normal tracking-tight text-white mb-6">
          The requested coordinate does not exist.
        </h1>

        <p className="text-base sm:text-lg text-[#8e8f9c] max-w-xl font-normal leading-relaxed mb-12">
          The route you navigated to has been moved, archived, or was entered incorrectly. Use the verified directories below to continue.
        </p>

        {/* Directory links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-xl">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="flex flex-col items-center justify-center p-5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-[#8A0A9D]/50 transition-all text-center group cursor-pointer"
          >
            <Home className="w-5 h-5 text-[#71717a] group-hover:text-[#e9d5ff] mb-3 transition-colors" />
            <span className="text-sm font-medium text-white mb-1">Homepage</span>
            <span className="text-xs text-[#71717a]">Primary studio overview</span>
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAbout();
            }}
            className="flex flex-col items-center justify-center p-5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-[#8A0A9D]/50 transition-all text-center group cursor-pointer"
          >
            <Compass className="w-5 h-5 text-[#71717a] group-hover:text-[#e9d5ff] mb-3 transition-colors" />
            <span className="text-sm font-medium text-white mb-1">About Studio</span>
            <span className="text-xs text-[#71717a]">Disciplines and team</span>
          </a>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigateContact();
            }}
            className="flex flex-col items-center justify-center p-5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-[#8A0A9D]/50 transition-all text-center group cursor-pointer"
          >
            <Mail className="w-5 h-5 text-[#71717a] group-hover:text-[#e9d5ff] mb-3 transition-colors" />
            <span className="text-sm font-medium text-white mb-1">Inquiries</span>
            <span className="text-xs text-[#71717a]">Start a conversation</span>
          </a>
        </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-8 border-t border-white/[0.06] text-center text-xs text-[#52525b]">
        © {new Date().getFullYear()} Gothon. All rights reserved.
      </footer>
    </div>
  );
};
