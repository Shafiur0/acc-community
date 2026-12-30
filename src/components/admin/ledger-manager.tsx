"use client";

import React, { useState, useTransition } from "react";
import { RotateCcw, Lock, Loader2 } from "lucide-react";
import { createLedgerAdjustmentAction } from "@/app/admin/actions";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import type { FinancialTransaction } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function LedgerManager({
  transactions,
  canWrite,
}: {
  transactions: FinancialTransaction[];
  canWrite: boolean;
}) {
  const [targetTx, setTargetTx] = useState<FinancialTransaction | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createLedgerAdjustmentAction(fd);
      setFeedback(res);
      if (res.ok) setTargetTx(null);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">Append-Only Financial Ledger</h1>
        <p className="text-sm text-ink-muted">
          Database triggers forbid UPDATE or DELETE on ledger rows. Corrections must be posted
          as a reversal or adjustment referencing the original transaction.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-surface-tint/60 px-4 py-3 text-xs text-forest">
        <Lock className="h-4 w-4 shrink-0 text-primary" />
        <span>Immutability enforced at PostgreSQL trigger level (`trg_prevent_ledger_update`).</span>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-success/30 bg-success/10 text-success"
              : "border-danger/30 bg-danger/10 text-danger"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Append-only ledger" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Transaction Code</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Correction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    No ledger transactions posted yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                      {tx.transaction_code}
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      {formatDhakaDate(tx.transaction_date)}
                    </td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3 max-w-md text-ink">
                      {tx.description}
                      {tx.original_transaction_id ? (
                        <div className="font-mono text-[10px] text-ink-muted">
                          Refers to: {tx.original_transaction_id}
                        </div>
                      ) : null}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${
                        tx.direction === "credit" ? "text-success" : "text-ink"
                      }`}
                    >
                      {tx.direction === "credit" ? "+" : "-"}
                      {formatBDT(tx.amount_bdt)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {canWrite ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setTargetTx(tx)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Adjust / Reverse
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ModalDialog
        open={Boolean(targetTx)}
        onClose={() => setTargetTx(null)}
        title="Post Append-Only Adjustment or Reversal"
        description={
          targetTx
            ? `Referencing original transaction ${targetTx.transaction_code} (${formatBDT(targetTx.amount_bdt)})`
            : undefined
        }
      >
        {targetTx ? (
          <form onSubmit={onSubmit} className="space-y-4">
            <input type="hidden" name="original_transaction_id" value={targetTx.id} />
            <input type="hidden" name="project_id" value={targetTx.project_id || ""} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Entry Type *</label>
                <Select name="transaction_type" defaultValue="reversal">
                  <option value="reversal">Reversal</option>
                  <option value="adjustment">Adjustment</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Direction *</label>
                <Select
                  name="direction"
                  defaultValue={targetTx.direction === "credit" ? "debit" : "credit"}
                >
                  <option value="credit">Credit (+)</option>
                  <option value="debit">Debit (-)</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Amount (BDT) *</label>
                <Input
                  name="amount_bdt"
                  type="number"
                  step="0.01"
                  min="0.01"
                  defaultValue={targetTx.amount_bdt}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Effective Date *</label>
                <Input
                  name="transaction_date"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Audit Reason *</label>
              <Textarea
                name="description"
                required
                minLength={10}
                placeholder="Explain clearly why this adjustment or reversal is being recorded..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setTargetTx(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Post Ledger Entry
              </Button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
