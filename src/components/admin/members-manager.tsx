"use client";

import React, { useState, useTransition } from "react";
import { Plus, Pencil, Loader2 } from "lucide-react";
import { saveMemberAction } from "@/app/admin/actions";
import type { AdminMember } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function MembersManager({
  members,
  title,
  subtitle,
  leadershipOnly = false,
  canWrite,
}: {
  members: AdminMember[];
  title: string;
  subtitle: string;
  leadershipOnly?: boolean;
  canWrite: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMember | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveMemberAction(fd);
      setFeedback(res);
      if (res.ok) setOpen(false);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          <p className="text-sm text-ink-muted">{subtitle}</p>
        </div>
        {canWrite ? (
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            {leadershipOnly ? "Add Leader" : "Add Member"}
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
        <div tabIndex={0} role="region" aria-label={title} className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Name & ID</th>
                <th className="px-4 py-3">Role / Designation</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Private Contact</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    No records yet.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{m.full_name}</div>
                      <div className="font-mono text-xs text-ink-muted">
                        {m.membership_id || "No ID"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {m.leadership_designation || m.current_role}
                      </div>
                      {m.leadership_term ? (
                        <div className="text-xs text-ink-muted">{m.leadership_term}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">
                      {m.is_leadership ? (
                        <Badge variant="gold">
                          {m.leadership_tier} (#{m.leadership_rank})
                        </Badge>
                      ) : (
                        <span className="text-ink-muted">Member</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={m.status === "active" ? "success" : "default"}>
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      <div>{m.email || "—"}</div>
                      <div>{m.phone || "—"}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canWrite ? (
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => {
                            setEditing(m);
                            setOpen(true);
                          }}
                          aria-label="Edit member"
                        >
                          <Pencil className="h-4 w-4" />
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
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit Member / Leader" : "Add Member / Leader"}
      >
        <form key={editing?.id || "new"} onSubmit={onSubmit} className="space-y-4">
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Full Name (EN) *</label>
              <Input name="full_name" required defaultValue={editing?.full_name || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Full Name (BN)</label>
              <Input name="full_name_bn" defaultValue={editing?.full_name_bn || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Membership ID</label>
              <Input name="membership_id" placeholder="ACC-2026-001" defaultValue={editing?.membership_id || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select name="status" defaultValue={editing?.status || "active"}>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
                <option value="alumni">Alumni</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Current Role</label>
              <Input name="current_role" defaultValue={editing?.current_role || "Volunteer"} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <Input name="membership_category" defaultValue={editing?.membership_category || "General Member"} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Joining Date</label>
              <Input
                name="joining_date"
                type="date"
                defaultValue={editing?.joining_date || new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Avatar URL</label>
              <Input name="avatar_url" type="url" defaultValue={editing?.avatar_url || ""} />
            </div>
          </div>

          {/* Leadership Section */}
          <div className="rounded-xl border border-line bg-page p-4 space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                name="is_leadership"
                defaultChecked={editing?.is_leadership ?? leadershipOnly}
                className="accent-primary"
              />
              Display on Leadership Page
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Leadership Tier</label>
                <Select
                  name="leadership_tier"
                  defaultValue={editing?.leadership_tier || (leadershipOnly ? "executive" : "none")}
                >
                  <option value="none">None</option>
                  <option value="executive">Executive Leadership</option>
                  <option value="committee">Committee Member</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Display Order Rank</label>
                <Input name="leadership_rank" type="number" defaultValue={editing?.leadership_rank ?? 10} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Designation (EN)</label>
                <Input
                  name="leadership_designation"
                  placeholder="President / Treasurer / General Secretary"
                  defaultValue={editing?.leadership_designation || ""}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Term / Tenure</label>
                <Input name="leadership_term" placeholder="2025–2026" defaultValue={editing?.leadership_term || ""} />
              </div>
            </div>
          </div>

          {/* Private Admin-Only Contact Info */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Email (Private)</label>
              <Input name="email" type="email" defaultValue={editing?.email || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Phone (Private)</label>
              <Input name="phone" defaultValue={editing?.phone || ""} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Short Biography (EN)</label>
            <Textarea name="bio_en" defaultValue={editing?.bio_en || ""} />
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_public_directory"
                defaultChecked={editing?.is_public_directory ?? true}
                className="accent-primary"
              />
              Show in Public Directory
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="show_membership_id_public"
                defaultChecked={editing?.show_membership_id_public ?? false}
                className="accent-primary"
              />
              Approve Membership ID for Public Display
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Record
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
