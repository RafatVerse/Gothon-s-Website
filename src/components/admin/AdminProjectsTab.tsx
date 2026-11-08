import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Upload,
  AlertCircle,
  Sparkles,
  RefreshCw,
  FolderGit2,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  ChevronRight,
  Database,
  ArrowUpRight,
  Image as ImageIcon,
} from 'lucide-react';
import { Project, ProjectInput } from '../../types/project';
import {
  fetchAdminProjects,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImage,
  checkProjectsTableStatus,
  PROJECTS_MIGRATION_SQL,
  MAX_HOMEPAGE_FEATURED,
} from '../../lib/projects';

interface AdminProjectsTabProps {
  onShowToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({ onShowToast }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'published' | 'unpublished'>('all');
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; tableExists: boolean; checking: boolean }>({
    connected: false,
    tableExists: false,
    checking: true,
  });

  // Modal / Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [content, setContent] = useState('');
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState<number>(1);

  // Image Uploading States
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Delete Confirmation
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // SQL Box Collapsible
  const [showSql, setShowSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const thumbFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  // Load projects and database status
  const loadData = async () => {
    setLoading(true);
    try {
      const [data, status] = await Promise.all([
        fetchAdminProjects(),
        checkProjectsTableStatus(),
      ]);
      setProjects(data);
      setDbStatus({ ...status, checking: false });
    } catch (err: any) {
      console.error('Failed to load projects:', err);
      onShowToast('error', 'Failed to retrieve project records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute active featured count on home
  const featuredCount = projects.filter((p) => p.is_published && p.is_featured).length;

  // Auto-generate slug from title while user types (only if adding a new project or slug was untouched)
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingProject) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(autoSlug);
    }
  };

  const handleOpenAdd = () => {
    setEditingProject(null);
    setTitle('');
    setSlug('');
    setCategory('Brand Identity');
    setShortDescription('');
    setContent('');
    setMainImageUrl('');
    setThumbnailUrl('');
    setGalleryImages([]);
    setIsPublished(true);
    setIsFeatured(false);
    // Suggest next display order
    const maxOrder = projects.reduce((max, p) => Math.max(max, p.display_order || 0), 0);
    setDisplayOrder(maxOrder + 1);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setTitle(project.title);
    setSlug(project.slug);
    setCategory(project.category);
    setShortDescription(project.short_description);
    setContent(project.content || '');
    setMainImageUrl(project.main_image_url);
    setThumbnailUrl(project.thumbnail_url || '');
    setGalleryImages(project.gallery_images || []);
    setIsPublished(project.is_published);
    setIsFeatured(project.is_featured);
    setDisplayOrder(project.display_order || 1);
    setIsFormOpen(true);
  };

  // Toggle Featured status directly from table with strict limit check
  const handleToggleFeatured = async (project: Project) => {
    if (!project.is_published && !project.is_featured) {
      onShowToast('info', 'Project must be published before it can be featured on the homepage.');
      return;
    }

    const willBeFeatured = !project.is_featured;

    // Check limit
    if (willBeFeatured) {
      const currentFeaturedOther = projects.filter(
        (p) => p.id !== project.id && p.is_published && p.is_featured
      ).length;

      if (currentFeaturedOther >= MAX_HOMEPAGE_FEATURED) {
        onShowToast(
          'error',
          `Maximum ${MAX_HOMEPAGE_FEATURED} published projects may be featured on the homepage. Please unfeature another project first.`
        );
        return;
      }
    }

    try {
      await updateProject(project.id, { is_featured: willBeFeatured });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, is_featured: willBeFeatured } : p))
      );
      onShowToast(
        'success',
        willBeFeatured
          ? `"${project.title}" is now featured on the homepage (${featuredCount + 1}/${MAX_HOMEPAGE_FEATURED}).`
          : `"${project.title}" removed from homepage featured.`
      );
    } catch (err: any) {
      onShowToast('error', err.message || 'Failed to update featured status.');
    }
  };

  // Toggle Published status directly from table
  const handleTogglePublished = async (project: Project) => {
    const willBePublished = !project.is_published;
    try {
      // If unpublishing, it will automatically not appear on homepage
      await updateProject(project.id, { is_published: willBePublished });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, is_published: willBePublished } : p))
      );
      onShowToast(
        'success',
        willBePublished
          ? `"${project.title}" published.`
          : `"${project.title}" unpublished (will not be visible publicly).`
      );
    } catch (err: any) {
      onShowToast('error', err.message || 'Failed to update publication status.');
    }
  };

  // Handle Form Submission
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      onShowToast('error', 'Project title is required.');
      return;
    }
    if (!slug.trim()) {
      onShowToast('error', 'URL slug is required.');
      return;
    }
    if (!category.trim()) {
      onShowToast('error', 'Category is required.');
      return;
    }
    if (!shortDescription.trim()) {
      onShowToast('error', 'Short description is required.');
      return;
    }
    if (!mainImageUrl.trim()) {
      onShowToast('error', 'Main project image is required.');
      return;
    }

    // Check featured limit if published and featured
    if (isPublished && isFeatured) {
      const otherFeaturedCount = projects.filter(
        (p) => p.id !== editingProject?.id && p.is_published && p.is_featured
      ).length;

      if (otherFeaturedCount >= MAX_HOMEPAGE_FEATURED) {
        onShowToast(
          'error',
          `Maximum ${MAX_HOMEPAGE_FEATURED} published projects may be featured on the homepage. Please unfeature another project first.`
        );
        return;
      }
    }

    setSaving(true);
    try {
      const input: ProjectInput = {
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        category: category.trim(),
        short_description: shortDescription.trim(),
        content: content.trim() || null,
        main_image_url: mainImageUrl.trim(),
        thumbnail_url: thumbnailUrl.trim() || mainImageUrl.trim(),
        gallery_images: galleryImages,
        is_published: isPublished,
        is_featured: isPublished ? isFeatured : false, // Unpublished cannot be featured
        display_order: Number(displayOrder) || 1,
      };

      if (editingProject) {
        const updated = await updateProject(editingProject.id, input);
        setProjects((prev) => prev.map((p) => (p.id === editingProject.id ? updated : p)));
        onShowToast('success', `Project "${updated.title}" updated successfully.`);
      } else {
        const created = await createProject(input);
        setProjects((prev) => [...prev, created]);
        onShowToast('success', `Project "${created.title}" created successfully.`);
      }

      setIsFormOpen(false);
    } catch (err: any) {
      console.error('Error saving project:', err);
      onShowToast('error', err.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!deletingProject) return;

    setIsDeleting(true);
    try {
      await deleteProject(deletingProject.id);
      setProjects((prev) => prev.filter((p) => p.id !== deletingProject.id));
      onShowToast('success', `Project "${deletingProject.title}" has been deleted.`);
      setDeletingProject(null);
    } catch (err: any) {
      console.error('Delete error:', err);
      onShowToast('error', err.message || 'Failed to delete project.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Image Upload Handlers
  const handleUploadMainImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingMain(true);
    try {
      const url = await uploadProjectImage(file);
      setMainImageUrl(url);
      if (!thumbnailUrl) {
        setThumbnailUrl(url); // auto set fallback thumbnail
      }
      onShowToast('success', 'Main image uploaded successfully.');
    } catch (err: any) {
      onShowToast('error', err.message || 'Image upload failed.');
    } finally {
      setUploadingMain(false);
      if (mainFileInputRef.current) mainFileInputRef.current.value = '';
    }
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumb(true);
    try {
      const url = await uploadProjectImage(file);
      setThumbnailUrl(url);
      onShowToast('success', 'Thumbnail image uploaded successfully.');
    } catch (err: any) {
      onShowToast('error', err.message || 'Thumbnail upload failed.');
    } finally {
      setUploadingThumb(false);
      if (thumbFileInputRef.current) thumbFileInputRef.current.value = '';
    }
  };

  const handleUploadGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingGallery(true);
    try {
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadProjectImage(files[i]);
        urls.push(url);
      }
      setGalleryImages((prev) => [...prev, ...urls]);
      onShowToast('success', `${urls.length} supporting image(s) added to gallery.`);
    } catch (err: any) {
      onShowToast('error', err.message || 'Gallery image upload failed.');
    } finally {
      setUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = '';
    }
  };

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Filtered List
  const filteredProjects = projects.filter((p) => {
    if (filter === 'published') return p.is_published;
    if (filter === 'unpublished') return !p.is_published;
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner / Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Stat 1: Total Works */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
            <span className="font-medium">Total Archive</span>
            <FolderGit2 className="w-4 h-4 text-[#8A0A9D]" />
          </div>
          <div className="text-2xl font-bold text-white">
            {projects.length}
          </div>
          <span className="text-[11px] text-[#9b9cae] mt-1 block">
            {projects.filter((p) => p.is_published).length} published • {projects.filter((p) => !p.is_published).length} drafts
          </span>
        </div>

        {/* Stat 2: Featured on Home */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
            <span className="font-medium">Featured on Home</span>
            <Sparkles className="w-4 h-4 text-[#8A0A9D]" />
          </div>
          <div className="text-2xl font-bold text-white flex items-baseline gap-1.5">
            <span>{featuredCount}</span>
            <span className="text-sm font-normal text-white/40">/ {MAX_HOMEPAGE_FEATURED} max</span>
          </div>
          <span className="text-[11px] text-[#9b9cae] mt-1 block">
            {MAX_HOMEPAGE_FEATURED - featuredCount} slot(s) remaining for homepage
          </span>
        </div>

        {/* Stat 3: Database & Cloud Sync Status */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
            <span className="font-medium">Database Persistence</span>
            <Database className="w-4 h-4 text-[#8A0A9D]" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                dbStatus.tableExists ? 'bg-emerald-400' : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="text-sm font-semibold text-white">
              {dbStatus.tableExists ? 'Supabase Table Active' : 'Supabase Cloud Sync'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSql(!showSql)}
            className="text-[11px] text-[#8A0A9D] hover:underline mt-1 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{showSql ? 'Hide SQL Script' : 'View SQL Migration'}</span>
            <ChevronRight className={`w-3 h-3 transition-transform ${showSql ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>

      {/* SQL Migration Script Box (Collapsible) */}
      {showSql && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#08090d] border border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Database className="w-3.5 h-3.5 text-[#8A0A9D]" />
              <span>Supabase SQL Migration for `public.projects`</span>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(PROJECTS_MIGRATION_SQL);
                setCopiedSql(true);
                setTimeout(() => setCopiedSql(false), 2000);
                onShowToast('success', 'SQL script copied to clipboard! Paste it into Supabase SQL Editor.');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#8A0A9D]/15 hover:bg-[#8A0A9D]/25 border border-[#8A0A9D]/30 text-xs font-semibold text-[#c4b5fd] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
            </button>
          </div>
          <p className="text-xs text-[#9b9cae]">
            Paste and run this query inside your Supabase Project &rarr; SQL Editor to ensure the dedicated table and indexes are initialized.
          </p>
          <pre className="p-4 rounded-xl bg-[#040406] border border-white/[0.04] text-[11px] font-mono text-[#c4b5fd] overflow-x-auto max-h-52 selection:bg-[#8A0A9D]/30">
            {PROJECTS_MIGRATION_SQL}
          </pre>
        </div>
      )}

      {/* Action Bar: Filters + Add Project */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        {/* Status Filters */}
        <div className="flex items-center gap-2 bg-[#0d0e14] p-1 rounded-xl border border-white/[0.06] self-start">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-[#8A0A9D] text-white shadow-sm' : 'text-[#9b9cae] hover:text-white'
            }`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('published')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              filter === 'published' ? 'bg-[#8A0A9D] text-white shadow-sm' : 'text-[#9b9cae] hover:text-white'
            }`}
          >
            Published ({projects.filter((p) => p.is_published).length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unpublished')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              filter === 'unpublished' ? 'bg-[#8A0A9D] text-white shadow-sm' : 'text-[#9b9cae] hover:text-white'
            }`}
          >
            Drafts ({projects.filter((p) => !p.is_published).length})
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#9b9cae] hover:text-white transition-all cursor-pointer"
            title="Reload projects from database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#8A0A9D]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-lg shadow-[#8A0A9D]/25"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Project List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#8A0A9D] border-t-transparent animate-spin mb-4" />
          <p className="text-sm font-medium text-[#9b9cae]">Loading projects from Supabase...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#0c0d12] border border-white/[0.06] p-8">
          <FolderGit2 className="w-10 h-10 text-[#71717a] mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-white mb-1">
            {filter === 'all'
              ? 'No Projects in Portfolio'
              : filter === 'published'
              ? 'No Published Projects'
              : 'No Draft Projects'}
          </h3>
          <p className="text-xs text-[#9b9cae] max-w-sm mx-auto mb-5 leading-relaxed">
            {filter === 'all'
              ? 'Create your first project case study to showcase on the homepage and /works portfolio page.'
              : 'Change the filter or publish a project to see it listed here.'}
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Project</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project) => {
            const displayImage = project.thumbnail_url || project.main_image_url;

            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.06] hover:border-white/[0.12] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#14151c] border border-white/[0.08] flex-shrink-0">
                    <img
                      src={displayImage}
                      alt={project.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#8A0A9D]/15 text-[#c4b5fd] border border-[#8A0A9D]/20">
                        {project.category}
                      </span>
                      <span className="text-xs text-[#71717a] font-mono">
                        order: #{project.display_order}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white truncate group-hover:text-[#c4b5fd] transition-colors">
                      {project.title}
                    </h4>

                    <p className="text-xs text-[#9b9cae] truncate max-w-lg mt-0.5">
                      {project.short_description}
                    </p>

                    <span className="text-[11px] text-[#71717a] font-mono truncate block mt-1">
                      /works#project-{project.slug}
                    </span>
                  </div>
                </div>

                {/* Right: Status Pills & Action Buttons */}
                <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-white/[0.04] flex-shrink-0 flex-wrap">
                  {/* Published Toggle Button */}
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(project)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                      project.is_published
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20'
                        : 'bg-white/[0.04] text-[#9b9cae] border-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                    title="Click to toggle publication status"
                  >
                    {project.is_published ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Published</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Unpublished</span>
                      </>
                    )}
                  </button>

                  {/* Featured on Home Toggle Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(project)}
                    disabled={!project.is_published && !project.is_featured}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                      project.is_featured && project.is_published
                        ? 'bg-[#8A0A9D]/20 text-[#c4b5fd] border-[#8A0A9D]/40 hover:bg-[#8A0A9D]/30'
                        : 'bg-white/[0.03] text-[#71717a] border-white/[0.06] hover:bg-white/[0.06]'
                    } ${!project.is_published ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={
                      !project.is_published
                        ? 'Publish project first to enable featured status'
                        : project.is_featured
                        ? 'Featured on homepage (max 4)'
                        : 'Click to feature on homepage'
                    }
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${project.is_featured ? 'text-[#8A0A9D]' : 'text-zinc-500'}`} />
                    <span>{project.is_featured && project.is_published ? 'On Home' : 'Not on Home'}</span>
                  </button>

                  {/* Edit Action */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(project)}
                    className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#c4c6d0] hover:text-white transition-colors cursor-pointer"
                    title="Edit project"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  {/* Delete Action */}
                  <button
                    type="button"
                    onClick={() => setDeletingProject(project)}
                    className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          ADD / EDIT PROJECT FORM MODAL
          ========================================================================= */}
      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
        >
          <div className="w-full max-w-3xl bg-[#0c0d12] border border-white/[0.12] rounded-3xl p-6 sm:p-8 shadow-2xl my-8 relative max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-[#8A0A9D]" />
                  <span>{editingProject ? 'Edit Project' : 'Add New Project'}</span>
                </h3>
                <p className="text-xs text-[#9b9cae] mt-1">
                  Configure editorial presentation, images, and homepage spotlight.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-6">
              {/* Row 1: Title and Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Vanguard Quantum Interface"
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                    URL Slug * (Unique)
                  </label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^\w-]/g, ''))}
                    placeholder="e.g. vanguard-quantum-interface"
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Row 2: Category and Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Brand Identity, Digital Product, WebGL"
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                    Display Order (Integer)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Row 3: Short Description */}
              <div>
                <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                  Short Description * (Appears on Project Cards)
                </label>
                <textarea
                  rows={2}
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Brief 1-2 sentence description summarizing the core project outcome..."
                  className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl p-3 text-xs sm:text-sm text-white placeholder-white/30 outline-none resize-none transition-colors leading-relaxed"
                />
              </div>

              {/* Row 4: Main Image Upload & Preview (Required) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#14151c] border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#8A0A9D]" />
                    <span>Main Project Preview Image *</span>
                  </label>
                  <span className="text-[11px] text-[#71717a]">
                    Used as hero visual in full-screen presentation
                  </span>
                </div>

                {mainImageUrl && (
                  <div className="relative w-full aspect-[16/9] max-h-48 rounded-xl overflow-hidden bg-black/40 border border-white/[0.08] group">
                    <img
                      src={mainImageUrl}
                      alt="Main preview"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => mainFileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium cursor-pointer"
                      >
                        Replace Image
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={mainFileInputRef}
                    onChange={handleUploadMainImage}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingMain}
                    onClick={() => mainFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/[0.1] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {uploadingMain ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#8A0A9D]" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5 text-[#8A0A9D]" />
                        <span>{mainImageUrl ? 'Replace File' : 'Upload Image File'}</span>
                      </>
                    )}
                  </button>

                  <input
                    type="url"
                    value={mainImageUrl}
                    onChange={(e) => setMainImageUrl(e.target.value)}
                    placeholder="Or enter direct image URL (https://...)"
                    className="flex-1 bg-[#101118] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Row 5: Thumbnail Image (Optional, defaults to main image) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#14151c] border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#8A0A9D]" />
                    <span>Card Thumbnail (Optional)</span>
                  </label>
                  <span className="text-[11px] text-[#71717a]">
                    Defaults to Main Image if left blank
                  </span>
                </div>

                {thumbnailUrl && (
                  <div className="relative w-28 h-20 rounded-xl overflow-hidden bg-black/40 border border-white/[0.08]">
                    <img
                      src={thumbnailUrl}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={thumbFileInputRef}
                    onChange={handleUploadThumbnail}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingThumb}
                    onClick={() => thumbFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/[0.1] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {uploadingThumb ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#8A0A9D]" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5 text-[#8A0A9D]" />
                        <span>Upload Custom Thumbnail</span>
                      </>
                    )}
                  </button>

                  <input
                    type="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="Or enter thumbnail image URL (https://...)"
                    className="flex-1 bg-[#101118] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Row 6: Project Editorial Content (Optional) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#c4c6d0]">
                    Project Overview / Editorial Content (Optional)
                  </label>
                  <span className="text-[11px] text-[#71717a]">
                    Supports headings (### Title) and paragraphs
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="### The Challenge&#10;Describe the core problem or vision...&#10;&#10;### The Execution&#10;Describe engineering and design details..."
                  className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl p-3 text-xs sm:text-sm text-white placeholder-white/30 outline-none resize-y transition-colors font-mono leading-relaxed"
                />
              </div>

              {/* Row 7: Supporting Gallery Images (Optional) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#14151c] border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#8A0A9D]" />
                    <span>Supporting Gallery Frames (Optional)</span>
                  </label>
                  <span className="text-[11px] text-[#71717a]">
                    {galleryImages.length} frame(s) attached
                  </span>
                </div>

                {galleryImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {galleryImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-video rounded-xl overflow-hidden bg-black/40 border border-white/[0.08] group"
                      >
                        <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(idx)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={galleryFileInputRef}
                    onChange={handleUploadGalleryImage}
                    accept="image/*"
                    multiple
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingGallery}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/[0.1] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {uploadingGallery ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#8A0A9D]" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 text-[#8A0A9D]" />
                        <span>Add Gallery Image(s)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Row 8: Publishing & Featured Controls */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#08090d] border border-white/[0.08] space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Publishing & Visibility
                </h4>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Publish Switch */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => {
                        setIsPublished(e.target.checked);
                        if (!e.target.checked) {
                          setIsFeatured(false); // unpublishing automatically disables home feature
                        }
                      }}
                      className="w-4 h-4 rounded text-[#8A0A9D] focus:ring-[#8A0A9D] border-white/20 bg-[#13141c]"
                    />
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-white block">
                        Published to Website
                      </span>
                      <span className="text-[11px] text-[#71717a] block">
                        When disabled, project is saved as draft and never visible publicly.
                      </span>
                    </div>
                  </label>

                  {/* Featured on Home Switch */}
                  <label className={`flex items-center gap-3 cursor-pointer ${!isPublished ? 'opacity-40 cursor-not-allowed' : ''}`}>
                    <input
                      type="checkbox"
                      disabled={!isPublished}
                      checked={isFeatured && isPublished}
                      onChange={(e) => {
                        const targetVal = e.target.checked;
                        if (targetVal) {
                          // Validate 4-project limit
                          const otherFeaturedCount = projects.filter(
                            (p) => p.id !== editingProject?.id && p.is_published && p.is_featured
                          ).length;

                          if (otherFeaturedCount >= MAX_HOMEPAGE_FEATURED) {
                            onShowToast(
                              'error',
                              `Maximum ${MAX_HOMEPAGE_FEATURED} published projects may be featured on the homepage. Please unfeature another project first.`
                            );
                            return;
                          }
                        }
                        setIsFeatured(targetVal);
                      }}
                      className="w-4 h-4 rounded text-[#8A0A9D] focus:ring-[#8A0A9D] border-white/20 bg-[#13141c]"
                    />
                    <div>
                      <span className="text-xs sm:text-sm font-semibold text-white block flex items-center gap-1.5">
                        <span>Show on Homepage</span>
                        <span className="text-[11px] text-[#8A0A9D] font-mono">
                          ({featuredCount}/{MAX_HOMEPAGE_FEATURED} slots)
                        </span>
                      </span>
                      <span className="text-[11px] text-[#71717a] block">
                        Spotlight on Homepage Works section (maximum 4).
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-lg shadow-[#8A0A9D]/25 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingProject ? 'Update Project' : 'Create Project'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          DELETE CONFIRMATION MODAL
          ========================================================================= */}
      {deletingProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="w-full max-w-md bg-[#0c0d12] border border-white/[0.12] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h4 className="text-lg font-bold text-white">Delete Project?</h4>
              <p className="text-xs text-[#9b9cae] mt-2 leading-relaxed">
                Are you sure you want to delete <span className="text-white font-semibold">&quot;{deletingProject.title}&quot;</span>? This will permanently remove the record and cleanup attached project assets.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProject(null)}
                className="px-5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-lg shadow-rose-600/30 inline-flex items-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
