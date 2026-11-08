import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, ArrowUpRight } from 'lucide-react';
import { Project } from '../types/project';
import { fetchFeaturedProjects } from '../lib/projects';
import { cacheSingleImageUrl } from '../lib/cacheManager';
import { ProjectPreviewModal } from '../components/works/ProjectPreviewModal';
import { GlowingBlobs } from '../components/GlowingBlobs';

interface WorksSectionProps {
  onExploreAll?: () => void;
}

export const WorksSection: React.FC<WorksSectionProps> = ({ onExploreAll }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadFeatured() {
      try {
        const data = await fetchFeaturedProjects();
        if (isMounted) {
          // Strictly filter for both is_published and is_featured, max 4
          const eligible = data
            .filter((p) => p.is_published && p.is_featured)
            .slice(0, 4);
          setProjects(eligible);

          // Background pre-cache images for zero-latency preview
          eligible.forEach((p) => {
            if (p.thumbnail_url) cacheSingleImageUrl(p.thumbnail_url);
            if (p.main_image_url) cacheSingleImageUrl(p.main_image_url);
          });
        }
      } catch (err) {
        console.warn('Could not load featured works for homepage:', err);
        if (isMounted) {
          setProjects([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadFeatured();

    return () => {
      isMounted = false;
    };
  }, []);

  // CRITICAL EMPTY-STATE VISIBILITY RULE:
  // If loading or if ZERO eligible projects exist, DO NOT render anything.
  // No wrapper, no padding, no margin, no empty placeholder, no headings.
  if (loading || projects.length === 0) {
    return null;
  }

  return (
    <section
      id="works"
      aria-label="Selected Works"
      className="relative w-full py-24 sm:py-32 px-4 sm:px-8 lg:px-12 xl:px-16 bg-[#08080a] text-[#f5f5f7] overflow-hidden border-t border-white/[0.06]"
    >
      {/* Ambient Depth Illumination */}
      <GlowingBlobs variant="services" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Portfolio</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              Selected Works
            </h2>
            <p className="text-sm sm:text-base text-[#9b9cae] max-w-xl">
              A selection of projects we&apos;ve created.
            </p>
          </div>

          {onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] active:scale-95 text-white border border-white/[0.1] text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer self-start md:self-auto group"
            >
              <span>View All Works</span>
              <ArrowRight className="w-4 h-4 text-[#8A0A9D] group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>

        {/* Featured Projects Grid (Max 4) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {projects.map((project) => {
            const displayImage = project.thumbnail_url || project.main_image_url;

            return (
              <article
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className="group relative rounded-2xl sm:rounded-3xl bg-[#0d0e14] border border-white/[0.08] hover:border-[#8A0A9D]/50 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0_16px_40px_-12px_rgba(138,10,157,0.25)] flex flex-col"
              >
                {/* Thumbnail Container */}
                <div className="relative w-full aspect-[16/10] bg-[#14151c] overflow-hidden">
                  <img
                    src={displayImage}
                    alt={project.title}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0d0e14] via-transparent to-transparent opacity-60"
                  />
                  {/* Category Pill Over Image */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 rounded-full bg-[#08080a]/80 backdrop-blur-md text-[11px] font-semibold text-[#c4b5fd] border border-white/[0.12] shadow-sm">
                      {project.category}
                    </span>
                  </div>

                  {/* Corner Visual Indicator */}
                  <div className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#08080a]/70 backdrop-blur-md border border-white/[0.12] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white">
                    <ArrowUpRight className="w-4 h-4 text-[#8A0A9D]" />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-[#c4b5fd] transition-colors line-clamp-1 mb-2">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#9b9cae] line-clamp-2 leading-relaxed">
                      {project.short_description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#8A0A9D]">
                    <span className="group-hover:translate-x-0.5 transition-transform">
                      View Project Story
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Project Preview Modal */}
      <ProjectPreviewModal
        project={selectedProject}
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
