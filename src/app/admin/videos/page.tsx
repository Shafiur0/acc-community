import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { VideosManager } from "@/components/admin/videos-manager";
import type { Project, VideoRecord } from "@/types/database";

export default async function AdminVideosPage() {
  await requireAdminContext("videos:write");
  const supabase = await createServerSupabaseClient();

  const [vidRes, projRes] = supabase
    ? await Promise.all([
        supabase.from("videos").select("*").order("display_order", { ascending: true }),
        supabase.from("projects").select("id, title_en").order("title_en"),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <VideosManager
      videos={(vidRes.data ?? []) as VideoRecord[]}
      projects={(projRes.data ?? []) as Pick<Project, "id" | "title_en">[]}
    />
  );
}
