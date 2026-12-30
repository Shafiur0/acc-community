"use client";

import React, { useState, useTransition } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { createAiKnowledgeAction, deleteAiKnowledgeAction } from "@/app/admin/actions";
import type { AiKnowledgeRecord } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function AiKnowledgeManager({ entries }: { entries: AiKnowledgeRecord[] }) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">AI Knowledge Base</h1>
          <p className="text-sm text-ink-muted">
            Manage curated factual documents retrieved by ACC AI Assistant alongside live SQL
            financial and project data.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Knowledge Entry
        </Button>
      </div>

      {feedback ? (
        <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
          {feedback.message}
        </div>
      ) : null}

      <div className="space-y-3">
        {entries.map((entry) => (
          <Card key={entry.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-ink">{entry.title_en}</h2>
                  <Badge variant="primary">{entry.category}</Badge>
                  {entry.source_path ? (
                    <span className="font-mono text-xs text-ink-muted">{entry.source_path}</span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-ink-secondary">{entry.content_en}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Delete knowledge entry"
                className="text-danger hover:bg-danger/10"
                onClick={() =>
                  startTransition(async () => {
                    setFeedback(await deleteAiKnowledgeAction(entry.id));
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Add AI Knowledge Document">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              const res = await createAiKnowledgeAction(fd);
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
              <label className="mb-1 block text-xs font-medium">Category *</label>
              <Input name="category" defaultValue="general" required />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Reference Page Path</label>
            <Input name="source_path" placeholder="/about or /transparency" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Verified Content (EN) *</label>
            <Textarea name="content_en" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Verified Content (BN)</label>
            <Textarea name="content_bn" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="is_published" defaultChecked className="accent-primary" />
            Active for AI retrieval
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Entry
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
