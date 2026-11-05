import React from 'react';

interface GlowingBlobsProps {
  variant?: 'hero' | 'about' | 'services' | 'process' | 'why' | 'team' | 'cta' | 'page';
  className?: string;
}

export const GlowingBlobs: React.FC<GlowingBlobsProps> = ({
  variant = 'about',
  className = '',
}) => {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none z-0 ${className}`}
      aria-hidden="true"
    >
      {variant === 'hero' && (
        <>
          {/* Top-Right Glowing Magenta-Purple Orb */}
          <div
            className="absolute -top-24 -right-24 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.16) 42%, transparent 70%)',
              filter: 'blur(130px)',
            }}
          />
          {/* Bottom-Left Deep Royal Purple Ambient Reservoir */}
          <div
            className="absolute -bottom-36 -left-32 w-[520px] sm:w-[680px] h-[520px] sm:h-[680px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(76, 5, 96, 0.24) 0%, rgba(138, 10, 157, 0.12) 48%, transparent 72%)',
              filter: 'blur(140px)',
            }}
          />
          {/* Mid-Left Radiant Accent Sparkle */}
          <div
            className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[340px] h-[340px] rounded-full animate-blob-glow opacity-80"
            style={{
              background:
                'radial-gradient(circle, rgba(138, 10, 157, 0.18) 0%, rgba(76, 5, 96, 0.08) 50%, transparent 70%)',
              filter: 'blur(100px)',
            }}
          />
        </>
      )}

      {variant === 'about' && (
        <>
          {/* Asymmetric Left Main Glow */}
          <div
            className="absolute top-1/4 -left-28 w-[500px] sm:w-[640px] h-[500px] sm:h-[640px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.20) 0%, rgba(76, 5, 96, 0.15) 45%, transparent 70%)',
              filter: 'blur(135px)',
            }}
          />
          {/* Right Bottom Complementary Glow */}
          <div
            className="absolute -bottom-20 -right-24 w-[460px] sm:w-[580px] h-[460px] sm:h-[580px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(76, 5, 96, 0.22) 0%, rgba(138, 10, 157, 0.14) 40%, transparent 68%)',
              filter: 'blur(130px)',
            }}
          />
          {/* Center Floating Atmosphere */}
          <div
            className="absolute top-2/3 left-1/2 -translate-x-1/2 w-[380px] h-[280px] rounded-full animate-blob-glow opacity-70"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(138, 10, 157, 0.14) 0%, rgba(76, 5, 96, 0.06) 55%, transparent 75%)',
              filter: 'blur(110px)',
            }}
          />
        </>
      )}

      {variant === 'services' && (
        <>
          {/* Top Center-Right Wide Aurora Field */}
          <div
            className="absolute -top-16 right-1/4 w-[560px] sm:w-[720px] h-[440px] sm:h-[540px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(ellipse at 50% 40%, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.16) 46%, transparent 72%)',
              filter: 'blur(140px)',
            }}
          />
          {/* Bottom Left Fluid Glow */}
          <div
            className="absolute -bottom-28 -left-20 w-[520px] sm:w-[660px] h-[520px] sm:h-[660px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 60% 60%, rgba(76, 5, 96, 0.25) 0%, rgba(138, 10, 157, 0.13) 48%, transparent 70%)',
              filter: 'blur(145px)',
            }}
          />
          {/* Service Stage Horizontal Backdrop Luminescence */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] max-w-full h-[320px] rounded-full animate-blob-glow opacity-85"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(138, 10, 157, 0.16) 0%, rgba(76, 5, 96, 0.10) 50%, transparent 75%)',
              filter: 'blur(120px)',
            }}
          />
        </>
      )}

      {variant === 'process' && (
        <>
          {/* Stepped Process Focal Glow Behind Steps */}
          <div
            className="absolute top-1/3 left-1/5 w-[520px] sm:w-[680px] h-[480px] sm:h-[620px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.20) 0%, rgba(76, 5, 96, 0.16) 42%, transparent 70%)',
              filter: 'blur(140px)',
            }}
          />
          <div
            className="absolute bottom-10 right-1/10 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(76, 5, 96, 0.22) 0%, rgba(138, 10, 157, 0.12) 48%, transparent 72%)',
              filter: 'blur(135px)',
            }}
          />
        </>
      )}

      {variant === 'why' && (
        <>
          {/* Asymmetric Typography Backdrop Glow */}
          <div
            className="absolute top-1/4 -right-24 w-[540px] sm:w-[700px] h-[540px] sm:h-[700px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.16) 44%, transparent 70%)',
              filter: 'blur(140px)',
            }}
          />
          <div
            className="absolute -bottom-24 -left-20 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(76, 5, 96, 0.24) 0%, rgba(138, 10, 157, 0.12) 50%, transparent 72%)',
              filter: 'blur(135px)',
            }}
          />
          <div
            className="absolute top-2/3 right-1/3 w-[360px] h-[360px] rounded-full animate-blob-glow opacity-75"
            style={{
              background:
                'radial-gradient(circle, rgba(138, 10, 157, 0.15) 0%, rgba(76, 5, 96, 0.08) 52%, transparent 70%)',
              filter: 'blur(110px)',
            }}
          />
        </>
      )}

      {variant === 'team' && (
        <>
          {/* Center-Top Ambient Aura */}
          <div
            className="absolute top-10 left-1/3 w-[520px] sm:w-[660px] h-[460px] sm:h-[580px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.18) 0%, rgba(76, 5, 96, 0.14) 45%, transparent 70%)',
              filter: 'blur(135px)',
            }}
          />
          {/* Bottom Right Soft Presence */}
          <div
            className="absolute -bottom-20 -right-16 w-[480px] sm:w-[600px] h-[480px] sm:h-[600px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.22) 0%, rgba(138, 10, 157, 0.13) 48%, transparent 70%)',
              filter: 'blur(130px)',
            }}
          />
        </>
      )}

      {variant === 'cta' && (
        <>
          {/* Intense Center Radiance for Final Climax */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[860px] h-[480px] sm:h-[620px] rounded-full animate-blob-glow"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(138, 10, 157, 0.25) 0%, rgba(76, 5, 96, 0.18) 46%, transparent 74%)',
              filter: 'blur(145px)',
            }}
          />
          <div
            className="absolute -top-16 -left-20 w-[420px] h-[420px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle, rgba(138, 10, 157, 0.16) 0%, transparent 68%)',
              filter: 'blur(110px)',
            }}
          />
          <div
            className="absolute -bottom-16 -right-20 w-[460px] h-[460px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle, rgba(76, 5, 96, 0.22) 0%, transparent 68%)',
              filter: 'blur(120px)',
            }}
          />
        </>
      )}

      {variant === 'page' && (
        <>
          {/* Dedicated Page Atmosphere */}
          <div
            className="absolute top-20 -left-24 w-[540px] sm:w-[700px] h-[540px] sm:h-[700px] rounded-full animate-blob-1"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(138, 10, 157, 0.22) 0%, rgba(76, 5, 96, 0.16) 45%, transparent 72%)',
              filter: 'blur(140px)',
            }}
          />
          <div
            className="absolute top-1/2 -right-24 w-[500px] sm:w-[650px] h-[500px] sm:h-[650px] rounded-full animate-blob-2"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(76, 5, 96, 0.24) 0%, rgba(138, 10, 157, 0.14) 48%, transparent 70%)',
              filter: 'blur(140px)',
            }}
          />
          <div
            className="absolute bottom-24 left-1/3 w-[450px] h-[450px] rounded-full animate-blob-glow opacity-80"
            style={{
              background:
                'radial-gradient(circle, rgba(138, 10, 157, 0.16) 0%, rgba(76, 5, 96, 0.08) 50%, transparent 70%)',
              filter: 'blur(115px)',
            }}
          />
        </>
      )}
    </div>
  );
};
