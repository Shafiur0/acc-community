"use client";

import React, { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { saveProjectAction, deleteProjectAction } from "@/app/admin/actions";
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { formatBDT } from "@/lib/utils/format";
import type { Project, ProjectCategory, ProjectStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function ProjectsManager({ projects }: { projects: Project[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const openCreate = () => {
    setEditing(null);
    setFeedback(null);
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setFeedback(null);
    setModalOpen(true);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await saveProjectAction(formData);
      setFeedback(res);
      if (res.ok) setModalOpen(false);
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this project? Linked ledger entries will prevent deletion if referenced.")) {
      return;
    }
    startTransition(async () => {
      const res = await deleteProjectAction(id);
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Projects Management</h1>
          <p className="text-sm text-ink-muted">
            Create, publish, and track social welfare initiatives in English and Bangla.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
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
        <div tabIndex={0} role="region" aria-label="Projects table" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    No projects created yet. Click &ldquo;New Project&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{p.title_en}</div>
                      <div className="text-xs text-ink-muted">/{p.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {PROJECT_CATEGORIES[p.category].en}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          p.status === "completed"
                            ? "success"
                            : p.status === "ongoing"
                            ? "gold"
                            : "default"
                        }
                      >
                        {PROJECT_STATUS_LABELS[p.status].en}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {formatBDT(p.budget_bdt)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.is_published ? "primary" : "default"}>
                        {p.is_published ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <Button size="icon" variant="outline" onClick={() => openEdit(p)} aria-label="Edit project">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onDelete(p.id)}
                          aria-label="Delete project"
                          className="text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Project" : "Create New Project"}
      >
        <form key={editing?.id || "new"} onSubmit={onSubmit} className="space-y-4">
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Title (English) *</label>
              <Input name="title_en" required defaultValue={editing?.title_en || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Title (Bangla)</label>
              <Input name="title_bn" defaultValue={editing?.title_bn || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">URL Slug</label>
              <Input name="slug" placeholder="auto-generated-if-empty" defaultValue={editing?.slug || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Category *</label>
              <Select name="category" defaultValue={editing?.category || "ramadan_food_distribution"}>
                {(Object.keys(PROJECT_CATEGORIES) as ProjectCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {PROJECT_CATEGORIES[k].en}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status *</label>
              <Select name="status" defaultValue={editing?.status || "planned"}>
                {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {PROJECT_STATUS_LABELS[k].en}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Planned Budget (BDT)</label>
              <Input name="budget_bdt" type="number" step="0.01" min="0" defaultValue={editing?.budget_bdt ?? 0} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Start Date</label>
              <Input name="start_date" type="date" defaultValue={editing?.start_date || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">End Date</label>
              <Input name="end_date" type="date" defaultValue={editing?.end_date || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Location (EN)</label>
              <Input name="location" defaultValue={editing?.location || ""} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Verified Beneficiaries Count</label>
              <Input
                name="beneficiaries_count"
                type="number"
                min="0"
                defaultValue={editing?.beneficiaries_count ?? ""}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Featured Image URL</label>
            <Input name="featured_image_url" type="url" defaultValue={editing?.featured_image_url || ""} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Short Summary (EN) *</label>
            <Textarea name="summary_en" required defaultValue={editing?.summary_en || ""} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Full Description (EN) *</label>
            <Textarea name="description_en" required defaultValue={editing?.description_en || ""} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Full Description (BN)</label>
            <Textarea name="description_bn" defaultValue={editing?.description_bn || ""} />
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="beneficiaries_verified"
                defaultChecked={editing?.beneficiaries_verified ?? false}
                className="accent-primary"
              />
              Beneficiaries count verified
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_featured"
                defaultChecked={editing?.is_featured ?? false}
                className="accent-primary"
              />
              Featured on Homepage
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_published"
                defaultChecked={editing?.is_published ?? false}
                className="accent-primary"
              />
              Published publicly
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? "Save Changes" : "Create Project"}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
