import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  innerStrength?: number;
  magneticRadius?: number;
  className?: string;
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  strength = 0.35,
  innerStrength = 0.18,
  className = '',
  children,
  onClick,
  type = 'button',
  disabled = false,
  ...rest
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    const content = contentRef.current;
    if (!button || disabled) return;

    // Respect reduced motion preference and coarse pointers (touchscreens)
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || prefersReducedMotion) return;

    const xTo = gsap.quickTo(button, 'x', { duration: 0.3, ease: 'power3.out' });
    const yTo = gsap.quickTo(button, 'y', { duration: 0.3, ease: 'power3.out' });

    let contentXTo: gsap.QuickToFunc | null = null;
    let contentYTo: gsap.QuickToFunc | null = null;

    if (content) {
      contentXTo = gsap.quickTo(content, 'x', { duration: 0.35, ease: 'power3.out' });
      contentYTo = gsap.quickTo(content, 'y', { duration: 0.35, ease: 'power3.out' });
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;

      xTo(deltaX);
      yTo(deltaY);

      if (contentXTo && contentYTo) {
        contentXTo((e.clientX - centerX) * innerStrength);
        contentYTo((e.clientY - centerY) * innerStrength);
      }
    };

    const handlePointerLeave = () => {
      // Elastic spring back to center
      gsap.to(button, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: 'elastic.out(1.15, 0.45)',
        overwrite: 'auto',
      });

      if (content) {
        gsap.to(content, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: 'elastic.out(1.2, 0.4)',
          overwrite: 'auto',
        });
      }
    };

    button.addEventListener('pointermove', handlePointerMove);
    button.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      button.removeEventListener('pointermove', handlePointerMove);
      button.removeEventListener('pointerleave', handlePointerLeave);
      gsap.killTweensOf(button);
      if (content) gsap.killTweensOf(content);
    };
  }, [strength, innerStrength, disabled]);

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center will-change-transform ${className}`}
      {...rest}
    >
      <span
        ref={contentRef}
        className="pointer-events-none inline-flex items-center justify-center gap-2 will-change-transform w-full h-full"
      >
        {children}
      </span>
    </button>
  );
};
