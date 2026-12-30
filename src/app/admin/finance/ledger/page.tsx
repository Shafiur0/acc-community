import React from "react";
import { requireAdminContext } from "@/lib/auth/session";
import { hasPermission } from "@/lib/permissions/rbac";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { LedgerManager } from "@/components/admin/ledger-manager";
import type { FinancialTransaction } from "@/types/database";

export default async function AdminLedgerPage() {
  const ctx = await requireAdminContext("finance:read");
  const supabase = await createServerSupabaseClient();

  const { data } = supabase
    ? await supabase
        .from("financial_transactions")
        .select("*")
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(150)
    : { data: [] };

  return (
    <LedgerManager
      transactions={(data ?? []) as FinancialTransaction[]}
      canWrite={hasPermission(ctx.roles, "finance:write")}
    />
  );
}
