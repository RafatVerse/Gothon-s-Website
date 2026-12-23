-- =========================================================================
-- GOTHON STUDIO — HARDENED SUPABASE SCHEMA & RLS MIGRATION
-- Run this script in your Supabase Project -> SQL Editor -> New Query -> Run
--
-- Security Model:
--   - Public (anon) key can ONLY read active team members, departments,
--     and public team-photos storage objects.
--   - ALL admin authentication and writes go exclusively through Vercel
--     Serverless /api/admin/* endpoints using SUPABASE_SERVICE_ROLE_KEY
--     (which bypasses RLS on the server side only).
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------------------
-- 1. Team Members Table (Public Read for Active Only; Server-Only Writes)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL DEFAULT 'Creative & Design',
    experience TEXT,
    bio TEXT,
    photo_url TEXT,
    social_links JSONB DEFAULT '{}'::jsonb,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Safe migrations for existing installations
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS department TEXT NOT NULL DEFAULT 'Creative & Design';
ALTER TABLE public.team_members ADD COLUMN IF NOT EXISTS experience TEXT;

CREATE INDEX IF NOT EXISTS idx_team_members_display_order ON public.team_members (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_team_members_active ON public.team_members (is_active);

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Remove any legacy permissive policies
DROP POLICY IF EXISTS "Public can view active team members" ON public.team_members;
DROP POLICY IF EXISTS "Allow anon operations on team_members" ON public.team_members;

-- Strict public read-only policy: ONLY active team members
CREATE POLICY "Public can view active team members"
    ON public.team_members
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Note: No INSERT/UPDATE/DELETE policies exist for anon/authenticated.
-- All mutations are executed strictly server-side via SUPABASE_SERVICE_ROLE_KEY.

-- -------------------------------------------------------------------------
-- 2. Departments Table (Public Read Only; Server-Only Writes)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_departments_display_order ON public.departments (display_order ASC);

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view departments" ON public.departments;
DROP POLICY IF EXISTS "Allow anon operations on departments" ON public.departments;

CREATE POLICY "Public can view departments"
    ON public.departments
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Seed starter departments (safe to re-run)
INSERT INTO public.departments (name, display_order)
VALUES
    ('Creative & Design', 1),
    ('Engineering & Tech', 2),
    ('Strategy & Research', 3),
    ('Motion & 3D', 4),
    ('Brand & Marketing', 5),
    ('Executive Leadership', 6)
ON CONFLICT (name) DO NOTHING;

-- -------------------------------------------------------------------------
-- 3. Admin Authentication Table (SERVER-ONLY; ZERO PUBLIC ACCESS)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_auth_config (
    id TEXT PRIMARY KEY DEFAULT 'primary',
    pin_hash TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Safe migration from legacy plaintext/2FA schema
ALTER TABLE public.admin_auth_config ADD COLUMN IF NOT EXISTS pin_hash TEXT;
ALTER TABLE public.admin_auth_config DROP COLUMN IF EXISTS pin;
ALTER TABLE public.admin_auth_config DROP COLUMN IF EXISTS mfa_enabled;
ALTER TABLE public.admin_auth_config DROP COLUMN IF EXISTS totp_secret;

ALTER TABLE public.admin_auth_config ENABLE ROW LEVEL SECURITY;

-- Remove legacy open policies and explicitly revoke anon/public access
DROP POLICY IF EXISTS "Allow admin config read and write" ON public.admin_auth_config;
DROP POLICY IF EXISTS "Deny all public access to admin_auth_config" ON public.admin_auth_config;

REVOKE ALL ON TABLE public.admin_auth_config FROM anon, authenticated, public;

-- Seed initial hashed PIN (RECOMMENDED — replace '<YOUR_SCRYPT_HASH>' below):
-- Generate a salted scrypt hash locally with Node.js:
--   node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex'),h=c.scryptSync('YOUR_NEW_STRONG_PIN',s,64,{N:16384,r:8,p:1}).toString('hex');console.log('scrypt$'+s+'$'+h)"
-- Then run:
--   INSERT INTO public.admin_auth_config (id, pin_hash, updated_at)
--   VALUES ('primary', '<YOUR_SCRYPT_HASH>', timezone('utc'::text, now()))
--   ON CONFLICT (id) DO UPDATE SET pin_hash = EXCLUDED.pin_hash, updated_at = EXCLUDED.updated_at;
--
-- Alternatively, set INITIAL_ADMIN_PIN in Vercel environment variables and log in once;
-- POST /api/admin/login will automatically hash and persist it into pin_hash.

-- -------------------------------------------------------------------------
-- 4. Supabase Storage Bucket for Team Photos (Public Read; Server-Only Write)
-- -------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'team-photos',
    'team-photos',
    true,
    5242880, -- 5MB bucket cap
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

DROP POLICY IF EXISTS "Public can view team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon uploads to team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon updates to team photos" ON storage.objects;
DROP POLICY IF EXISTS "Allow anon deletes from team photos" ON storage.objects;

CREATE POLICY "Public can view team photos"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'team-photos');

-- Note: No INSERT/UPDATE/DELETE policies exist for anon/authenticated on storage.objects.
-- All uploads and deletions are executed via /api/admin/* using SUPABASE_SERVICE_ROLE_KEY.

-- -------------------------------------------------------------------------
-- 5. Remove Legacy Open Policies & Unused CMS Objects
--    (Contact info is now hardcoded in src/config/siteContact.ts;
--     /works CMS & site_settings tables have been retired.)
-- -------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Allow anon operations on site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
DROP POLICY IF EXISTS "Allow anon operations on projects" ON public.projects;

-- Optional: Uncomment ONLY when you are ready to permanently drop the unused legacy tables:
-- DROP TABLE IF EXISTS public.site_settings;
-- DROP TABLE IF EXISTS public.projects;
-- DROP TABLE IF EXISTS public.inquiries;
