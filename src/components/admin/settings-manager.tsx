"use client";

import React, { useState, useTransition } from "react";
import { Save, Loader2 } from "lucide-react";
import { updateWebsiteSettingAction } from "@/app/admin/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

interface SettingRow {
  key: string;
  value: Record<string, unknown>;
}

const SETTING_META: Record<string, { title: string; desc: string }> = {
  organization_profile: {
    title: "Organization Story, Mission, Vision & Timeline",
    desc: "Controls About Us content, founding info, mission/vision, commitment, and timeline items (EN & BN).",
  },
  contact_info: {
    title: "Official Contact Information",
    desc: "Email, phone, address, and community social media URLs shown in Contact & Footer.",
  },
  donation_instructions: {
    title: "Contribution & Donation Instructions",
    desc: "Official donation notices and manual channels displayed on the Financial Transparency page.",
  },
  finance_governance: {
    title: "Financial Governance Parameters",
    desc: "Currency (BDT), timezone (Asia/Dhaka), and two-person expense approval threshold.",
  },
};

export function SettingsManager({ settings }: { settings: SettingRow[] }) {
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const s of settings) {
      map[s.key] = JSON.stringify(s.value, null, 2);
    }
    return map;
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSave = (key: string) => {
    startTransition(async () => {
      const res = await updateWebsiteSettingAction(key, drafts[key] || "{}");
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Website Settings</h1>
        <p className="text-sm text-ink-muted">
          Edit organization history, bilingual copy, official contact channels, and financial
          governance rules without code changes.
        </p>
      </div>

      {feedback ? (
        <div className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
          {feedback.message}
        </div>
      ) : null}

      <div className="space-y-6">
        {settings.map((s) => {
          const meta = SETTING_META[s.key] || { title: s.key, desc: "Configuration JSON" };
          return (
            <Card key={s.key}>
              <CardHeader>
                <CardTitle>{meta.title}</CardTitle>
                <CardDescription>{meta.desc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={drafts[s.key] ?? ""}
                  onChange={(e) => setDrafts({ ...drafts, [s.key]: e.target.value })}
                  className="min-h-[200px] font-mono text-xs"
                />
                <div className="flex justify-end">
                  <Button onClick={() => onSave(s.key)} disabled={isPending} size="sm">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save {s.key}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
