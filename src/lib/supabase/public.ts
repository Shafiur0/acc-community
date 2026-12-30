import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-free read-only anon Supabase client for public pages.
 * Keeping cookies() out of public Server Components allows Next.js ISR & Vercel Edge CDN caching.
 */
export function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("your-project-ref")) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
