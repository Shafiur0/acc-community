import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { GalleryManager } from "@/components/admin/gallery-manager";
import type { GalleryAlbum, GalleryImage, Project } from "@/types/database";

export default async function AdminGalleryPage() {
  await requireAdminContext("gallery:write");
  const supabase = await createServerSupabaseClient();

  const [albRes, imgRes, projRes] = supabase
    ? await Promise.all([
        supabase.from("gallery_albums").select("*").order("album_year", { ascending: false }),
        supabase.from("gallery_images").select("*").order("created_at", { ascending: false }).limit(60),
        supabase.from("projects").select("id, title_en").order("title_en"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <GalleryManager
      albums={(albRes.data ?? []) as GalleryAlbum[]}
      images={(imgRes.data ?? []) as GalleryImage[]}
      projects={(projRes.data ?? []) as Pick<Project, "id" | "title_en">[]}
    />
  );
}
