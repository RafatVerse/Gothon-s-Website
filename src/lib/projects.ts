import { supabase, STORAGE_BUCKET } from './supabase';
import { Project, ProjectInput } from '../types/project';

const LOCAL_STORAGE_PROJECTS_KEY = 'gothon_projects_cache_v1';
const SITE_SETTINGS_KEY = 'projects_data';
export const MAX_HOMEPAGE_FEATURED = 4;

export const PROJECTS_MIGRATION_SQL = `-- =========================================================================
-- GOTHON PROJECTS / WORKS TABLE SUPABASE MIGRATION
-- Run this script in your Supabase Project -> SQL Editor -> New Query -> Run
-- =========================================================================

-- 1. Create Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    short_description TEXT NOT NULL,
    content TEXT,
    thumbnail_url TEXT,
    main_image_url TEXT NOT NULL,
    gallery_images JSONB DEFAULT '[]'::jsonb,
    is_published BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Indexes for Performance & Constraints
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON public.projects (slug);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_projects_published_featured ON public.projects (is_published, is_featured);

-- 3. Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Public can view published projects
CREATE POLICY "Public can view published projects"
    ON public.projects
    FOR SELECT
    USING (is_published = true);

-- App operations for managing projects
CREATE POLICY "Allow anon operations on projects"
    ON public.projects
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- 4. Enable Realtime broadcast (optional)
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;

-- 5. Optional Seed Starter Projects
INSERT INTO public.projects (title, slug, category, short_description, content, main_image_url, thumbnail_url, gallery_images, is_published, is_featured, display_order)
VALUES
    (
        'Vanguard Quantum Interface',
        'vanguard-quantum-interface',
        'Digital Product & WebGL',
        'A high-frequency algorithmic execution portal featuring bespoke tactile controls and latency-minimized visual feedback.',
        '### The Challenge\\nVanguard required an uncompromising institutional interface for algorithmic telemetry.\\n\\n### Architectural Solution\\nWe engineered a custom WebGL rendering plane paired with low-latency WebSocket data synchronization. Every interaction surface was calibrated to deliver tactile confidence and sub-frame visual precision.',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        '["https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1000&q=80"]'::jsonb,
        true,
        true,
        1
    ),
    (
        'Kroma Brand Architecture',
        'kroma-brand-architecture',
        'Brand Identity & Systems',
        'Complete brand identity, typographic system, and editorial print collateral for an avant-garde materials collective.',
        '### The Challenge\\nKroma required a visual identity that felt simultaneously timeless, industrial, and hyper-refined.\\n\\n### The Outcome\\nWe created a geometric typeface bespoke to Kroma, paired with an editorial publication system across print and spatial installations.',
        'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=600&q=80',
        '["https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80"]'::jsonb,
        true,
        true,
        2
    )
ON CONFLICT (slug) DO NOTHING;
`;

// Helper: Normalize project record
function normalizeProject(raw: any): Project {
  let gallery: string[] = [];
  if (Array.isArray(raw.gallery_images)) {
    gallery = raw.gallery_images;
  } else if (typeof raw.gallery_images === 'string') {
    try {
      gallery = JSON.parse(raw.gallery_images);
    } catch {
      gallery = [];
    }
  }

  return {
    id: String(raw.id || ''),
    title: String(raw.title || ''),
    slug: String(raw.slug || ''),
    category: String(raw.category || ''),
    short_description: String(raw.short_description || ''),
    content: raw.content ? String(raw.content) : null,
    thumbnail_url: raw.thumbnail_url ? String(raw.thumbnail_url) : (raw.main_image_url ? String(raw.main_image_url) : null),
    main_image_url: String(raw.main_image_url || ''),
    gallery_images: gallery,
    is_published: raw.is_published !== undefined ? !!raw.is_published : true,
    is_featured: raw.is_featured !== undefined ? !!raw.is_featured : false,
    display_order: typeof raw.display_order === 'number' ? raw.display_order : 0,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

// Check if public.projects table exists in Supabase
export async function checkProjectsTableStatus(): Promise<{ connected: boolean; tableExists: boolean }> {
  try {
    const { error } = await supabase.from('projects').select('id').limit(1);
    if (!error) {
      return { connected: true, tableExists: true };
    }
    // Error code PGRST205 or 42P01 means table does not exist
    if (error.code === 'PGRST205' || error.message.includes('not find the table') || error.message.includes('relation') || error.message.includes('does not exist')) {
      return { connected: true, tableExists: false };
    }
    return { connected: false, tableExists: false };
  } catch {
    return { connected: false, tableExists: false };
  }
}

// Fallback persistence using Supabase site_settings table
async function fetchFallbackProjects(): Promise<Project[]> {
  // 1. Try Supabase site_settings
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', SITE_SETTINGS_KEY)
      .single();

    if (!error && data?.value && Array.isArray(data.value)) {
      const projects = data.value.map(normalizeProject);
      try {
        localStorage.setItem(LOCAL_STORAGE_PROJECTS_KEY, JSON.stringify(projects));
      } catch {}
      return projects;
    }
  } catch {}

  // 2. Try localStorage
  try {
    const cached = localStorage.getItem(LOCAL_STORAGE_PROJECTS_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeProject);
      }
    }
  } catch {}

  return [];
}

