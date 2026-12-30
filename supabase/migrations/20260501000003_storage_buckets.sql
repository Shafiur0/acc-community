-- ============================================================================
-- ACC Community - Migration 003: Supabase Storage Buckets & Policies
--   - public-media: Approved project photos, gallery photos, member portraits
--   - private-receipts: Restricted expense receipts & financial invoices
--   - public-documents: Published PDF financial reports & governance docs
-- NOTE: Videos are NEVER stored in Supabase Storage (YouTube only).
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'public-media',
    'public-media',
    true,
    5242880, -- 5 MB max
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'private-receipts',
    'private-receipts',
    false,
    10485760, -- 10 MB max
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'public-documents',
    'public-documents',
    true,
    15728640, -- 15 MB max
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

-- public-media policies (public read; content/admin upload+update+delete)
CREATE POLICY "public_media_read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'public-media');

CREATE POLICY "public_media_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-media'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "public_media_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'public-media'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  )
  WITH CHECK (
    bucket_id = 'public-media'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'general_secretary', 'content_manager'])
  );

CREATE POLICY "public_media_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'public-media'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'content_manager'])
  );

-- private-receipts policies (strictly Finance + President + Super Admin)
CREATE POLICY "private_receipts_read"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-receipts'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer'])
  );

CREATE POLICY "private_receipts_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private-receipts'
    AND app_auth.has_any_role(ARRAY['super_admin', 'treasurer'])
  );

CREATE POLICY "private_receipts_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'private-receipts'
    AND app_auth.has_any_role(ARRAY['super_admin', 'treasurer'])
  )
  WITH CHECK (
    bucket_id = 'private-receipts'
    AND app_auth.has_any_role(ARRAY['super_admin', 'treasurer'])
  );

-- public-documents policies
CREATE POLICY "public_documents_read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'public-documents');

CREATE POLICY "public_documents_write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-documents'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary'])
  );

CREATE POLICY "public_documents_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'public-documents'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary'])
  )
  WITH CHECK (
    bucket_id = 'public-documents'
    AND app_auth.has_any_role(ARRAY['super_admin', 'president', 'treasurer', 'general_secretary'])
  );
