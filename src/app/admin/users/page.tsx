import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { UsersManager } from "@/components/admin/users-manager";
import type { Profile, RoleRecord } from "@/types/database";

export default async function AdminUsersPage() {
  await requireAdminContext("users:manage");
  const supabase = await createServerSupabaseClient();

  const [profilesRes, rolesRes, mrRes] = supabase
    ? await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("roles").select("*").order("priority", { ascending: true }),
        supabase.from("member_roles").select("profile_id, roles(code)"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  const roleMap = new Map<string, string[]>();
  for (const row of mrRes.data ?? []) {
    const pid = row.profile_id as string;
    const roleObj = (row as { roles?: { code?: string } | { code?: string }[] | null }).roles;
    const list = roleMap.get(pid) ?? [];
    if (Array.isArray(roleObj)) {
      roleObj.forEach((r) => r?.code && list.push(r.code));
    } else if (roleObj?.code) {
      list.push(roleObj.code);
    }
    roleMap.set(pid, list);
  }

  const users = ((profilesRes.data ?? []) as Profile[]).map((p) => ({
    ...p,
    assignedRoles: roleMap.get(p.id) ?? [],
  }));

  return <UsersManager users={users} roles={(rolesRes.data ?? []) as RoleRecord[]} />;
}
