import React from "react";
import { FileDown, FileSpreadsheet } from "lucide-react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminReportsPage() {
  await requireAdminContext("reports:export");
  const supabase = await createServerSupabaseClient();
  const { data: projects } = supabase
    ? await supabase.from("projects").select("id, title_en").order("title_en")
    : { data: [] };

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Financial Reports & Exports</h1>
        <p className="text-sm text-ink-muted">
          Generate auditable PDF reports and download formula-safe CSV exports for authorized
          governance reviews. Every CSV export is logged in Admin Audit Logs.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>PDF Financial Reports</CardTitle>
            <CardDescription>
              Computed directly from verified ledger rows with opening & closing balances.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-between">
              <a href={`/api/reports/pdf?type=monthly&period=${currentMonth}`}>
                <span>Monthly Financial Report ({currentMonth})</span>
                <FileDown className="h-4 w-4 text-primary" />
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <a href={`/api/reports/pdf?type=ramadan&period=${currentYear}`}>
                <span>Ramadan Campaign Report ({currentYear})</span>
                <FileDown className="h-4 w-4 text-primary" />
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <a href={`/api/reports/pdf?type=annual&period=${currentYear}`}>
                <span>Annual Financial Report ({currentYear})</span>
                <FileDown className="h-4 w-4 text-primary" />
              </a>
            </Button>

            {(projects ?? []).length > 0 ? (
              <div className="pt-3 border-t border-line space-y-2">
                <div className="text-xs font-semibold text-ink-muted">Project-Specific PDFs</div>
                {(projects ?? []).map((p) => (
                  <Button key={p.id} asChild variant="ghost" size="sm" className="w-full justify-between">
                    <a href={`/api/reports/pdf?type=project&projectId=${p.id}`}>
                      <span className="truncate">{p.title_en}</span>
                      <FileDown className="h-3.5 w-3.5 text-primary" />
                    </a>
                  </Button>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Administrator CSV Exports</CardTitle>
            <CardDescription>
              Protected by server-side RBAC (`reports:export`) and audited on every download.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="secondary" className="w-full justify-between">
              <a href="/api/reports/csv?dataset=ledger">
                <span>Export Full Financial Ledger (.csv)</span>
                <FileSpreadsheet className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <a href="/api/reports/csv?dataset=donations">
                <span>Export Donations Register (.csv)</span>
                <FileSpreadsheet className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <a href="/api/reports/csv?dataset=expenses">
                <span>Export Expenses & Approvals (.csv)</span>
                <FileSpreadsheet className="h-4 w-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
