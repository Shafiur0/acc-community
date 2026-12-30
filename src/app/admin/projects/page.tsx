import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ProjectsManager } from "@/components/admin/projects-manager";
import type { Project } from "@/types/database";

export default async function AdminProjectsPage() {
  await requireAdminContext("projects:read");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("projects").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return <ProjectsManager projects={(data ?? []) as Project[]} />;
}
