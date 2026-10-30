import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { TeamMember } from '../types/team';
import { fetchTeamMembers, fetchDepartments } from '../lib/supabase';
import { MemberCard } from '../components/team/MemberCard';
import { MemberProfileModal } from '../components/team/MemberProfileModal';

export const TeamSection: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTeamData() {
      try {
        const [membersData, deptData] = await Promise.all([
          fetchTeamMembers(),
          fetchDepartments(),
        ]);

        if (isMounted) {
          // Filter strictly active members for public display
          const activeMembers = membersData.filter((m) => m.is_active);
          setMembers(activeMembers);
          setDepartments(deptData);
        }
      } catch (err) {
        console.error('Failed to load team data:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTeamData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Group active members by department
  const departmentGroups: { name: string; members: TeamMember[] }[] = [];

  // 1. First populate registered departments that have members
  const processedDepartments = new Set<string>();

  departments.forEach((dept) => {
    const deptMembers = members.filter(
      (m) => m.department?.trim().toLowerCase() === dept.trim().toLowerCase()
    );
    if (deptMembers.length > 0) {
      deptMembers.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
      departmentGroups.push({ name: dept, members: deptMembers });
      processedDepartments.add(dept.trim().toLowerCase());
    }
  });

  // 2. Catch any member whose department wasn't in the preset list
  members.forEach((m) => {
    const deptKey = (m.department || 'Other').trim().toLowerCase();
    if (!processedDepartments.has(deptKey)) {
      const existingGroup = departmentGroups.find(
        (g) => g.name.toLowerCase() === deptKey
      );
      if (existingGroup) {
        existingGroup.members.push(m);
      } else {
        departmentGroups.push({
          name: m.department || 'Other',
          members: [m],
        });
        processedDepartments.add(deptKey);
      }
    }
  });

  const totalActiveMembers = members.length;

  return (
    <section
      id="team"
      className="relative w-full bg-[#08080a] text-[#f5f5f7] py-24 sm:py-32 md:py-36 px-6 sm:px-10 lg:px-16 border-t border-white/[0.04] overflow-hidden"
    >
      {/* Subtle atmospheric ambient glow composition */}
      <div
        aria-hidden="true"
        className="absolute -top-20 right-1/4 w-[540px] h-[540px] rounded-full bg-[#7c5cfc]/[0.045] blur-[150px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 -left-16 w-[460px] h-[460px] rounded-full bg-[#5b2bb5]/[0.035] blur-[140px] pointer-events-none"
      />
      <div className="max-w-7xl w-full mx-auto">
        {/* =========================================================================
            SECTION HEADER
            Heading: "The People Behind Gothon."
            Supporting: "Meet the people who turn ideas into strategy, creativity, and meaningful growth."
           ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-16 sm:mb-20"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white font-display">
            The People Behind Gothon.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#9496a4] leading-relaxed font-normal">
            Meet the people who turn ideas into strategy, creativity, and meaningful growth.
          </p>
        </motion.div>

        {/* =========================================================================
            CONTENT AREA: Loading, Empty State, or Grouped Department Flow
           ========================================================================= */}
        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#7c5cfc] animate-ping" />
          </div>
        ) : totalActiveMembers === 0 ? (
          /* Empty State: exactly as required - "No members added" */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="py-24 text-center"
          >
            <p className="text-base text-[#71717a] font-medium tracking-wide">
              No members added
            </p>
          </motion.div>
        ) : (
          /* Grouped Department Showcase */
          <div className="space-y-16 sm:space-y-20">
            {departmentGroups.map((group, groupIdx) => {
              const isLastGroup = groupIdx === departmentGroups.length - 1;

              return (
                <div key={group.name} className="space-y-6 sm:space-y-8">
                  {/* Department Title — NO divider directly underneath */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#9496a4] uppercase font-mono">
                      {group.name}
                    </h3>
                  </motion.div>

                  {/* Natural auto-fitting Member Grid:
                      - Mobile: Exactly 2 cards per row (grid-cols-2)
                      - Tablet & Desktop: naturally expands based on available width
                  */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-6">
                    {group.members.map((member, memberIdx) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{
                          duration: 0.6,
                          delay: Math.min(memberIdx * 0.06, 0.3),
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <MemberCard
                          member={member}
                          onClick={(m) => setSelectedMember(m)}
                        />
                      </motion.div>
                    ))}
                  </div>

                  {/* Divider placed ONLY once that department's entire member grid ends, before next department */}
                  {!isLastGroup && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8 }}
                      className="pt-10 sm:pt-14"
                    >
                      <div className="w-full h-px bg-white/[0.06]" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Member Profile Experience */}
      <MemberProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </section>
  );
};
