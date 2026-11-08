import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, FolderGit2, AlertCircle, RefreshCw, ArrowUpRight } from 'lucide-react';
import { Project } from '../types/project';
import { fetchPublicProjects } from '../lib/projects';
import { cacheSingleImageUrl } from '../lib/cacheManager';
import { ProjectPreviewModal } from '../components/works/ProjectPreviewModal';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { GlowingBlobs } from '../components/GlowingBlobs';

interface WorksPageProps {
  onNavigateHome: () => void;
  onNavigateContact: () => void;
  onNavigateAbout: () => void;
  onNavigateEngagement: () => void;
}

export const WorksPage: React.FC<WorksPageProps> = ({
  onNavigateHome,
  onNavigateContact,
  onNavigateAbout,
  onNavigateEngagement,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublicProjects();
      // Only published projects
      const published = data.filter((p) => p.is_published);
      setProjects(published);

      // Pre-cache all project assets for instant editorial previews
      published.forEach((p) => {
        if (p.thumbnail_url) cacheSingleImageUrl(p.thumbnail_url);
        if (p.main_image_url) cacheSingleImageUrl(p.main_image_url);
        if (Array.isArray(p.gallery_images)) {
          p.gallery_images.forEach((img) => img && cacheSingleImageUrl(img));
        }
      });
    } catch (err: any) {
      console.error('Error fetching public projects:', err);
      setError('Unable to load portfolio projects at this time. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] flex flex-col font-body selection:bg-[#8A0A9D]/30 selection:text-white">
      {/* Universal Navigation */}
      <Navigation
        onNavigateHome={onNavigateHome}
        onNavigateContact={onNavigateContact}
        onNavigateAbout={onNavigateAbout}
        onNavigateEngagement={onNavigateEngagement}
        onContactClick={onNavigateContact}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative w-full pt-32 sm:pt-40 pb-24 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden">
        {/* Ambient Illumination */}
        <GlowingBlobs variant="page" />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header Banner */}
          <div className="max-w-3xl mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] tracking-wider mb-3 px-3 py-1 rounded-full bg-[#8A0A9D]/10 border border-[#8A0A9D]/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Studio Portfolio</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
              Selected Works
            </h1>
            <p className="text-base sm:text-lg text-[#9b9cae] mt-4 leading-relaxed">
              Explore a selection of our creative work and projects.
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="py-24 flex flex-col items-center justify-center text-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#8A0A9D] border-t-transparent animate-spin mb-4" />
              <p className="text-sm font-medium text-[#9b9cae]">
                Loading studio portfolio...
              </p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="max-w-md mx-auto p-6 rounded-2xl bg-[#14151c] border border-rose-500/20 text-center my-12">
              <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
              <p className="text-sm text-rose-200 mb-4">{error}</p>
              <button
                type="button"
                onClick={loadProjects}
                className="px-5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white border border-white/[0.1] inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && projects.length === 0 && (
            <div className="py-24 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto mb-4 text-[#8A0A9D]">
                <FolderGit2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Published Projects</h3>
              <p className="text-sm text-[#9b9cae] leading-relaxed mb-6">
                Our archive of creative case studies is currently undergoing seasonal curation. Check back shortly.
              </p>
              <button
                type="button"
                onClick={onNavigateContact}
                className="px-6 py-2.5 rounded-full bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
              >
                <span>Initiate Project Inquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Projects Responsive Grid: 3 columns Desktop, 2 Tablet, 1 Mobile */}
          {!loading && !error && projects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {projects.map((project) => {
                const displayImage = project.thumbnail_url || project.main_image_url;

                return (
                  <article
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className="group relative rounded-2xl sm:rounded-3xl bg-[#0d0e14] border border-white/[0.08] hover:border-[#8A0A9D]/50 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0_16px_40px_-12px_rgba(138,10,157,0.25)] flex flex-col"
                  >
                    {/* Thumbnail */}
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

                      {/* Category Pill */}
                      <div className="absolute top-4 left-4 z-10">
                        <span className="px-3 py-1 rounded-full bg-[#08080a]/80 backdrop-blur-md text-[11px] font-semibold text-[#c4b5fd] border border-white/[0.12] shadow-sm">
                          {project.category}
                        </span>
                      </div>

                      {/* Corner Icon */}
                      <div className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#08080a]/70 backdrop-blur-md border border-white/[0.12] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white">
                        <ArrowUpRight className="w-4 h-4 text-[#8A0A9D]" />
                      </div>
                    </div>

                    {/* Information */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="text-xl font-bold tracking-tight text-white group-hover:text-[#c4b5fd] transition-colors line-clamp-1 mb-2">
                          {project.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#9b9cae] line-clamp-2 leading-relaxed">
                          {project.short_description}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#8A0A9D]">
                        <span className="group-hover:translate-x-0.5 transition-transform">
                          View Project Presentation
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Reusable Full-Screen Project Preview Modal */}
      <ProjectPreviewModal
        project={selectedProject}
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
      />

      {/* Universal Footer */}
      <Footer
        onNavigateHome={onNavigateHome}
        onNavigateContact={onNavigateContact}
        onNavigateAbout={onNavigateAbout}
        onNavigateEngagement={onNavigateEngagement}
      />
    </div>
  );
};
