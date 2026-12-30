import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import {
  getPrimaryRole,
  hasPermission,
  type AdminPermission,
} from "@/lib/permissions/rbac";
import type { Profile, RoleCode } from "@/types/database";

export interface AuthenticatedAdminContext {
  userId: string;
  email: string;
  profile: Profile | null;
  roles: RoleCode[];
  primaryRole: RoleCode;
}

export async function getCurrentUserContext(): Promise<AuthenticatedAdminContext | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("member_roles")
      .select("roles(code)")
      .eq("profile_id", user.id),
  ]);

  const roles: RoleCode[] = [];
  if (Array.isArray(roleRows)) {
    for (const row of roleRows) {
      const roleObj = (row as { roles?: { code?: RoleCode } | { code?: RoleCode }[] | null }).roles;
      if (Array.isArray(roleObj)) {
        for (const r of roleObj) {
          if (r?.code) roles.push(r.code);
        }
      } else if (roleObj?.code) {
        roles.push(roleObj.code);
      }
    }
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: (profile as Profile | null) ?? null,
    roles,
    primaryRole: getPrimaryRole(roles),
  };
}

export async function requireAdminContext(
  permission: AdminPermission = "admin:access"
): Promise<AuthenticatedAdminContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect("/auth/login");
  }
  if (!hasPermission(ctx.roles, permission)) {
    redirect("/admin/dashboard?error=unauthorized");
  }
  return ctx;
}

export async function assertServerActionPermission(
  permission: AdminPermission
): Promise<AuthenticatedAdminContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    throw new Error("Authentication required. Please sign in.");
  }
  if (!hasPermission(ctx.roles, permission)) {
    throw new Error("You do not have permission to perform this action.");
  }
  return ctx;
}

export async function recordAuditLog(params: {
  actor: AuthenticatedAdminContext;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const client = createServiceRoleClient() ?? (await createServerSupabaseClient());
  if (!client) return;

  await client.from("admin_audit_logs").insert({
    actor_id: params.actor.userId,
    actor_email: params.actor.email,
    actor_role: params.actor.primaryRole,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    old_values: params.oldValues ?? null,
    new_values: params.newValues ?? null,
    metadata: params.metadata ?? {},
  });
}
