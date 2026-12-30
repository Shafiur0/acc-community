-- ============================================================================
-- ACC Community - Migration 002: Row Level Security (RLS) & Column Protection
-- Follows Supabase security best practices:
--   - RLS enabled on every public table
--   - Uses TO anon / TO authenticated (never deprecated auth.role())
--   - Never trusts user_metadata for authorization
--   - Internal RBAC lookup function lives in non-exposed app_auth schema
--   - Column-level restrictions prevent anon from reading private contact/payment fields
-- ============================================================================

-- Internal role-check helper in non-exposed schema
CREATE OR REPLACE FUNCTION app_auth.has_any_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.member_roles mr
    JOIN public.roles r ON r.id = mr.role_id
    WHERE mr.profile_id = (SELECT auth.uid())
      AND r.code = ANY(allowed_roles)
  );
$$;

REVOKE ALL ON FUNCTION app_auth.has_any_role(TEXT[]) FROM PUBLIC;
GRANT USAGE ON SCHEMA app_auth TO authenticated;
GRANT EXECUTE ON FUNCTION app_auth.has_any_role(TEXT[]) TO authenticated;

-- Enable RLS on ALL 20 public tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- COLUMN-LEVEL PROTECTION FOR SENSITIVE TABLES
-- Revoke blanket anon SELECT on members and grant ONLY public-safe columns
-- ----------------------------------------------------------------------------
REVOKE SELECT ON public.members FROM anon;
GRANT SELECT (
  id,
  membership_id,
  full_name,
  full_name_bn,
  avatar_url,
  membership_category,
  "current_role",
  current_role_bn,
  joining_date,
  status,
  is_leadership,
  leadership_tier,
  leadership_designation,
  leadership_designation_bn,
  leadership_rank,
  leadership_term,
  bio_en,
  bio_bn,
  social_links,
  show_membership_id_public,
  is_public_directory,
  created_at
) ON public.members TO anon;

-- Raw donations & expenses are NEVER directly readable by anon (prevents exposure of payment refs & receipts)
REVOKE ALL ON public.donations FROM anon;
REVOKE ALL ON public.expenses FROM anon;
REVOKE ALL ON public.financial_approvals FROM anon;
REVOKE ALL ON public.admin_audit_logs FROM anon;
REVOKE SELECT, UPDATE, DELETE ON public.volunteer_applications FROM anon;
GRANT INSERT ON public.volunteer_applications TO anon;

-- Public-safe view for consented donations (security_invoker not needed to bypass; uses controlled columns via RPC or admin-only base table)
-- Instead of a SECURITY DEFINER view, provide a read-only public summary view on published ledger entries
CREATE OR REPLACE VIEW public.public_ledger_entries
WITH (security_invoker = true) AS
SELECT
  ft.id,
  ft.transaction_code,
  ft.transaction_type,
  ft.direction,
  ft.amount_bdt,
  ft.transaction_date,
  ft.project_id,
  ft.original_transaction_id,
  ft.description,
  ft.status,
  ft.created_at
FROM public.financial_transactions ft
WHERE ft.is_published = true;

GRANT SELECT ON public.public_ledger_entries TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- RLS POLICIES
-- ----------------------------------------------------------------------------

-- ROLES
CREATE POLICY "roles_select_authenticated"
  ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "roles_manage_super_admin"
  ON public.roles FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin']));

-- PROFILES
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'treasurer', 'content_manager'])
  );

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_admin_manage"
  ON public.profiles FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin']));

-- MEMBER_ROLES
CREATE POLICY "member_roles_select_own_or_admin"
  ON public.member_roles FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = profile_id
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary'])
  );

CREATE POLICY "member_roles_manage_super_admin"
  ON public.member_roles FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin']));

-- MEMBERS
CREATE POLICY "members_public_directory_read"
  ON public.members FOR SELECT TO anon
  USING (is_public_directory = true AND status IN ('active', 'alumni'));

CREATE POLICY "members_authenticated_read"
  ON public.members FOR SELECT TO authenticated
  USING (
    (is_public_directory = true AND status IN ('active', 'alumni'))
    OR profile_id = (SELECT auth.uid())
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'treasurer', 'content_manager', 'member'])
  );

CREATE POLICY "members_admin_write"
  ON public.members FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']));

-- PROJECTS
CREATE POLICY "projects_public_read"
  ON public.projects FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'treasurer', 'content_manager'])
  );

CREATE POLICY "projects_admin_write"
  ON public.projects FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']));

