"use client";

import React, { useState, useTransition } from "react";
import { Plus, CheckCircle2, XCircle, FileText, Upload, Loader2, ShieldAlert } from "lucide-react";
import { approveExpenseAction, createExpenseAction } from "@/app/admin/actions";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import type { Expense, Project } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function ExpensesManager({
  expenses,
  projects,
  canWrite,
  canApprove,
  thresholdBdt,
}: {
  expenses: Expense[];
  projects: Pick<Project, "id" | "title_en">[];
  canWrite: boolean;
  canApprove: boolean;
  thresholdBdt: number;
}) {
  const [open, setOpen] = useState(false);
  const [receiptPath, setReceiptPath] = useState("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleReceiptUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "private-receipts");
      fd.append("folder", "expenses");
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setReceiptPath(data.storagePath);
      setFeedback({ ok: true, message: "Receipt uploaded to private storage." });
    } catch (err) {
      setFeedback({ ok: false, message: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const onCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (receiptPath) fd.set("receipt_storage_path", receiptPath);
    startTransition(async () => {
      const res = await createExpenseAction(fd);
      setFeedback(res);
      if (res.ok) {
        setReceiptPath("");
        setOpen(false);
      }
    });
  };

  const onApprove = (id: string, decision: "approved" | "rejected") => {
    startTransition(async () => {
      const res = await approveExpenseAction(id, decision);
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Expenses & Approvals</h1>
          <p className="text-sm text-ink-muted">
            Expenses ≥ {formatBDT(thresholdBdt)} require two distinct officer approvals before
            posting to the public ledger. Receipts are stored privately.
          </p>
        </div>
        {canWrite ? (
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Record Expense
          </Button>
        ) : null}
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
        <div tabIndex={0} role="region" aria-label="Expenses table" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Title & Purpose</th>
                <th className="px-4 py-3">Responsible</th>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Governance Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                    No expense records yet.
                  </td>
                </tr>
              ) : (
                expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      {formatDhakaDate(ex.expense_date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{ex.title}</div>
                      <div className="text-xs text-ink-muted">{ex.purpose}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {ex.responsible_person}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {ex.receipt_storage_path ? (
                        <a
                          href={`/api/uploads?path=${encodeURIComponent(ex.receipt_storage_path)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Receipt
                        </a>
                      ) : (
                        <span className="text-ink-muted">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant={
                            ex.verification_status === "verified"
                              ? "success"
                              : ex.verification_status === "rejected"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {ex.verification_status.replace(/_/g, " ")}
                        </Badge>
                        {ex.requires_two_person_approval ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-warning">
                            <ShieldAlert className="h-3 w-3" /> 2-person approval
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                      {formatBDT(ex.amount_bdt)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {canApprove &&
                      (ex.verification_status === "pending" ||
                        ex.verification_status === "awaiting_second_approval") ? (
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={isPending}
                            onClick={() => onApprove(ex.id, "approved")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {ex.verification_status === "awaiting_second_approval"
                              ? "2nd Approve"
                              : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => onApprove(ex.id, "rejected")}
                          >
                            <XCircle className="h-3.5 w-3.5 text-danger" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-ink-muted">Finalized</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Record New Expense">
        <form onSubmit={onCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Expense Title *</label>
              <Input name="title" required placeholder="e.g., Ramadan Food Packs Purchase" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Amount (BDT) *</label>
              <Input name="amount_bdt" type="number" step="0.01" min="1" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Date *</label>
              <Input
                name="expense_date"
                type="date"
                required
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Responsible Person *</label>
              <Input name="responsible_person" required />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Related Project</label>
            <Select name="project_id" defaultValue="">
              <option value="">General Community Fund</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title_en}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Purpose / Breakdown *</label>
            <Textarea name="purpose" required />
          </div>

          <div className="rounded-xl border border-dashed border-line-strong bg-page p-4">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
              <Upload className="h-4 w-4 text-primary" />
              Upload Receipt / Invoice (Private Storage, JPEG/PNG/PDF, max 10MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleReceiptUpload(e.target.files?.[0])}
              className="text-xs"
            />
            {uploading ? (
              <p className="mt-2 text-xs text-primary">Uploading receipt...</p>
            ) : receiptPath ? (
              <p className="mt-2 font-mono text-xs text-success">Uploaded: {receiptPath}</p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || uploading}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Expense
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
