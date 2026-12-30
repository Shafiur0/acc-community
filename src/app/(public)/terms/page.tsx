import type { Metadata } from "next";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use and transparency standards for ACC Community.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-forest dark:text-white">
        Terms & Conditions
      </h1>
      <p className="mt-2 text-sm text-ink-muted">ACC Community · Bangladesh</p>
      <Card className="mt-6 space-y-5 p-6 text-sm leading-relaxed text-ink-secondary sm:p-8">
        <section>
          <h2 className="text-base font-bold text-ink">1. Community Purpose</h2>
          <p className="mt-1.5">
            ACC Community is a student-led social welfare and volunteer initiative operating in
            Bangladesh. All published project details and financial summaries reflect verified
            records maintained by authorized community officers.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-ink">2. Financial Accountability</h2>
          <p className="mt-1.5">
            Financial transactions are maintained in an append-only ledger. Reversals or
            corrections are logged as distinct audit records. High-value expenses require
            two-person verification before publication.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-ink">3. AI Assistant Usage</h2>
          <p className="mt-1.5">
            The ACC AI Assistant answers questions based on published community data. For
            official financial or legal confirmation, always refer to signed PDF reports
            published on the Financial Transparency page.
          </p>
        </section>
      </Card>
    </div>
  );
}
