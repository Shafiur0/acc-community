import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DonationsManager } from "@/components/admin/donations-manager";
import type { Donation, Project } from "@/types/database";

export default async function AdminDonationsPage() {
  const ctx = await requireAdminContext("finance:read");
  const supabase = await createServerSupabaseClient();

  const [donRes, projRes] = supabase
    ? await Promise.all([
        supabase.from("donations").select("*").order("donation_date", { ascending: false }).limit(100),
        supabase.from("projects").select("id, title_en").order("title_en"),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <DonationsManager
      donations={(donRes.data ?? []) as Donation[]}
      projects={(projRes.data ?? []) as Pick<Project, "id" | "title_en">[]}
      canWrite={hasPermission(ctx.roles, "finance:write")}
    />
  );
}
