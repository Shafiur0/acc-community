import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

// Run auth session checks ONLY on /admin routes so public pages stay 100% CDN/ISR cacheable
export const config = {
  matcher: ["/admin/:path*"],
};
