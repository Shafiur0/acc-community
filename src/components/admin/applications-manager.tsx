"use client";

import React, { useState, useTransition } from "react";
import { CheckCircle2, UserPlus, XCircle } from "lucide-react";
import { reviewVolunteerApplicationAction } from "@/app/admin/actions";
import { formatDhakaDate } from "@/lib/utils/format";
import type { VolunteerApplication } from "@/types/database";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ApplicationsManager({
  applications,
}: {
  applications: VolunteerApplication[];
}) {
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleReview = (
    id: string,
    status: "approved" | "rejected",
    convertToMember = false
  ) => {
    startTransition(async () => {
      const res = await reviewVolunteerApplicationAction(id, status, convertToMember);
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">Membership & Volunteer Applications</h1>
        <p className="text-sm text-ink-muted">
          Review student volunteer applications and convert approved applicants directly into
          community members.
        </p>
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

      <div className="space-y-4">
        {applications.length === 0 ? (
          <Card className="p-8 text-center text-sm text-ink-muted">
            No volunteer applications received yet.
          </Card>
        ) : (
          applications.map((app) => (
            <Card key={app.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-bold text-ink">{app.full_name}</h2>
                    <Badge
                      variant={
                        app.status === "approved"
                          ? "success"
                          : app.status === "rejected"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {app.status}
                    </Badge>
                    {app.converted_member_id ? (
                      <Badge variant="primary">Converted to Member</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {app.institution} · {app.department} · Applied{" "}
                    {formatDhakaDate(app.created_at, "en", true)}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Email: {app.email} · Phone: {app.phone} · Availability: {app.availability}
                  </p>
                </div>

                {app.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isPending}
                      onClick={() => handleReview(app.id, "approved", true)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Approve & Convert to Member
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isPending}
                      onClick={() => handleReview(app.id, "approved", false)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve Only
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleReview(app.id, "rejected", false)}
                    >
                      <XCircle className="h-3.5 w-3.5 text-danger" />
                      Reject
                    </Button>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 grid gap-3 border-t border-line pt-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-ink">Skills:</span>{" "}
                  <span className="text-ink-secondary">{app.skills}</span>
                </div>
                <div>
                  <span className="font-semibold text-ink">Motivation:</span>{" "}
                  <span className="text-ink-secondary">{app.motivation}</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