async function saveFallbackProjects(projects: Project[]): Promise<void> {
  // Always update local cache
  try {
    localStorage.setItem(LOCAL_STORAGE_PROJECTS_KEY, JSON.stringify(projects));
  } catch {}

  // Try updating site_settings table in Supabase
  try {
    await supabase.from('site_settings').upsert({
      key: SITE_SETTINGS_KEY,
      value: projects,
      updated_at: new Date().toISOString(),
    });
  } catch {}
}

/**
 * Fetch all published projects for the public /works page.
 * Returns only projects where is_published = true, ordered by display_order.
 */
export async function fetchPublicProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map(normalizeProject);
    }
  } catch (err) {
    console.warn('Supabase projects table query notice:', err);
  }

  // Graceful fallback to site_settings / cache
  const all = await fetchFallbackProjects();
  return all
    .filter((p) => p.is_published)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
}

/**
 * Fetch featured projects for Homepage Works section.
 * STRICT REQUIREMENTS:
 * - Only projects where BOTH is_published = true AND is_featured = true
 * - Maximum 4 projects
 * - Ordered by display_order
 */
export async function fetchFeaturedProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .eq('is_featured', true)
      .order('display_order', { ascending: true })
      .limit(MAX_HOMEPAGE_FEATURED);

    if (!error && data) {
      return data.map(normalizeProject);
    }
  } catch (err) {
    console.warn('Supabase projects table query notice:', err);
  }

  // Fallback
  const all = await fetchFallbackProjects();
  return all
    .filter((p) => p.is_published && p.is_featured)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .slice(0, MAX_HOMEPAGE_FEATURED);
}

/**
 * Fetch all projects for Admin Settings.
 * Returns both published and unpublished records.
 */
export async function fetchAdminProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map(normalizeProject);
    }
  } catch (err) {
    console.warn('Supabase admin projects query notice:', err);
  }

  // Fallback
  const all = await fetchFallbackProjects();
  return all.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
}

/**
 * Creates a new project in Supabase with validation.
 * Enforces unique slug and maximum 4 published featured projects.
 */
