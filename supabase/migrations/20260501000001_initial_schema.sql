-- ============================================================================
-- ACC Community - Migration 001: Normalized Core Database Schema
-- Currency: Bangladeshi Taka (BDT / ৳)
-- Timezone convention: Timestamps stored in UTC (timestamptz), displayed in Asia/Dhaka
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Dedicated non-exposed schema for internal auth/RBAC helper functions
CREATE SCHEMA IF NOT EXISTS app_auth;

-- ----------------------------------------------------------------------------
-- 1. ROLES & PROFILES
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (
    code IN (
      'super_admin',
      'president',
      'general_secretary',
      'treasurer',
      'content_manager',
      'member',
      'public_visitor'
    )
  ),
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  description TEXT,
  priority SMALLINT NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  full_name_bn TEXT,
  avatar_url TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'bn')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.member_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_member_roles_profile ON public.member_roles(profile_id);
CREATE INDEX IF NOT EXISTS idx_member_roles_role ON public.member_roles(role_id);

-- ----------------------------------------------------------------------------
-- 2. MEMBERS & LEADERSHIP DIRECTORY
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  membership_id TEXT UNIQUE,
  full_name TEXT NOT NULL,
  full_name_bn TEXT,
  avatar_url TEXT,
  membership_category TEXT NOT NULL DEFAULT 'General Member',
  "current_role" TEXT NOT NULL DEFAULT 'Volunteer',
  current_role_bn TEXT,
  joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'inactive', 'pending', 'alumni')),
  -- Leadership fields
  is_leadership BOOLEAN NOT NULL DEFAULT false,
  leadership_tier TEXT NOT NULL DEFAULT 'none' CHECK (leadership_tier IN ('none', 'executive', 'committee')),
  leadership_designation TEXT,
  leadership_designation_bn TEXT,
  leadership_rank SMALLINT NOT NULL DEFAULT 100,
  leadership_term TEXT,
  bio_en TEXT,
  bio_bn TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  show_membership_id_public BOOLEAN NOT NULL DEFAULT false,
  is_public_directory BOOLEAN NOT NULL DEFAULT true,
  -- Private fields (NEVER granted to anon)
  email TEXT,
  phone TEXT,
  institution TEXT,
  department TEXT,
  private_address TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);
CREATE INDEX IF NOT EXISTS idx_members_leadership ON public.members(is_leadership, leadership_tier, leadership_rank)
  WHERE is_leadership = true;
CREATE INDEX IF NOT EXISTS idx_members_public ON public.members(is_public_directory, status)
  WHERE is_public_directory = true;

-- ----------------------------------------------------------------------------
-- 3. PROJECTS & PROJECT MEMBERS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_bn TEXT,
  summary_en TEXT NOT NULL,
  summary_bn TEXT,
  description_en TEXT NOT NULL,
  description_bn TEXT,
  objective_en TEXT,
  objective_bn TEXT,
  featured_image_url TEXT,
  location TEXT,
  location_bn TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'ramadan_food_distribution',
      'eid_clothing_distribution',
      'emergency_assistance',
      'educational_support',
      'community_development',
      'environmental_activities',
      'other_social_welfare'
    )
  ),
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'ongoing', 'completed', 'cancelled')),
  start_date DATE,
  end_date DATE,
  budget_bdt NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (budget_bdt >= 0),
  beneficiaries_count INTEGER CHECK (beneficiaries_count IS NULL OR beneficiaries_count >= 0),
  beneficiaries_verified BOOLEAN NOT NULL DEFAULT false,
  activity_timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_status ON public.projects(is_published, status, start_date DESC);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);

CREATE TABLE IF NOT EXISTS public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  role_in_project TEXT NOT NULL DEFAULT 'Volunteer',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, member_id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_project ON public.project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_member ON public.project_members(member_id);

-- ----------------------------------------------------------------------------
-- 4. FINANCIAL TRANSPARENCY SYSTEM (BDT / ৳)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  amount_bdt NUMERIC(14, 2) NOT NULL CHECK (amount_bdt > 0),
  donation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  donation_method TEXT NOT NULL CHECK (donation_method IN ('cash', 'bkash', 'nagad', 'bank_transfer', 'other')),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  -- Sensitive reference: NEVER exposed to public/anon
  transaction_reference TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  visibility_preference TEXT NOT NULL DEFAULT 'public_anonymous' CHECK (
    visibility_preference IN ('public_named', 'public_anonymous', 'private')
  ),
  donor_consent_public BOOLEAN NOT NULL DEFAULT false,
  org_approved_public BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_donations_status_date ON public.donations(verification_status, donation_date DESC);
CREATE INDEX IF NOT EXISTS idx_donations_project ON public.donations(project_id);

CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_bn TEXT,
  amount_bdt NUMERIC(14, 2) NOT NULL CHECK (amount_bdt > 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  purpose TEXT NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  responsible_person TEXT NOT NULL,
  -- Receipt stored in private Supabase Storage bucket
  receipt_storage_path TEXT,
  requires_two_person_approval BOOLEAN NOT NULL DEFAULT false,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'awaiting_second_approval', 'verified', 'rejected')
  ),
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  second_approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_distinct_approvers CHECK (
    approved_by IS NULL OR second_approved_by IS NULL OR approved_by <> second_approved_by
  )
);

