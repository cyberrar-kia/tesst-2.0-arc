-- ============================================================
-- JOSHUA-AI LMS — Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- ─── PROFILES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  role            TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'creator')),
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  paid            BOOLEAN DEFAULT FALSE,
  subscription_status TEXT DEFAULT NULL CHECK (subscription_status IN ('active', 'expired', NULL)),
  next_payment_date TIMESTAMPTZ DEFAULT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PAYMENTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.payments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT NOT NULL,
  reference   TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── COURSE SETTINGS ─────────────────────────────────────────
-- One row per platform (single course model)
CREATE TABLE IF NOT EXISTS public.course_settings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         TEXT DEFAULT 'My Course',
  description   TEXT DEFAULT NULL,
  thumbnail_url TEXT DEFAULT NULL,  -- STORAGE PATH, not public URL
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Seed a default row
INSERT INTO public.course_settings (title)
VALUES ('My Course')
ON CONFLICT DO NOTHING;

-- ─── MODULES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL DEFAULT 'New Module',
  description TEXT DEFAULT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  published   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── VIDEOS (LESSONS) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.videos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id    UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  title        TEXT NOT NULL DEFAULT 'New Lesson',
  description  TEXT DEFAULT NULL,
  storage_path TEXT NOT NULL DEFAULT 'placeholder',  -- STORAGE PATH, not public URL
  order_index  INTEGER NOT NULL DEFAULT 0,
  published    BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_videos_module_id ON public.videos(module_id);
CREATE INDEX IF NOT EXISTS idx_modules_order ON public.modules(order_index);
CREATE INDEX IF NOT EXISTS idx_videos_order ON public.videos(order_index);

-- ═══════════════════════════════════════════════════════════
-- ROW-LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- ─── PROFILES RLS ────────────────────────────────────────────
-- Students can read and update their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Creators can read all profiles
CREATE POLICY "profiles_select_creator" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- Creators can update any profile (for approve/reject)
CREATE POLICY "profiles_update_creator" ON public.profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- Service role can insert (for registration via API route)
CREATE POLICY "profiles_insert_service" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ─── PAYMENTS RLS ────────────────────────────────────────────
-- Service role only (inserts come from API routes using service key implicitly)
-- Creators can view all payments
CREATE POLICY "payments_select_creator" ON public.payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

CREATE POLICY "payments_insert_service" ON public.payments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "payments_upsert_service" ON public.payments
  FOR UPDATE USING (true);

-- ─── COURSE SETTINGS RLS ─────────────────────────────────────
-- All authenticated users can read
CREATE POLICY "course_settings_select_all" ON public.course_settings
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Only creators can update
CREATE POLICY "course_settings_update_creator" ON public.course_settings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- ─── MODULES RLS ─────────────────────────────────────────────
-- Approved students can read published modules
CREATE POLICY "modules_select_approved" ON public.modules
  FOR SELECT USING (
    published = TRUE AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.status = 'approved'
      AND p.subscription_status = 'active'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- Creators can do everything
CREATE POLICY "modules_all_creator" ON public.modules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- ─── VIDEOS RLS ──────────────────────────────────────────────
CREATE POLICY "videos_select_approved" ON public.videos
  FOR SELECT USING (
    published = TRUE AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.status = 'approved'
      AND p.subscription_status = 'active'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

CREATE POLICY "videos_all_creator" ON public.videos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- ═══════════════════════════════════════════════════════════
-- STORAGE BUCKETS
-- Run in Supabase Dashboard → Storage → New Bucket
-- OR via this SQL (if storage schema is accessible)
-- ═══════════════════════════════════════════════════════════

-- course-covers: private, max 5MB
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-covers',
  'course-covers',
  false,
  5242880,  -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- course-videos: private, max 500MB
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos',
  'course-videos',
  false,
  524288000,  -- 500MB
  ARRAY['video/mp4', 'video/webm', 'video/quicktime']
) ON CONFLICT (id) DO NOTHING;

-- ─── STORAGE POLICIES ────────────────────────────────────────

-- course-covers: creators can upload, approved students can read (via signed URL)
CREATE POLICY "covers_upload_creator" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'course-covers'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

CREATE POLICY "covers_read_authenticated" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'course-covers'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "covers_update_creator" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'course-covers'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- course-videos: creators upload, approved students read
CREATE POLICY "videos_upload_creator" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'course-videos'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

CREATE POLICY "videos_read_approved" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'course-videos'
    AND (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
        AND p.status = 'approved'
        AND p.subscription_status = 'active'
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role = 'creator'
      )
    )
  );

CREATE POLICY "videos_update_creator" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'course-videos'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );
