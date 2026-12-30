"use client";

import React, { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createAnnouncementAction } from "@/app/admin/actions";
import { formatDhakaDate } from "@/lib/utils/format";
import type { AnnouncementRecord } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function AnnouncementsManager({
  announcements,
}: {
  announcements: AnnouncementRecord[];
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Announcements</h1>
          <p className="text-sm text-ink-muted">
            Publish time-bound notices and featured community banners.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          New Announcement
        </Button>
      </div>

      {feedback ? (
        <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
          {feedback.message}
        </div>
      ) : null}

      <div className="space-y-3">
        {announcements.length === 0 ? (
          <Card className="p-8 text-center text-sm text-ink-muted">No announcements yet.</Card>
        ) : (
          announcements.map((a) => (
            <Card key={a.id} className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-ink">{a.title_en}</h2>
                  <Badge variant={a.status === "published" ? "success" : "default"}>
                    {a.status}
                  </Badge>
                  {a.is_featured ? <Badge variant="gold">Featured</Badge> : null}
                </div>
                <span className="text-xs text-ink-muted">{formatDhakaDate(a.publish_date)}</span>
              </div>
              <p className="mt-2 text-sm text-ink-secondary">{a.description_en}</p>
            </Card>
          ))
        )}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Announcement">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              const res = await createAnnouncementAction(fd);
              setFeedback(res);
              if (res.ok) setOpen(false);
            });
          }}
          className="space-y-4"
        >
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
              <label className="mb-1 block text-xs font-medium">Publish Date *</label>
              <Input name="publish_date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select name="status" defaultValue="published">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Message (EN) *</label>
            <Textarea name="description_en" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Message (BN)</label>
            <Textarea name="description_bn" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="is_featured" className="accent-primary" />
            Feature on Homepage top banner
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Publish Announcement
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
