import React from "react";
import { Lock } from "lucide-react";
import { requireAdminContext } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDhakaDate } from "@/lib/utils/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AuditLogRecord } from "@/types/database";

export default async function AdminAuditLogsPage() {
  await requireAdminContext("audit:read");
  const supabase = await createServerSupabaseClient();
  const { data } = supabase
    ? await supabase
        .from("admin_audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150)
    : { data: [] };

  const logs = (data ?? []) as AuditLogRecord[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">Immutable Audit Logs</h1>
        <p className="text-sm text-ink-muted">
          Chronological, append-only history of administrative actions, financial verifications,
          uploads, and data exports.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-surface-tint/60 px-4 py-3 text-xs text-forest">
        <Lock className="h-4 w-4 shrink-0 text-primary" />
        <span>Protected by PostgreSQL trigger (`trg_prevent_audit_mutation`) against deletion or tampering.</span>
      </div>

      <Card className="overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Admin audit logs" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Timestamp (Dhaka)</th>
                <th className="px-4 py-3">Actor & Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                    No administrative audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-secondary">
                      {formatDhakaDate(log.created_at, "en", true)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-medium text-ink">{log.actor_email || "System"}</div>
                      <div className="text-ink-muted">{log.actor_role || "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="primary">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-ink">{log.entity_type}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {log.entity_id || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
