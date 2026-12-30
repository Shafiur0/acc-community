import type { Metadata } from "next";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ACC Community protects donor, volunteer, member, and beneficiary privacy.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-forest dark:text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-ink-muted">ACC Community · Bangladesh</p>
      <Card className="mt-6 space-y-5 p-6 text-sm leading-relaxed text-ink-secondary sm:p-8">
        <section>
          <h2 className="text-base font-bold text-ink">1. Beneficiary Dignity & Photography</h2>
          <p className="mt-1.5">
            ACC Community respects the dignity of every person receiving assistance. Photographs
            are only published after review and consent verification, and vulnerable individuals
            are never exposed with personally identifiable details.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-ink">2. Donor & Financial Privacy</h2>
          <p className="mt-1.5">
            Financial totals and published transactions are displayed transparently in BDT (৳).
            Private payment references (bKash/Nagad/bank IDs) and unconsented donor names are
            strictly excluded from public access via database column restrictions and Row Level
            Security (RLS).
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-ink">3. Volunteer & Member Data</h2>
          <p className="mt-1.5">
            Information submitted through the volunteer registration form is accessible only to
            authorized administrators (Super Admin, President, General Secretary). Phone numbers,
            email addresses, and private home addresses are never shown on public directory pages.
          </p>
        </section>
      </Card>
    </div>
  );
}
