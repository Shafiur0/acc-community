"use client";

import React, { useMemo, useState } from "react";
import { Search, FileSpreadsheet } from "lucide-react";
import type { FinancialTransaction, Project } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { formatBDT, formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export function TransparencyLedgerTable({
  transactions,
  projects,
}: {
  transactions: FinancialTransaction[];
  projects: Pick<Project, "id" | "slug" | "title_en" | "title_bn">[];
}) {
  const { locale, dict } = useLocale();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.transaction_type !== typeFilter) return false;
      if (projectFilter !== "all" && tx.project_id !== projectFilter) return false;
      if (!q) return true;
      return (
        tx.transaction_code.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q)
      );
    });
  }, [transactions, query, typeFilter, projectFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={
              locale === "bn"
                ? "লেনদেন কোড বা বিবরণ খুঁজুন..."
                : "Search transaction ID or description..."
            }
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by transaction type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">{locale === "bn" ? "সকল ধরন" : "All Types"}</option>
            <option value="donation">{locale === "bn" ? "অনুদান" : "Donation"}</option>
            <option value="expense">{locale === "bn" ? "ব্যয়" : "Expense"}</option>
            <option value="adjustment">{locale === "bn" ? "সমন্বয়" : "Adjustment"}</option>
            <option value="reversal">{locale === "bn" ? "রিভার্সাল" : "Reversal"}</option>
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by project"
            value={projectFilter}
            onChange={(e) => {
              setProjectFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">{locale === "bn" ? "সকল প্রকল্প" : "All Projects"}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {pickLocale(locale, p.title_en, p.title_bn)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {paged.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title={dict.common.noData}
          description={dict.transparency.noTransactions}
        />
      ) : (
        <>
          <div
            tabIndex={0}
            role="region"
            aria-label="Published financial transaction ledger"
            className="table-scroll-region rounded-xl border border-line"
          >
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">{dict.common.date}</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">{dict.common.project}</th>
                  <th className="px-4 py-3 text-right font-semibold">{dict.common.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                {paged.map((tx) => {
                  const proj = tx.project_id ? projectMap.get(tx.project_id) : undefined;
                  return (
                    <tr key={tx.id} className="hover:bg-surface-subtle/50">
                      <td className="px-4 py-3 font-mono text-xs text-ink-muted whitespace-nowrap">
                        {tx.transaction_code}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-secondary">
                        {formatDhakaDate(tx.transaction_date, locale)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge
                          variant={
                            tx.transaction_type === "donation"
                              ? "success"
                              : tx.transaction_type === "expense"
                              ? "warning"
                              : "default"
                          }
                        >
                          {tx.transaction_type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-ink max-w-md">{tx.description}</td>
                      <td className="px-4 py-3 text-xs text-ink-secondary whitespace-nowrap">
                        {proj
                          ? pickLocale(locale, proj.title_en, proj.title_bn)
                          : locale === "bn"
                          ? "সাধারণ তহবিল"
                          : "General Fund"}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${
                          tx.direction === "credit" ? "text-success" : "text-ink"
                        }`}
                      >
                        {tx.direction === "credit" ? "+" : "-"}
                        {formatBDT(tx.amount_bdt, locale)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>
                Page {page} of {totalPages} ({filtered.length} entries)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-ink disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
