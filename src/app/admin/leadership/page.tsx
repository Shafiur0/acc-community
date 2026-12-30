import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MembersManager } from "@/components/admin/members-manager";
import type { AdminMember } from "@/types/database";

export default async function AdminLeadershipPage() {
  const ctx = await requireAdminContext("leadership:write");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("members")
        .select("*")
        .eq("is_leadership", true)
        .order("leadership_rank", { ascending: true })
    : { data: [] };

  return (
    <MembersManager
      members={(data ?? []) as AdminMember[]}
      title="Leadership & Committee Management"
      subtitle="Manage Executive Leadership and Committee appointments, ranks, terms, and biographies."
      leadershipOnly
      canWrite={hasPermission(ctx.roles, "leadership:write")}
    />
  );
}
