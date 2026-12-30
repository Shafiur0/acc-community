"use client";

import React, { useState, useTransition } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { createVideoAction, deleteVideoAction } from "@/app/admin/actions";
import { formatDhakaDate } from "@/lib/utils/format";
import type { Project, VideoRecord } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function VideosManager({
  videos,
  projects,
}: {
  videos: VideoRecord[];
  projects: Pick<Project, "id" | "title_en">[];
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">YouTube Videos Management</h1>
          <p className="text-sm text-ink-muted">
            Videos are hosted exclusively on YouTube—only metadata and video IDs are stored in
            Supabase.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add YouTube Video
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
        <div tabIndex={0} role="region" aria-label="Videos table" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">YouTube ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {videos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                    No YouTube videos added yet.
                  </td>
                </tr>
              ) : (
                videos.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3 font-medium text-ink">{v.title_en}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {v.youtube_video_id}
                    </td>
                    <td className="px-4 py-3 text-xs">{formatDhakaDate(v.published_date)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={v.status === "published" ? "success" : "default"}>
                        {v.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete video"
                        className="text-danger hover:bg-danger/10"
                        onClick={() =>
                          startTransition(async () => {
                            setFeedback(await deleteVideoAction(v.id));
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Add YouTube Video">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              const res = await createVideoAction(fd);
              setFeedback(res);
              if (res.ok) setOpen(false);
            });
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-medium">YouTube URL or Video ID *</label>
            <Input
              name="youtube_input"
              required
              placeholder="https://www.youtube.com/watch?v=... or 11-char ID"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Title (EN) *</label>
              <Input name="title_en" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Title (BN)</label>
              <Input name="title_bn" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Published Date</label>
              <Input
                name="published_date"
                type="date"
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Associated Project</label>
              <Select name="project_id" defaultValue="">
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select name="status" defaultValue="published">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Display Order</label>
              <Input name="display_order" type="number" defaultValue={0} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description (EN)</label>
            <Textarea name="description_en" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Video
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
