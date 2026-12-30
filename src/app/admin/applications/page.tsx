import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ApplicationsManager } from "@/components/admin/applications-manager";
import type { VolunteerApplication } from "@/types/database";

export default async function AdminApplicationsPage() {
  await requireAdminContext("applications:review");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("volunteer_applications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  return <ApplicationsManager applications={(data ?? []) as VolunteerApplication[]} />;
}
