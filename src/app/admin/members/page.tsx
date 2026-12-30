import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MembersManager } from "@/components/admin/members-manager";
import type { AdminMember } from "@/types/database";

export default async function AdminMembersPage() {
  const ctx = await requireAdminContext("members:read");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase.from("members").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return (
    <MembersManager
      members={(data ?? []) as AdminMember[]}
      title="Members Directory Management"
      subtitle="Manage community members. Private phone and email fields are never exposed publicly."
      canWrite={hasPermission(ctx.roles, "members:write")}
    />
  );
}
