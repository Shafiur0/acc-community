import React from "react";
import Link from "next/link";
import {
  FolderKanban,
  Users,
  Wallet,
  Receipt,
  UserPlus,
  History,
  ArrowRight,
  Scale,
} from "lucide-react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { computeFinancialSummary } from "@/lib/finance/calculations";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AuditLogRecord, FinancialTransaction } from "@/types/database";

export default async function AdminDashboardPage() {
  await requireAdminContext("admin:access");
  const supabase = await createServerSupabaseClient();

  let totalProjects = 0;
  let activeProjects = 0;
  let totalMembers = 0;
  let activeVolunteers = 0;
  let pendingApplications = 0;
  let recentTransactions: FinancialTransaction[] = [];
  let recentAuditLogs: AuditLogRecord[] = [];
  let allTx: FinancialTransaction[] = [];

  if (supabase) {
    const [
      projRes,
      memRes,
      appsRes,
      txRes,
      auditRes,
    ] = await Promise.all([
      supabase.from("projects").select("id, status"),
      supabase.from("members").select("id, status"),
      supabase
        .from("volunteer_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("financial_transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("admin_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    const projects = projRes.data ?? [];
    totalProjects = projects.length;
    activeProjects = projects.filter((p) => p.status === "ongoing").length;

    const members = memRes.data ?? [];
    totalMembers = members.length;
    activeVolunteers = members.filter((m) => m.status === "active").length;

    pendingApplications = appsRes.count ?? 0;
    allTx = (txRes.data ?? []) as FinancialTransaction[];
    recentTransactions = allTx.slice(0, 6);
    recentAuditLogs = (auditRes.data ?? []) as AuditLogRecord[];
  }

  const fin = computeFinancialSummary(allTx, 0);

  const kpis = [
    { label: "Total Projects", value: String(totalProjects), sub: `${activeProjects} ongoing`, icon: FolderKanban, href: "/admin/projects" },
    { label: "Members / Volunteers", value: String(totalMembers), sub: `${activeVolunteers} active`, icon: Users, href: "/admin/members" },
    { label: "Verified Donations", value: formatBDT(fin.totalDonationsBdt), sub: "Ledger credits", icon: Wallet, href: "/admin/finance/donations" },
    { label: "Verified Expenses", value: formatBDT(fin.totalExpensesBdt), sub: "Ledger debits", icon: Receipt, href: "/admin/finance/expenses" },
    { label: "Available Balance", value: formatBDT(fin.availableBalanceBdt), sub: "Net fund balance", icon: Scale, href: "/admin/finance/ledger" },
    { label: "Pending Applications", value: String(pendingApplications), sub: "Awaiting review", icon: UserPlus, href: "/admin/applications" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Dashboard Overview</h1>
        <p className="text-sm text-ink-muted">
          Live operational snapshot across ACC Community projects, members, and verified finances.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href}>
              <Card className="p-5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">{item.label}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-tint text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl font-extrabold text-ink">{item.value}</div>
                <div className="mt-1 text-xs text-ink-muted">{item.sub}</div>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Ledger Transactions</CardTitle>
            <Link
              href="/admin/finance/ledger"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View Ledger <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-ink-muted">No ledger transactions yet.</p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {recentTransactions.map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-ink">{tx.description}</div>
                      <div className="text-xs text-ink-muted">
                        <span className="font-mono">{tx.transaction_code}</span> ·{" "}
                        {formatDhakaDate(tx.transaction_date)}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-semibold ${
                        tx.direction === "credit" ? "text-success" : "text-ink"
                      }`}
                    >
                      {tx.direction === "credit" ? "+" : "-"}
                      {formatBDT(tx.amount_bdt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent Admin Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary" />
              Recent Administrative Activity
            </CardTitle>
            <Link
              href="/admin/audit-logs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Full Audit Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentAuditLogs.length === 0 ? (
              <p className="text-sm text-ink-muted">No audit activity recorded yet.</p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {recentAuditLogs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="default">{log.action}</Badge>
                        <span className="truncate text-xs text-ink-secondary">
                          {log.entity_type}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-xs text-ink-muted">
                        {log.actor_email || "System"} · {formatDhakaDate(log.created_at, "en", true)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