CREATE INDEX IF NOT EXISTS idx_expenses_status_date ON public.expenses(verification_status, expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_project ON public.expenses(project_id);

-- Append-only transaction ledger: NEVER silently update or delete rows.
CREATE TABLE IF NOT EXISTS public.financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_code TEXT NOT NULL UNIQUE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('donation', 'expense', 'adjustment', 'reversal')),
  direction TEXT NOT NULL CHECK (direction IN ('credit', 'debit')),
  amount_bdt NUMERIC(14, 2) NOT NULL CHECK (amount_bdt > 0),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  donation_id UUID REFERENCES public.donations(id) ON DELETE RESTRICT,
  expense_id UUID REFERENCES public.expenses(id) ON DELETE RESTRICT,
  original_transaction_id UUID REFERENCES public.financial_transactions(id) ON DELETE RESTRICT,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'reversed', 'adjustment')),
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_reversal_reference CHECK (
    (transaction_type IN ('reversal', 'adjustment') AND original_transaction_id IS NOT NULL)
    OR (transaction_type IN ('donation', 'expense'))
  )
);

CREATE INDEX IF NOT EXISTS idx_fin_tx_date ON public.financial_transactions(transaction_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fin_tx_project ON public.financial_transactions(project_id);
CREATE INDEX IF NOT EXISTS idx_fin_tx_type_status ON public.financial_transactions(transaction_type, status, is_published);

-- Enforce strict append-only immutability on financial_transactions
CREATE OR REPLACE FUNCTION app_auth.prevent_ledger_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'financial_transactions is strictly append-only. Create a reversal or adjustment entry referencing original_transaction_id instead.';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_ledger_update ON public.financial_transactions;
CREATE TRIGGER trg_prevent_ledger_update
  BEFORE UPDATE OR DELETE ON public.financial_transactions
  FOR EACH ROW
  EXECUTE FUNCTION app_auth.prevent_ledger_mutation();

CREATE TABLE IF NOT EXISTS public.financial_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  transaction_id UUID REFERENCES public.financial_transactions(id) ON DELETE RESTRICT,
  approver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  approver_role TEXT NOT NULL,
  approval_step SMALLINT NOT NULL DEFAULT 1 CHECK (approval_step IN (1, 2)),
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fin_approvals_expense ON public.financial_approvals(expense_id);

-- ----------------------------------------------------------------------------
-- 5. GALLERY, VIDEOS, EVENTS, ANNOUNCEMENTS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_bn TEXT,
  description_en TEXT,
  description_bn TEXT,
  category TEXT NOT NULL DEFAULT 'community_events',
  album_year SMALLINT NOT NULL CHECK (album_year BETWEEN 2015 AND 2100),
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  cover_image_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_albums_pub ON public.gallery_albums(is_published, album_year DESC);

CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID REFERENCES public.gallery_albums(id) ON DELETE SET NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  storage_path TEXT NOT NULL,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  caption_en TEXT,
  caption_bn TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  dignity_consent_verified BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_approved ON public.gallery_images(approval_status, album_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_images_project ON public.gallery_images(project_id);

CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  youtube_video_id TEXT NOT NULL CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title_en TEXT NOT NULL,
  title_bn TEXT,
  description_en TEXT,
  description_bn TEXT,
  thumbnail_url TEXT NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_videos_status_order ON public.videos(status, display_order ASC, published_date DESC);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_bn TEXT,
  description_en TEXT NOT NULL,
  description_bn TEXT,
  event_date DATE NOT NULL,
  event_time TEXT,
  location TEXT NOT NULL,
  location_bn TEXT,
  featured_image_url TEXT,
  registration_link TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_pub_date ON public.events(is_published, event_date DESC);

CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_bn TEXT,
  description_en TEXT NOT NULL,
  description_bn TEXT,
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_announcements_status ON public.announcements(status, is_featured, publish_date DESC);

-- ----------------------------------------------------------------------------
-- 6. VOLUNTEER APPLICATIONS, DOCUMENTS, AI KNOWLEDGE, AUDIT LOGS, SETTINGS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  institution TEXT NOT NULL,
  department TEXT NOT NULL,
  skills TEXT NOT NULL,
  motivation TEXT NOT NULL,
  availability TEXT NOT NULL,
  consent_accepted BOOLEAN NOT NULL CHECK (consent_accepted = true),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  review_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  converted_member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_volunteer_apps_status ON public.volunteer_applications(status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_bn TEXT,
  document_type TEXT NOT NULL CHECK (
    document_type IN ('monthly_report', 'project_report', 'ramadan_report', 'annual_report', 'audit', 'policy')
  ),
  reporting_period TEXT,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  storage_path TEXT,
  file_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  prepared_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documents_public ON public.documents(is_public, document_type, published_at DESC);

CREATE TABLE IF NOT EXISTS public.ai_knowledge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_bn TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  content_en TEXT NOT NULL,
  content_bn TEXT,
  source_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_knowledge_pub ON public.ai_knowledge(is_published, category);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  old_values JSONB,
  new_values JSONB,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.admin_audit_logs(entity_type, entity_id);

-- Enforce append-only audit logs
CREATE OR REPLACE FUNCTION app_auth.prevent_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'admin_audit_logs is strictly append-only.';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_audit_mutation ON public.admin_audit_logs;
CREATE TRIGGER trg_prevent_audit_mutation
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION app_auth.prevent_audit_mutation();

CREATE TABLE IF NOT EXISTS public.website_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. UPDATED_AT TRIGGER HELPER & AUTH USER PROFILE SYNC
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION app_auth.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'members', 'projects', 'donations', 'expenses',
    'gallery_albums', 'videos', 'events', 'announcements',
    'volunteer_applications', 'ai_knowledge'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION app_auth.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Automatically create profile row on Supabase Auth signup
CREATE OR REPLACE FUNCTION app_auth.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION app_auth.handle_new_user();