-- PROJECT_MEMBERS
CREATE POLICY "project_members_public_read"
  ON public.project_members FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_members.project_id AND p.is_published = true
    )
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "project_members_admin_write"
  ON public.project_members FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']));

-- DONATIONS (Finance roles only)
CREATE POLICY "donations_finance_read"
  ON public.donations FOR SELECT TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary']));

CREATE POLICY "donations_finance_write"
  ON public.donations FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'treasurer']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'treasurer']));

-- EXPENSES (Finance + President approval)
CREATE POLICY "expenses_finance_read"
  ON public.expenses FOR SELECT TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary']));

CREATE POLICY "expenses_finance_insert"
  ON public.expenses FOR INSERT TO authenticated
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'treasurer']));

CREATE POLICY "expenses_finance_update"
  ON public.expenses FOR UPDATE TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'treasurer', 'president']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'treasurer', 'president']));

-- FINANCIAL_TRANSACTIONS (Append-only: public reads published; finance inserts)
CREATE POLICY "fin_tx_public_read"
  ON public.financial_transactions FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary'])
  );

CREATE POLICY "fin_tx_finance_insert"
  ON public.financial_transactions FOR INSERT TO authenticated
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'treasurer', 'president']));

-- FINANCIAL_APPROVALS
CREATE POLICY "fin_approvals_read"
  ON public.financial_approvals FOR SELECT TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer']));

CREATE POLICY "fin_approvals_insert"
  ON public.financial_approvals FOR INSERT TO authenticated
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer']));

-- GALLERY_ALBUMS
CREATE POLICY "gallery_albums_public_read"
  ON public.gallery_albums FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "gallery_albums_write"
  ON public.gallery_albums FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']));

-- GALLERY_IMAGES (Only approved images visible publicly)
CREATE POLICY "gallery_images_public_read"
  ON public.gallery_images FOR SELECT TO anon, authenticated
  USING (
    approval_status = 'approved'
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "gallery_images_write"
  ON public.gallery_images FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']));

-- VIDEOS
CREATE POLICY "videos_public_read"
  ON public.videos FOR SELECT TO anon, authenticated
  USING (
    status = 'published'
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager'])
  );

CREATE POLICY "videos_write"
  ON public.videos FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager']));

-- EVENTS
CREATE POLICY "events_public_read"
  ON public.events FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "events_write"
  ON public.events FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']));

-- ANNOUNCEMENTS
CREATE POLICY "announcements_public_read"
  ON public.announcements FOR SELECT TO anon, authenticated
  USING (
    (status = 'published' AND (expires_at IS NULL OR expires_at > now()))
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "announcements_write"
  ON public.announcements FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']));

-- VOLUNTEER_APPLICATIONS (Public insert only; admin read/update)
CREATE POLICY "volunteer_apps_public_insert"
  ON public.volunteer_applications FOR INSERT TO anon, authenticated
  WITH CHECK (consent_accepted = true AND status = 'pending');

CREATE POLICY "volunteer_apps_admin_manage"
  ON public.volunteer_applications FOR SELECT TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']));

CREATE POLICY "volunteer_apps_admin_update"
  ON public.volunteer_applications FOR UPDATE TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']));

-- DOCUMENTS
CREATE POLICY "documents_public_read"
  ON public.documents FOR SELECT TO anon, authenticated
  USING (
    is_public = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'treasurer'])
  );

CREATE POLICY "documents_admin_write"
  ON public.documents FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary']));

-- AI_KNOWLEDGE
CREATE POLICY "ai_knowledge_public_read"
  ON public.ai_knowledge FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "ai_knowledge_admin_write"
  ON public.ai_knowledge FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager']));

-- ADMIN_AUDIT_LOGS (Append-only, privileged read)
CREATE POLICY "audit_logs_admin_read"
  ON public.admin_audit_logs FOR SELECT TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary']));

CREATE POLICY "audit_logs_admin_insert"
  ON public.admin_audit_logs FOR INSERT TO authenticated
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary', 'content_manager']));

-- WEBSITE_SETTINGS
CREATE POLICY "website_settings_public_read"
  ON public.website_settings FOR SELECT TO anon, authenticated
  USING (
    is_public = true
    OR app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary'])
  );

CREATE POLICY "website_settings_admin_write"
  ON public.website_settings FOR ALL TO authenticated
  USING (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']))
  WITH CHECK (app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary']));
