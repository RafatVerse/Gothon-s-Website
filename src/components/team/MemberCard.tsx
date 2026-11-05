import React from 'react';
import { TeamMember } from '../../types/team';

interface MemberCardProps {
  member: TeamMember;
  onClick: (member: TeamMember) => void;
}

export const MemberCard: React.FC<MemberCardProps> = ({ member, onClick }) => {
  return (
    <div
      onClick={() => onClick(member)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(member);
        }
      }}
      aria-label={`View profile of ${member.name}, ${member.role}`}
      className="group relative w-full aspect-[3/4] rounded-2xl bg-[#0d0e14] border border-white/[0.08] hover:border-white/[0.2] overflow-hidden cursor-pointer select-none transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.01] hover:shadow-2xl hover:shadow-[#8A0A9D]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A0A9D]"
    >
      {/* Full-Bleed Member Image */}
      <img
        src={member.photo_url}
        alt={member.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
      />

      {/* Subtle bottom gradient for impeccable typography contrast */}
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-t from-[#07080b]/95 via-[#07080b]/60 to-transparent pointer-events-none" />

      {/* Bottom-left: Name & Role directly underneath */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 z-10 text-left pointer-events-none">
        <h3 className="text-sm sm:text-base md:text-lg font-bold text-white tracking-tight leading-snug drop-shadow-md truncate">
          {member.name}
        </h3>
        <p className="text-xs sm:text-sm font-medium text-[#8A0A9D] mt-0.5 leading-snug drop-shadow truncate">
          {member.role}
        </p>
      </div>
    </div>
  );
};
