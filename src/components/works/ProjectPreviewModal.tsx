import React, { useEffect, useRef } from 'react';
import { X, Sparkles, FolderGit2 } from 'lucide-react';
import { Project } from '../../types/project';
import { GothonLogo } from '../GothonLogo';

interface ProjectPreviewModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectPreviewModal: React.FC<ProjectPreviewModalProps> = ({
  project,
  isOpen,
  onClose,
}) => {
  const scrollPosRef = useRef<number>(0);
  const modalContainerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll and restore previous scroll position upon close
  useEffect(() => {
    if (isOpen) {
      scrollPosRef.current = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';

      // Reset modal container scroll to top
      if (modalContainerRef.current) {
        modalContainerRef.current.scrollTop = 0;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Browser back button handling
  useEffect(() => {
    if (!isOpen || !project) return;

    const originalUrl = window.location.href;
    const projectUrl = `${window.location.pathname}#project-${project.slug}`;

    // Push hash state so browser back button closes modal
    window.history.pushState({ modalOpen: true, projectSlug: project.slug }, '', projectUrl);

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      // If closing programmatically and hash is still active, revert back cleanly
      if (window.location.hash === `#project-${project.slug}`) {
        window.history.replaceState({}, '', originalUrl.split('#')[0]);
      }
    };
  }, [isOpen, project, onClose]);

  if (!isOpen || !project) {
    return null;
  }

  // Helper to safely render markdown-like content into semantic blocks
  const renderFormattedContent = (rawText?: string | null) => {
    if (!rawText || !rawText.trim()) return null;

    const lines = rawText.split('\n');
    const blocks: React.ReactNode[] = [];
    let currentParagraph: string[] = [];

    const flushParagraph = (key: number) => {
      if (currentParagraph.length > 0) {
        blocks.push(
          <p key={`p-${key}`} className="text-base sm:text-lg text-[#c4c6d0] leading-relaxed mb-6 font-normal">
            {currentParagraph.join(' ')}
          </p>
        );
        currentParagraph = [];
      }
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushParagraph(idx);
        return;
      }

      if (trimmed.startsWith('### ')) {
        flushParagraph(idx);
        blocks.push(
          <h3
            key={`h3-${idx}`}
            className="text-lg sm:text-xl font-bold text-white tracking-tight mt-8 mb-3 flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#8A0A9D]" />
            <span>{trimmed.replace(/^###\s+/, '')}</span>
          </h3>
        );
      } else if (trimmed.startsWith('## ')) {
        flushParagraph(idx);
        blocks.push(
          <h2
            key={`h2-${idx}`}
            className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-10 mb-4"
          >
            {trimmed.replace(/^##\s+/, '')}
          </h2>
        );
      } else if (trimmed.startsWith('# ')) {
        flushParagraph(idx);
        blocks.push(
          <h1
            key={`h1-${idx}`}
            className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-12 mb-4"
          >
            {trimmed.replace(/^#\s+/, '')}
          </h1>
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        flushParagraph(idx);
        blocks.push(
          <li key={`li-${idx}`} className="text-base text-[#c4c6d0] leading-relaxed ml-4 list-disc mb-1.5">
            {trimmed.replace(/^[-*]\s+/, '')}
          </li>
        );
      } else {
        currentParagraph.push(trimmed);
      }
    });

    flushParagraph(lines.length);
    return blocks;
  };

  const galleryImages = (project.gallery_images || []).filter(
    (img) => typeof img === 'string' && img.trim().length > 0 && img !== project.main_image_url
  );

  return (
    <div
      ref={modalContainerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 bg-[#08080a] text-[#f5f5f7] overflow-y-auto overscroll-contain animate-fadeIn"
    >
      {/* =========================================================================
          STICKY EDITORIAL HEADER
          - Compact, remains visible while visitor scrolls
          - Contains Gothon logo / brand mark + Category pill + Close button
          - Strictly NO previous/next navigation buttons
          ========================================================================= */}
      <header className="sticky top-0 z-40 bg-[#08080a]/90 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <GothonLogo className="w-6 h-6 text-white" />
            <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">
              Gothon
            </span>
          </div>
          <span className="text-white/20 hidden sm:inline">/</span>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/[0.04] text-[#c4b5fd] border border-white/[0.08] flex items-center gap-1.5 truncate max-w-[180px] sm:max-w-xs">
            <FolderGit2 className="w-3 h-3 text-[#8A0A9D] flex-shrink-0" />
            <span className="truncate">{project.category}</span>
          </span>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project preview (Escape)"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 text-[#f5f5f7] border border-white/[0.1] text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
        >
          <span className="hidden sm:inline text-xs text-[#9b9cae] group-hover:text-white transition-colors">
            Close
          </span>
          <X className="w-4 h-4 text-white group-hover:rotate-90 transition-transform duration-200" />
        </button>
      </header>

      {/* =========================================================================
          PROJECT CONTENT (EDITORIAL SEQUENCE)
          1. Main Project Image (Visual Priority)
          2. Project Title
          3. Category
          4. Short Description
          5. Project Overview / Editorial Content
          6. Optional Supporting Gallery Images
          ========================================================================= */}
      <main className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-10 pb-24">
        {/* 1. Main Project Image */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#13141c] border border-white/[0.08] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] mb-8 sm:mb-12 group">
          <img
            src={project.main_image_url}
            alt={project.title}
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
          {/* Subtle soft ambient rim gradient */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#08080a] via-transparent to-transparent opacity-40"
          />
        </div>

        {/* 2 & 3. Category & Title */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#8A0A9D]">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>{project.category}</span>
          </div>

          <h1
            id="project-modal-title"
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]"
          >
            {project.title}
          </h1>
        </div>

        {/* 4. Short Description */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-10">
          <p className="text-base sm:text-lg md:text-xl text-[#e4e4e7] font-normal leading-relaxed">
            {project.short_description}
          </p>
        </div>

        {/* 5. Project Overview / Editorial Content */}
        {project.content && project.content.trim().length > 0 && (
          <div className="border-t border-white/[0.08] pt-8 mb-12 max-w-3xl">
            <h2 className="text-xs font-mono tracking-wider text-[#8e90a2] mb-6">
              Project overview & architecture
            </h2>
            <div className="prose-editorial">
              {renderFormattedContent(project.content)}
            </div>
          </div>
        )}

        {/* 6. Optional Supporting Gallery Images */}
        {galleryImages.length > 0 && (
          <div className="border-t border-white/[0.08] pt-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-mono tracking-wider text-[#8e90a2]">
                Supporting frames & artifacts
              </h2>
              <span className="text-xs font-mono text-white/40">
                {galleryImages.length} {galleryImages.length === 1 ? 'Frame' : 'Frames'}
              </span>
            </div>

            <div className={`grid gap-4 sm:gap-6 ${galleryImages.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {galleryImages.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative w-full aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden bg-[#13141c] border border-white/[0.08] shadow-lg"
                >
                  <img
                    src={imgUrl}
                    alt={`${project.title} gallery frame ${idx + 1}`}
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Dismiss Action */}
        <div className="pt-16 sm:pt-20 text-center border-t border-white/[0.06] mt-12">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 text-white border border-white/[0.1] text-sm font-semibold transition-all duration-200 cursor-pointer shadow-md inline-flex items-center gap-2"
          >
            <span>Back to Works</span>
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      </main>
    </div>
  );
};
