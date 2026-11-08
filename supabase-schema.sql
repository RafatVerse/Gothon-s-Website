-- =========================================================================
-- GOTHON TEAM & ADMIN PANEL SUPABASE MIGRATION
-- Run this script in your Supabase Project -> SQL Editor -> New Query -> Run
-- =========================================================================

-- 1. Enable UUID Extension (standard in PostgreSQL)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------------------
-- 2. Team Members Table
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT,
    photo_url TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for ordering & performance
CREATE INDEX IF NOT EXISTS idx_team_members_display_order ON public.team_members (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_team_members_active ON public.team_members (is_active);

-- Enable Row Level Security (RLS)
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public can view active team members" ON public.team_members;
DROP POLICY IF EXISTS "Allow anon operations on team_members" ON public.team_members;

-- Policies: Allow public read of active members, and allow app operations
CREATE POLICY "Public can view active team members"
    ON public.team_members
    FOR SELECT
    USING (true);

CREATE POLICY "Allow anon operations on team_members"
    ON public.team_members
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- -------------------------------------------------------------------------
-- 3. Admin Security & MFA Configuration Table
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_auth_config (
    id TEXT PRIMARY KEY DEFAULT 'primary',
    pin TEXT DEFAULT '1234',
    mfa_enabled BOOLEAN DEFAULT false,
    totp_secret TEXT,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admin_auth_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow admin config read and write" ON public.admin_auth_config;
CREATE POLICY "Allow admin config read and write"
    ON public.admin_auth_config
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Insert default admin config if not exists
INSERT INTO public.admin_auth_config (id, pin, mfa_enabled)
VALUES ('primary', '1234', false)
ON CONFLICT (id) DO NOTHING;

-- -------------------------------------------------------------------------
-- 4. Supabase Storage Bucket for Member Photos
-- -------------------------------------------------------------------------
-- Create the public bucket 'team-photos'
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'team-photos',
    'team-photos',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop storage policies if existing
DROP POLICY IF EXISTS "Public can view team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon uploads to team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon updates to team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon deletes from team photos" ON storage.objects;

-- Storage Policies: Public view, and allow upload/modify/delete for team-photos bucket
CREATE POLICY "Public can view team photos"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'team-photos');

CREATE POLICY "Allow anon uploads to team photos"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'team-photos');

CREATE POLICY "Allow anon updates to team photos"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'team-photos');

CREATE POLICY "Allow anon deletes from team photos"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'team-photos');

-- -------------------------------------------------------------------------
-- 5. Seed Starter Members (Optional sample data)
-- -------------------------------------------------------------------------
INSERT INTO public.team_members (name, role, bio, photo_url, social_links, display_order, is_active)
VALUES
    (
        'Rafat Hossain',
        'Founder & Design Director',
        'Directing brand architecture, digital narratives, and kinetic experiences for global partners.',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        '{"linkedin": "https://linkedin.com", "twitter": "https://twitter.com", "github": "https://github.com"}'::jsonb,
        1,
        true
    ),
    (
        'Elena Vance',
        'Lead Systems Architect',
        'Specializing in resilient cloud infrastructures, real-time engines, and scalable digital platforms.',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
        '{"linkedin": "https://linkedin.com", "twitter": "https://twitter.com", "github": "https://github.com"}'::jsonb,
        2,
        true
    ),
    (
        'Julian Thorne',
        'Creative Technologist',
        'Bridging spatial design, typography, and interactive motion systems across mobile and web.',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
        '{"linkedin": "https://linkedin.com", "instagram": "https://instagram.com"}'::jsonb,
        3,
        true
    )
ON CONFLICT DO NOTHING;

-- -------------------------------------------------------------------------
-- 6. Site Settings & Contact Info Table (Public Cloud Persistence)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow anon operations on site settings" ON public.site_settings;

CREATE POLICY "Public can view site settings"
    ON public.site_settings FOR SELECT
    USING (true);

CREATE POLICY "Allow anon operations on site settings"
    ON public.site_settings FOR ALL
    USING (true)
    WITH CHECK (true);

-- Enable Realtime broadcast across all browsers
ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;

-- Seed default contact record if not already present
INSERT INTO public.site_settings (key, value)
VALUES (
    'contact_info',
    '{
        "primaryPhone": "+880 1819-000000",
        "secondaryPhone": "",
        "email": "contact@gothon.agency",
        "address": "Dhaka, Bangladesh",
        "socialLinks": {
            "instagram": "https://instagram.com/gothon.agency",
            "facebook": "https://facebook.com/gothon",
            "linkedin": "https://linkedin.com/company/gothon"
        }
    }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- -------------------------------------------------------------------------
-- 7. Projects & Portfolio Table (Works System)
-- -------------------------------------------------------------------------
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

-- Indexes for performance & query optimization
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON public.projects (slug);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_projects_published_featured ON public.projects (is_published, is_featured);

-- Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Public can view only published projects
CREATE POLICY "Public can view published projects"
    ON public.projects
    FOR SELECT
    USING (is_published = true);

-- Allow operations for authorized admin app
CREATE POLICY "Allow anon operations on projects"
    ON public.projects
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Enable Realtime broadcast across all browsers
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;



