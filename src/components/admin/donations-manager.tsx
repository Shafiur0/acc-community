"use client";

import React, { useState, useTransition } from "react";
import { Plus, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { createDonationAction, verifyDonationAction } from "@/app/admin/actions";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import type { Donation, Project } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function DonationsManager({
  donations,
  projects,
  canWrite,
}: {
  donations: Donation[];
  projects: Pick<Project, "id" | "title_en">[];
  canWrite: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createDonationAction(fd);
      setFeedback(res);
      if (res.ok) setOpen(false);
    });
  };

  const onVerify = (id: string, decision: "verified" | "rejected") => {
    startTransition(async () => {
      const res = await verifyDonationAction(id, decision);
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Donations Management</h1>
          <p className="text-sm text-ink-muted">
            Record contributions and verify them to post to the append-only public ledger.
          </p>
        </div>
        {canWrite ? (
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Record Donation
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
        <div tabIndex={0} role="region" aria-label="Donations table" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Method & Ref (Private)</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {donations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-muted">
                    No donation records yet.
                  </td>
                </tr>
              ) : (
                donations.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      {formatDhakaDate(d.donation_date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {d.donor_name}
                        {d.is_anonymous ? (
                          <span className="ml-1.5 text-xs text-ink-muted">(Anonymous)</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="uppercase font-medium">{d.donation_method}</span>
                      {d.transaction_reference ? (
                        <div className="font-mono text-[11px] text-ink-muted">
                          Ref: {d.transaction_reference}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {d.visibility_preference}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          d.verification_status === "verified"
                            ? "success"
                            : d.verification_status === "rejected"
                            ? "danger"
                            : "warning"
                        }
                      >
                        {d.verification_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-success">
                      {formatBDT(d.amount_bdt)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {canWrite && d.verification_status === "pending" ? (
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={isPending}
                            onClick={() => onVerify(d.id, "verified")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify & Post
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => onVerify(d.id, "rejected")}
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

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Record Manual Donation">
        <form onSubmit={onCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Donor Name *</label>
              <Input name="donor_name" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Amount (BDT) *</label>
              <Input name="amount_bdt" type="number" step="0.01" min="1" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Donation Date *</label>
              <Input
                name="donation_date"
                type="date"
                required
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Method *</label>
              <Select name="donation_method" defaultValue="bkash">
                <option value="cash">Cash</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="other">Other</option>
              </Select>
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
              <label className="mb-1 block text-xs font-medium">
                Transaction Reference (Private)
              </label>
              <Input name="transaction_reference" placeholder="TrxID / Receipt #" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Public Visibility</label>
            <Select name="visibility_preference" defaultValue="public_anonymous">
              <option value="public_anonymous">Public as Anonymous</option>
              <option value="public_named">Public Named (requires consent + approval)</option>
              <option value="private">Private (totals only)</option>
            </Select>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="is_anonymous" className="accent-primary" />
              Anonymous donor
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="donor_consent_public" className="accent-primary" />
              Donor consented to public name
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="org_approved_public" defaultChecked className="accent-primary" />
              Org approved for public list
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Internal Notes</label>
            <Textarea name="notes" />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Donation
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
