import React from 'react';

interface GlowingBlobsProps {
  variant?: 'hero' | 'about' | 'services' | 'process' | 'why' | 'team' | 'cta' | 'page';
  className?: string;
}

/**
 * 60FPS OPTIMIZED AMBIENT GLOW COMPONENT
 *
 * Provides understated, visible purple ambient glow (#8A0A9D / #4C0560)
 * without expensive multi-pass Gaussian blur filters that cause frame drops.
 * Uses hardware-accelerated radial gradient falloffs with translate3d isolation.
 */
export const GlowingBlobs: React.FC<GlowingBlobsProps> = ({
  variant = 'about',
  className = '',
}) => {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none z-0 ${className}`}
      aria-hidden="true"
    >
      {/* ─────────────────────────────────────────────────────────────
          HERO: Preserved exactly as requested ("hero ta jemon achhe temoni thakbe")
          ───────────────────────────────────────────────────────────── */}
      {variant === 'hero' && (
        <>
          <div
            className="absolute -top-24 -right-24 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.16) 42%, transparent 70%)',
              filter: 'blur(130px)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute -bottom-36 -left-32 w-[520px] sm:w-[680px] h-[520px] sm:h-[680px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(76, 5, 96, 0.24) 0%, rgba(138, 10, 157, 0.12) 48%, transparent 72%)',
              filter: 'blur(140px)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[340px] h-[340px] rounded-full animate-blob-glow opacity-80"
            style={{
              background:
                'radial-gradient(circle, rgba(138, 10, 157, 0.18) 0%, rgba(76, 5, 96, 0.08) 50%, transparent 70%)',
              filter: 'blur(100px)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ABOUT: Subtle, feather-soft atmospheric gradient without heavy blur
          ───────────────────────────────────────────────────────────── */}
      {variant === 'about' && (
        <>
          <div
            className="absolute top-1/4 -left-20 w-[420px] sm:w-[500px] h-[420px] sm:h-[500px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.14) 0%, rgba(138, 10, 157, 0.07) 35%, rgba(76, 5, 96, 0.03) 55%, transparent 72%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute -bottom-16 -right-16 w-[380px] sm:w-[460px] h-[380px] sm:h-[460px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.15) 0%, rgba(138, 10, 157, 0.08) 40%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SERVICES: Optimized lightweight glow for 60fps horizontal carousel
          ───────────────────────────────────────────────────────────── */}
      {variant === 'services' && (
        <>
          <div
            className="absolute -top-10 right-1/4 w-[450px] sm:w-[540px] h-[340px] sm:h-[400px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(ellipse at 50% 40%, rgba(138, 10, 157, 0.13) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute -bottom-16 -left-16 w-[420px] sm:w-[500px] h-[420px] sm:h-[500px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.15) 0%, rgba(138, 10, 157, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] max-w-full h-[240px] rounded-full opacity-60 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(138, 10, 157, 0.11) 0%, rgba(76, 5, 96, 0.04) 50%, transparent 72%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PROCESS: Soft progression path ambient backlight
          ───────────────────────────────────────────────────────────── */}
      {variant === 'process' && (
        <>
          <div
            className="absolute top-1/3 left-1/6 w-[420px] sm:w-[500px] h-[400px] sm:h-[480px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.13) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute bottom-8 right-1/10 w-[380px] sm:w-[460px] h-[380px] sm:h-[460px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(76, 5, 96, 0.15) 0%, rgba(138, 10, 157, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          WHY GOTHON: Restrained asymmetric purple glow
          ───────────────────────────────────────────────────────────── */}
      {variant === 'why' && (
        <>
          <div
            className="absolute top-1/4 -right-16 w-[420px] sm:w-[500px] h-[420px] sm:h-[500px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.14) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute -bottom-16 -left-16 w-[380px] sm:w-[460px] h-[380px] sm:h-[460px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.15) 0%, rgba(138, 10, 157, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TEAM: Soft upper atmosphere
          ───────────────────────────────────────────────────────────── */}
      {variant === 'team' && (
        <>
          <div
            className="absolute top-10 left-1/3 w-[420px] sm:w-[500px] h-[380px] sm:h-[450px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.13) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute -bottom-14 -right-12 w-[380px] sm:w-[450px] h-[380px] sm:h-[450px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.14) 0%, rgba(138, 10, 157, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          FINAL CTA: Luminous but lightweight closing atmosphere
          ───────────────────────────────────────────────────────────── */}
      {variant === 'cta' && (
        <>
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[680px] h-[380px] sm:h-[480px] rounded-full animate-blob-glow"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(138, 10, 157, 0.17) 0%, rgba(76, 5, 96, 0.09) 45%, transparent 72%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PAGE / STANDALONE: Fast, zero-lag page depth
          ───────────────────────────────────────────────────────────── */}
      {variant === 'page' && (
        <>
          <div
            className="absolute top-20 -left-16 w-[440px] sm:w-[520px] h-[440px] sm:h-[520px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.14) 0%, rgba(76, 5, 96, 0.06) 45%, transparent 72%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
          <div
            className="absolute top-1/2 -right-16 w-[400px] sm:w-[480px] h-[400px] sm:h-[480px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.15) 0%, rgba(138, 10, 157, 0.06) 45%, transparent 70%)',
              transform: 'translate3d(0,0,0)',
            }}
          />
        </>
      )}
    </div>
  );
};
