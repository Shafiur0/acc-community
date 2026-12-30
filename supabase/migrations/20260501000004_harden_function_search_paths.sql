-- Harden trigger functions with explicit immutable search_path per Supabase Security Advisor
ALTER FUNCTION app_auth.prevent_ledger_mutation() SET search_path = '';
ALTER FUNCTION app_auth.prevent_audit_mutation() SET search_path = '';
ALTER FUNCTION app_auth.set_updated_at() SET search_path = '';
