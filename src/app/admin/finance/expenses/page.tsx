import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ExpensesManager } from "@/components/admin/expenses-manager";
import type { Expense, Project } from "@/types/database";

export default async function AdminExpensesPage() {
  const ctx = await requireAdminContext("finance:read");
  const supabase = await createServerSupabaseClient();

  const [exRes, projRes] = supabase
    ? await Promise.all([
        supabase.from("expenses").select("*").order("expense_date", { ascending: false }).limit(100),
        supabase.from("projects").select("id, title_en").order("title_en"),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <ExpensesManager
      expenses={(exRes.data ?? []) as Expense[]}
      projects={(projRes.data ?? []) as Pick<Project, "id" | "title_en">[]}
      canWrite={hasPermission(ctx.roles, "finance:write")}
      canApprove={hasPermission(ctx.roles, "finance:approve_high_value")}
      thresholdBdt={Number(process.env.HIGH_VALUE_EXPENSE_THRESHOLD_BDT) || 10000}
    />
  );
}
