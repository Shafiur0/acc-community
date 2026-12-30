"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useLocale } from "@/i18n/client";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function VolunteerForm() {
  const { locale, dict } = useLocale();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    institution: "",
    department: "",
    skills: "",
    motivation: "",
    availability: "",
    consent_accepted: false,
    website_hp: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit application.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="border-success/30 bg-surface p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success/15 text-success">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-ink">
          {dict.volunteer.successTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
          {dict.volunteer.successBody}
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Anti-spam honeypot field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_hp">Website</label>
            <input
              id="website_hp"
              name="website_hp"
              tabIndex={-1}
              autoComplete="off"
              value={form.website_hp}
              onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
              </label>
              <Input
                id="full_name"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder={locale === "bn" ? "আপনার পূর্ণ নাম" : "Your full name"}
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "ইমেইল *" : "Email Address *"}
              </label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "ফোন নম্বর *" : "Phone Number *"}
              </label>
              <Input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>

            <div>
              <label htmlFor="availability" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "সময় দেওয়ার সুযোগ *" : "Availability *"}
              </label>
              <Input
                id="availability"
                required
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                placeholder={
                  locale === "bn"
                    ? "যেমন: সাপ্তাহিক ছুটির দিন / রমজান ক্যাম্পেইন"
                    : "e.g., Weekends, Ramadan campaigns, evenings"
                }
              />
            </div>

            <div>
              <label htmlFor="institution" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "শিক্ষা প্রতিষ্ঠান *" : "Educational Institution *"}
              </label>
              <Input
                id="institution"
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                placeholder={locale === "bn" ? "কলেজ বা বিশ্ববিদ্যালয়ের নাম" : "University or College"}
              />
            </div>

            <div>
              <label htmlFor="department" className="mb-1.5 block text-sm font-medium text-ink">
                {locale === "bn" ? "বিভাগ *" : "Department *"}
              </label>
              <Input
                id="department"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder={locale === "bn" ? "আপনার বিভাগ" : "Department / Subject"}
              />
            </div>
          </div>

          <div>
            <label htmlFor="skills" className="mb-1.5 block text-sm font-medium text-ink">
              {locale === "bn" ? "দক্ষতা ও আগ্রহের ক্ষেত্র *" : "Skills & Areas of Interest *"}
            </label>
            <Input
              id="skills"
              required
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder={
                locale === "bn"
                  ? "যেমন: মাঠপর্যায়ে সমন্বয়, আলোকচিত্র, হিসাবরক্ষণ, ডিজাইন"
                  : "e.g., Field logistics, photography, budgeting, design, outreach"
              }
            />
          </div>

          <div>
            <label htmlFor="motivation" className="mb-1.5 block text-sm font-medium text-ink">
              {locale === "bn" ? "কেন যোগ দিতে চান? *" : "Why do you want to join ACC Community? *"}
            </label>
            <Textarea
              id="motivation"
              required
              minLength={15}
              value={form.motivation}
              onChange={(e) => setForm({ ...form, motivation: e.target.value })}
              placeholder={
                locale === "bn"
                  ? "আপনার অনুপ্রেরণা সংক্ষেপে লিখুন..."
                  : "Share briefly how you hope to contribute..."
              }
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-line bg-page p-4 text-sm text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              required
              checked={form.consent_accepted}
              onChange={(e) => setForm({ ...form, consent_accepted: e.target.checked })}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span>
              {locale === "bn"
                ? "আমি সম্মতি দিচ্ছি যে আমার আবেদন তথ্য শুধুমাত্র অনুমোদিত এসিসি কমিউনিটি অ্যাডমিনরা পর্যালোচনার জন্য ব্যবহার করবেন। আমার ফোন নম্বর বা ইমেইল কখনো জনসমক্ষে প্রকাশ করা হবে না।"
                : "I consent to ACC Community administrators reviewing my application details for volunteer onboarding. My phone number and email will never be disclosed publicly."}
            </span>
          </label>

          {error ? (
            <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center gap-2 text-xs text-ink-muted">
              <ShieldCheck className="h-4 w-4 text-success" />
              <span>
                {locale === "bn"
                  ? "নিরাপদ ও স্প্যাম-সুরক্ষিত আবেদন ফর্ম"
                  : "Validated & spam-protected submission"}
              </span>
            </div>
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {dict.volunteer.submitting}
                </>
              ) : (
                dict.volunteer.submitButton
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
