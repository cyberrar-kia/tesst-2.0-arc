-- ============================================================
-- JOSHUA-AI LMS — Database Schema v2.0
-- Run this ENTIRE block in Supabase → SQL Editor → Run
-- ============================================================

-- ─── TABLES ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name           TEXT NOT NULL DEFAULT 'User',
  email               TEXT NOT NULL UNIQUE,
  role                TEXT NOT NULL DEFAULT 'student',
  status              TEXT NOT NULL DEFAULT 'pending',
  payment_ref         TEXT,
  paid                BOOLEAN DEFAULT FALSE,
  subscription_code   TEXT,
  subscription_status TEXT DEFAULT 'active',
  next_payment_date   TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.modules (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  order_index INTEGER DEFAULT 0,
  published   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.videos (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  module_id        UUID REFERENCES public.modules(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  description      TEXT,
  storage_path     TEXT NOT NULL,
  thumbnail_path   TEXT,
  duration_seconds INTEGER,
  order_index      INTEGER DEFAULT 0,
  published        BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Rule 21: columns are paystack_reference, amount, currency, status, verified_at, user_id
-- NO "email" or "reference" columns
CREATE TABLE IF NOT EXISTS public.payments (
  id                 UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id            UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  paystack_reference TEXT NOT NULL UNIQUE,
  amount             INTEGER NOT NULL DEFAULT 0,
  currency           TEXT DEFAULT 'NGN',
  status             TEXT DEFAULT 'pending',
  verified_at        TIMESTAMPTZ,
  created_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_settings (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title         TEXT NOT NULL DEFAULT 'My Course',
  description   TEXT,
  price         INTEGER DEFAULT 40000,
  currency      TEXT DEFAULT 'NGN',
  thumbnail_url TEXT,
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.course_settings (title, description)
VALUES ('My Course', 'Course description here')
ON CONFLICT DO NOTHING;

-- ─── TRIGGER: auto-create profile on signup ──────────────────
-- Rule 8: coalesce prevents null full_name crash
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ─── RLS ─────────────────────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "allow_authenticated_read" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;

-- Rule 6: all authenticated users can read profiles
CREATE POLICY "allow_authenticated_read"
  ON public.profiles FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "profiles_update_policy"
  ON public.profiles FOR UPDATE TO authenticated
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'creator'
    )
  );

-- VIDEOS
CREATE POLICY "Approved users can view videos"
  ON public.videos FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND (status = 'approved' OR role = 'creator')
  ));

CREATE POLICY "creator can manage videos"
  ON public.videos FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator'
  ));

-- MODULES
CREATE POLICY "Approved users can view modules"
  ON public.modules FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND (status = 'approved' OR role = 'creator')
  ));

CREATE POLICY "creator can manage modules"
  ON public.modules FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator'
  ));

-- COURSE SETTINGS
CREATE POLICY "anyone can read course settings"
  ON public.course_settings FOR SELECT USING (TRUE);

CREATE POLICY "creator can manage course settings"
  ON public.course_settings FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator'
  ));

-- PAYMENTS
CREATE POLICY "creator can read payments"
  ON public.payments FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator'
  ));

CREATE POLICY "service can insert payments"
  ON public.payments FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "service can update payments"
  ON public.payments FOR UPDATE USING (TRUE);

-- ─── STORAGE BUCKETS ─────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos', 'course-videos', FALSE,
  524288000,
  ARRAY['video/mp4', 'video/webm', 'video/quicktime']
) ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-covers', 'course-covers', FALSE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- ─── STORAGE POLICIES ────────────────────────────────────────

CREATE POLICY "creator can upload videos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'course-videos'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator')
  );

CREATE POLICY "creator can delete videos"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'course-videos'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator')
  );

CREATE POLICY "approved users can read videos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'course-videos'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND (status = 'approved' OR role = 'creator')
    )
  );

CREATE POLICY "creator can upload covers"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'course-covers'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator')
  );

CREATE POLICY "creator can update covers"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'course-covers'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator')
  );

CREATE POLICY "creator can delete covers"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'course-covers'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'creator')
  );

CREATE POLICY "anyone can read covers"
  ON storage.objects FOR SELECT USING (bucket_id = 'course-covers');

-- ─── CREATOR ACCOUNT SETUP (run separately after creating auth user) ──
-- UPDATE public.profiles
-- SET role = 'creator', status = 'approved', full_name = 'Joshua Ovbiagele'
-- WHERE email = 'your-email@gmail.com';
