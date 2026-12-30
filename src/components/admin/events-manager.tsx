"use client";

import React, { useState, useTransition } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createEventAction } from "@/app/admin/actions";
import { formatDhakaDate } from "@/lib/utils/format";
import type { EventRecord } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ModalDialog } from "@/components/ui/dialog";

export function EventsManager({ events }: { events: EventRecord[] }) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Events Management</h1>
          <p className="text-sm text-ink-muted">Schedule community drives, distributions, and volunteer briefings.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          New Event
        </Button>
      </div>

      {feedback ? (
        <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
          {feedback.message}
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Events table" className="table-scroll-region">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-ink-muted">
                    No events scheduled yet.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3 font-medium text-ink">{ev.title_en}</td>
                    <td className="px-4 py-3 text-xs">
                      {formatDhakaDate(ev.event_date)} {ev.event_time ? `· ${ev.event_time}` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{ev.location}</td>
                    <td className="px-4 py-3">
                      <Badge variant={ev.status === "upcoming" ? "gold" : "default"}>{ev.status}</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Community Event">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(async () => {
              const res = await createEventAction(fd);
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
              <label className="mb-1 block text-xs font-medium">Date *</label>
              <Input name="event_date" type="date" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Time</label>
              <Input name="event_time" placeholder="3:00 PM BST" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Location *</label>
              <Input name="location" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <Select name="status" defaultValue="upcoming">
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Registration Link (Optional)</label>
            <Input name="registration_link" type="url" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description (EN) *</label>
            <Textarea name="description_en" required />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" name="is_published" defaultChecked className="accent-primary" />
            Publish publicly
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Event
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
