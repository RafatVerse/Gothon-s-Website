import React, { useEffect, useRef } from 'react';

interface HeroAnimatedCanvasProps {
  className?: string;
  intensity?: number;
}

export const HeroAnimatedCanvas: React.FC<HeroAnimatedCanvasProps> = ({
  className = '',
  intensity = 1.0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let time = 0;
    let isVisible = true;

    // Pointer tracking with smooth easing
    const pointer = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
    };

    // Particles system for depth
    interface Particle {
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      alpha: number;
      baseAlpha: number;
      pulseSpeed: number;
      phase: number;
      color: string;
    }

    const particleColors = [
      'rgba(216, 120, 235, ', // light magenta
      'rgba(138, 10, 157, ',  // primary #8A0A9D
      'rgba(180, 40, 200, ',  // bright orchid
      'rgba(76, 5, 96, ',     // secondary #4C0560
    ];

    let particles: Particle[] = [];

    const initParticles = (count: number) => {
      particles = [];
      for (let i = 0; i < count; i++) {
        const baseAlpha = 0.15 + Math.random() * 0.45;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.8 + Math.random() * 1.8,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.15 - Math.random() * 0.35,
          alpha: baseAlpha,
          baseAlpha,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          phase: Math.random() * Math.PI * 2,
          color: particleColors[Math.floor(Math.random() * particleColors.length)],
        });
      }
    };

    // Wave parameters: 6 distinct layered harmonic ribbons with new palette
    const waves = [
      {
        baseY: 0.48,
        amplitude: 65,
        freq: 0.0018,
        speed: 0.008,
        colorStart: 'rgba(138, 10, 157, 0.45)', // #8A0A9D
        colorMid: 'rgba(175, 35, 195, 0.35)',
        colorEnd: 'rgba(76, 5, 96, 0.0)',
        thickness: 180,
        phase: 0,
      },
      {
        baseY: 0.52,
        amplitude: 80,
        freq: 0.0014,
        speed: -0.006,
        colorStart: 'rgba(110, 8, 125, 0.40)', // rich purple
        colorMid: 'rgba(76, 5, 96, 0.30)',     // #4C0560
        colorEnd: 'rgba(15, 23, 42, 0.0)',
        thickness: 220,
        phase: 1.8,
      },
      {
        baseY: 0.44,
        amplitude: 50,
        freq: 0.0022,
        speed: 0.011,
        colorStart: 'rgba(216, 80, 235, 0.55)', // bright magenta crest
        colorMid: 'rgba(138, 10, 157, 0.32)',
        colorEnd: 'rgba(0, 0, 0, 0.0)',
        thickness: 140,
        phase: 3.2,
      },
      {
        baseY: 0.58,
        amplitude: 95,
        freq: 0.0011,
        speed: 0.005,
        colorStart: 'rgba(76, 5, 96, 0.45)', // #4C0560 deep royal base
        colorMid: 'rgba(138, 10, 157, 0.25)',
        colorEnd: 'rgba(0, 0, 0, 0.0)',
        thickness: 260,
        phase: 4.5,
      },
      {
        baseY: 0.40,
        amplitude: 45,
        freq: 0.0026,
        speed: -0.009,
        colorStart: 'rgba(235, 150, 250, 0.35)', // ethereal orchid sheen
        colorMid: 'rgba(138, 10, 157, 0.20)',
        colorEnd: 'rgba(0, 0, 0, 0.0)',
        thickness: 110,
        phase: 2.1,
      },
    ];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      initParticles(Math.min(65, Math.floor(width / 22)));
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((e) => e.isIntersecting);
      if (isVisible && !animationFrameId) {
        lastTime = performance.now();
        render(lastTime);
      }
    });
    intersectionObserver.observe(container);

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const handleScroll = () => {
      const shouldDraw = window.scrollY < window.innerHeight * 2.6;
      if (shouldDraw !== isVisible) {
        isVisible = shouldDraw;
        if (isVisible && !animationFrameId) {
          lastTime = performance.now();
          animationFrameId = requestAnimationFrame(render);
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    resize();

    let lastTime = performance.now();

    const render = (now: number) => {
      if (!isVisible) {
        animationFrameId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      time += dt * (prefersReducedMotion ? 0.05 : 1.0);

      // Smooth pointer interpolation
      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.08;
        pointer.y += (pointer.targetY - pointer.y) * 0.08;
      } else {
        pointer.x += (-1000 - pointer.x) * 0.05;
        pointer.y += (-1000 - pointer.y) * 0.05;
      }

      // 1. Draw Deep Midnight / Indigo Canvas Base
      ctx.globalCompositeOperation = 'source-over';
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#07050d');
      bgGrad.addColorStop(0.5, '#090714');
      bgGrad.addColorStop(1, '#05040a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Ambient Focal Orbs in the background with #8A0A9D & #4C0560
      const orbGrad1 = ctx.createRadialGradient(
        width * 0.72,
        height * 0.42,
        0,
        width * 0.72,
        height * 0.42,
        Math.max(width, height) * 0.55
      );
      orbGrad1.addColorStop(0, 'rgba(138, 10, 157, 0.25)'); // #8A0A9D
      orbGrad1.addColorStop(0.45, 'rgba(76, 5, 96, 0.16)'); // #4C0560
      orbGrad1.addColorStop(1, 'rgba(7, 5, 13, 0)');
      ctx.fillStyle = orbGrad1;
      ctx.fillRect(0, 0, width, height);

      const orbGrad2 = ctx.createRadialGradient(
        width * 0.25,
        height * 0.65,
        0,
        width * 0.25,
        height * 0.65,
        Math.max(width, height) * 0.4
      );
      orbGrad2.addColorStop(0, 'rgba(76, 5, 96, 0.22)');    // #4C0560
      orbGrad2.addColorStop(0.6, 'rgba(138, 10, 157, 0.10)'); // #8A0A9D
      orbGrad2.addColorStop(1, 'rgba(7, 5, 13, 0)');
      ctx.fillStyle = orbGrad2;
      ctx.fillRect(0, 0, width, height);

      // 3. Interactive Cursor Glow
      if (pointer.x > 0 && pointer.y > 0) {
        const cursorGlow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          320
        );
        cursorGlow.addColorStop(0, 'rgba(216, 80, 235, 0.26)');
        cursorGlow.addColorStop(0.35, 'rgba(138, 10, 157, 0.14)');
        cursorGlow.addColorStop(1, 'rgba(7, 5, 13, 0)');
        ctx.fillStyle = cursorGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Flowing Silk Ribbons / Waves with Additive Luminosity
      ctx.globalCompositeOperation = 'screen';

      waves.forEach((w) => {
        ctx.beginPath();
        const startY = height * w.baseY;

        ctx.moveTo(0, height);
        ctx.lineTo(0, startY);

        const step = 20;
        for (let x = 0; x <= width + step; x += step) {
          // Compound wave function: primary harmonic + secondary sub-harmonic
          const harmonic1 = Math.sin(x * w.freq + time * w.speed * 60 + w.phase);
          const harmonic2 = Math.cos(x * w.freq * 1.8 - time * w.speed * 40 + w.phase);
          let y = startY + (harmonic1 * 0.7 + harmonic2 * 0.3) * w.amplitude * intensity;

          // Interactive ripple repulsion when pointer is close
          if (pointer.x > -500) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 260) {
              const force = (1 - dist / 260) * 35;
              y += Math.sin(dist * 0.04 - time * 4) * force;
            }
          }

          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        // Vertical ribbon gradient
        const ribbonGrad = ctx.createLinearGradient(0, startY - w.thickness * 0.5, 0, startY + w.thickness);
        ribbonGrad.addColorStop(0, w.colorStart);
        ribbonGrad.addColorStop(0.4, w.colorMid);
        ribbonGrad.addColorStop(1, w.colorEnd);

        ctx.fillStyle = ribbonGrad;
        ctx.fill();

        // Bright top crest stroke for defined silk ribbon contour
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const harmonic1 = Math.sin(x * w.freq + time * w.speed * 60 + w.phase);
          const harmonic2 = Math.cos(x * w.freq * 1.8 - time * w.speed * 40 + w.phase);
          let y = startY + (harmonic1 * 0.7 + harmonic2 * 0.3) * w.amplitude * intensity;

          if (pointer.x > -500) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 260) {
              const force = (1 - dist / 260) * 35;
              y += Math.sin(dist * 0.04 - time * 4) * force;
            }
          }

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(235, 140, 250, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // 5. Floating Star-Dust Particles
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.pulseSpeed;

        // Wrap around viewport edges
        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        const dynamicAlpha = Math.max(0.05, p.baseAlpha + Math.sin(p.phase) * 0.25);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${dynamicAlpha})`;
        ctx.fill();

        // Subtle glow halo on larger particles
        if (p.radius > 1.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${dynamicAlpha * 0.22})`;
          ctx.fill();
        }
      });

      // 6. Seamless Vignette for Contrast & Text Readability
      ctx.globalCompositeOperation = 'source-over';

      // Left-side soft radial vignette to ensure text and logo contrast
      const textVignette = ctx.createRadialGradient(
        width * 0.28,
        height * 0.5,
        0,
        width * 0.28,
        height * 0.5,
        width * 0.65
      );
      textVignette.addColorStop(0, 'rgba(7, 5, 12, 0.65)');
      textVignette.addColorStop(0.65, 'rgba(7, 5, 12, 0.35)');
      textVignette.addColorStop(1, 'rgba(7, 5, 12, 0)');
      ctx.fillStyle = textVignette;
      ctx.fillRect(0, 0, width, height);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none pointer-events-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full pointer-events-auto"
        aria-hidden="true"
      />
    </div>
  );
};

export default HeroAnimatedCanvas;