export async function createProject(input: ProjectInput): Promise<Project> {
  const title = input.title.trim();
  const slug = (input.slug || input.title)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!title) {
    throw new Error('Project title is required.');
  }
  if (!slug) {
    throw new Error('Valid URL slug is required.');
  }
  if (!input.category?.trim()) {
    throw new Error('Project category is required.');
  }
  if (!input.short_description?.trim()) {
    throw new Error('Short description is required.');
  }
  if (!input.main_image_url?.trim()) {
    throw new Error('Main project image is required.');
  }

  // Check 4-project featured limit if marked as both published and featured
  if (input.is_published && input.is_featured) {
    const existing = await fetchAdminProjects();
    const activeFeaturedCount = existing.filter((p) => p.is_published && p.is_featured).length;
    if (activeFeaturedCount >= MAX_HOMEPAGE_FEATURED) {
      throw new Error(
        `Maximum ${MAX_HOMEPAGE_FEATURED} published projects may be featured on the homepage. Unfeature another project before featuring this one.`
      );
    }
  }

  const thumbnail_url = input.thumbnail_url?.trim() || input.main_image_url.trim();

  // 1. Try Supabase projects table
  try {
    const { data, error } = await supabase
      .from('projects')
      .insert([
        {
          title,
          slug,
          category: input.category.trim(),
          short_description: input.short_description.trim(),
          content: input.content?.trim() || null,
          thumbnail_url,
          main_image_url: input.main_image_url.trim(),
          gallery_images: input.gallery_images || [],
          is_published: !!input.is_published,
          is_featured: !!input.is_featured,
          display_order: Number(input.display_order) || 0,
        },
      ])
      .select()
      .single();

    if (!error && data) {
      return normalizeProject(data);
    }

    if (error && error.code === '23505') {
      throw new Error(`A project with slug "${slug}" already exists. Please choose a unique slug.`);
    }

    if (error && error.code !== 'PGRST205' && !error.message.includes('not find the table')) {
      throw new Error(error.message);
    }
  } catch (err: any) {
    if (err.message && (err.message.includes('already exists') || err.message.includes('Maximum'))) {
      throw err;
    }
  }

  // 2. Fallback using site_settings
  const all = await fetchFallbackProjects();
  if (all.some((p) => p.slug === slug)) {
    throw new Error(`A project with slug "${slug}" already exists. Please choose a unique slug.`);
  }

  const newProject: Project = {
    id: `proj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title,
    slug,
    category: input.category.trim(),
    short_description: input.short_description.trim(),
    content: input.content?.trim() || null,
    thumbnail_url,
    main_image_url: input.main_image_url.trim(),
    gallery_images: input.gallery_images || [],
    is_published: !!input.is_published,
    is_featured: !!input.is_featured,
    display_order: Number(input.display_order) || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const updatedList = [...all, newProject];
  await saveFallbackProjects(updatedList);
  return newProject;
}

/**
 * Updates an existing project in Supabase with validation.
 */
export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  const currentProjects = await fetchAdminProjects();
  const current = currentProjects.find((p) => p.id === id);
  if (!current) {
    throw new Error('Project not found.');
  }

  const isNowPublished = updates.is_published !== undefined ? !!updates.is_published : current.is_published;
  const isNowFeatured = updates.is_featured !== undefined ? !!updates.is_featured : current.is_featured;

  // Validate slug uniqueness if slug changed
  if (updates.slug && updates.slug !== current.slug) {
    const slugClean = updates.slug
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-');
    if (currentProjects.some((p) => p.id !== id && p.slug === slugClean)) {
      throw new Error(`A project with slug "${slugClean}" already exists.`);
    }
    updates.slug = slugClean;
  }

  // Validate featured count if project is now featured & published
  if (isNowPublished && isNowFeatured) {
    const otherFeaturedCount = currentProjects.filter(
      (p) => p.id !== id && p.is_published && p.is_featured
    ).length;

    if (otherFeaturedCount >= MAX_HOMEPAGE_FEATURED) {
      throw new Error(
        `Maximum ${MAX_HOMEPAGE_FEATURED} published projects may be featured on the homepage. Unfeature another project first.`
      );
    }
  }

  // Auto fallback thumbnail if empty
  if (updates.main_image_url && (!updates.thumbnail_url || !updates.thumbnail_url.trim())) {
    updates.thumbnail_url = updates.main_image_url;
  }

  // 1. Try Supabase
  try {
    const { data, error } = await supabase
      .from('projects')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      return normalizeProject(data);
    }

    if (error && error.code === '23505') {
      throw new Error('A project with this slug already exists.');
    }

    if (error && error.code !== 'PGRST205' && !error.message.includes('not find the table')) {
      throw new Error(error.message);
    }
  } catch (err: any) {
    if (err.message && (err.message.includes('already exists') || err.message.includes('Maximum'))) {
      throw err;
    }
  }

  // 2. Fallback
  const fallbackList = await fetchFallbackProjects();
  const updatedList = fallbackList.map((p) => {
    if (p.id === id) {
      return {
        ...p,
        ...updates,
        updated_at: new Date().toISOString(),
      };
    }
    return p;
  });

  await saveFallbackProjects(updatedList);
  return updatedList.find((p) => p.id === id) || { ...current, ...updates };
}

/**
 * Deletes a project from Supabase.
 */
export async function deleteProject(id: string): Promise<void> {
  const currentProjects = await fetchAdminProjects();
  const target = currentProjects.find((p) => p.id === id);

  // 1. Try Supabase
  try {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (!error) {
      // Safe cleanup of associated images if stored in our storage bucket
      cleanupProjectImages(target);
      return;
    }
    if (error.code !== 'PGRST205' && !error.message.includes('not find the table')) {
      throw new Error(error.message);
    }
  } catch (err: any) {
    if (!err.message?.includes('not find the table')) {
      throw err;
    }
  }

  // 2. Fallback
  const fallbackList = await fetchFallbackProjects();
  const remaining = fallbackList.filter((p) => p.id !== id);
  await saveFallbackProjects(remaining);
  cleanupProjectImages(target);
}

// Helper to safely delete images uploaded to team-photos/projects without breaking shared images
async function cleanupProjectImages(project?: Project): Promise<void> {
  if (!project) return;
  const urlsToInspect: string[] = [
    project.main_image_url,
    project.thumbnail_url || '',
    ...(project.gallery_images || []),
  ].filter(Boolean);

  for (const url of urlsToInspect) {
    if (url.includes(`/${STORAGE_BUCKET}/projects/`)) {
      try {
        const marker = `/${STORAGE_BUCKET}/`;
        const index = url.indexOf(marker);
        if (index !== -1) {
          const filePath = decodeURIComponent(url.substring(index + marker.length));
          await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
        }
      } catch (e) {
        console.warn('Storage image cleanup notice:', e);
      }
    }
  }
}

/**
 * Upload an image file for a project to Supabase Storage.
 * Uses the proven team-photos bucket under projects/ folder.
 */
export async function uploadProjectImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPEG, PNG, WebP, GIF, SVG).');
  }

  const cleanExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${cleanExt}`;
  const filePath = `projects/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    throw new Error(`Upload error: ${uploadError.message}. Make sure the '${STORAGE_BUCKET}' bucket is available.`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Failed to retrieve public URL for uploaded image.');
  }

  return data.publicUrl;
}
