import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AnnouncementsManager } from "@/components/admin/announcements-manager";
import type { AnnouncementRecord } from "@/types/database";

export default async function AdminAnnouncementsPage() {
  await requireAdminContext("announcements:write");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("announcements").select("*").order("publish_date", { ascending: false })
    : { data: [] };

  return <AnnouncementsManager announcements={(data ?? []) as AnnouncementRecord[]} />;
}
