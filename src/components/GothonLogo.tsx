import React from 'react';
import gothonLogoUrl from '../assets/Gothon.png';

interface GothonLogoProps {
  className?: string;
  id?: string;
}

export const GothonLogo: React.FC<GothonLogoProps> = ({
  className = 'w-48 sm:w-64 md:w-80 h-auto',
  id = 'gothon-brand-logo',
}) => {
  return (
    <img
      id={id}
      src={gothonLogoUrl}
      alt="Gothon Logo"
      className={`object-contain select-none pointer-events-none will-change-transform ${className}`}
      referrerPolicy="no-referrer"
      loading="eager"
      onError={(e) => {
        // Fallback to static public assets path if bundled import encounters issues
        const target = e.currentTarget;
        if (target.src !== '/assets/Gothon.png') {
          target.src = '/assets/Gothon.png';
        }
      }}
    />
  );
};


