import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client for strictly authorized server-side operations
 * (e.g., audit logging, aggregated verified contributor counts without exposing donor PII).
 * NEVER import this module in any client component.
 */
export function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || url.includes("your-project-ref")) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
