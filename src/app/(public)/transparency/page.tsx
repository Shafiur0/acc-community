import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Wallet,
  TrendingDown,
  Scale,
  Users,
  FolderKanban,
  FileDown,
  Lock,
  Heart,
} from "lucide-react";
import { getTransparencyDashboardData } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { formatBDT, formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { TransparencyCharts } from "@/components/finance/transparency-charts";
import { TransparencyLedgerTable } from "@/components/finance/transparency-ledger-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Financial Transparency",
  description:
    "Live auditable financial dashboard for ACC Community: verified donations, expenses, available balance, project-wise spending, append-only ledger, and downloadable PDF reports.",
};

export const revalidate = 60;

export default async function TransparencyPage() {
  const [{ locale, dict }, data] = await Promise.all([
    getServerDictionary(),
    getTransparencyDashboardData(),
  ]);

  const { summary, monthlySeries, projectBreakdown, transactions, projects, documents, consentedDonors, donationInstructions } =
    data;

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <div>
      {/* Header */}
      <section className="border-b border-line bg-forest py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="gold" className="bg-gold/20 text-gold border-gold/40">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{locale === "bn" ? "অপরিবর্তনীয় খতিয়ান" : "Append-Only Public Ledger"}</span>
          </Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {dict.transparency.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mint/85 sm:text-base">
            {dict.transparency.subtitle}
          </p>

          {/* Summary KPI Grid */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
              <div className="flex items-center justify-between text-xs text-mint/80">
                <span>{dict.stats.totalDonations}</span>
                <Wallet className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-2 text-2xl font-extrabold">
                {formatBDT(summary.totalDonationsBdt, locale)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
              <div className="flex items-center justify-between text-xs text-mint/80">
                <span>{dict.stats.totalExpenditure}</span>
                <TrendingDown className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-2 text-2xl font-extrabold">
                {formatBDT(summary.totalExpensesBdt, locale)}
              </div>
            </div>

            <div className="rounded-2xl border border-gold/40 bg-gold/12 p-5">
              <div className="flex items-center justify-between text-xs text-gold">
                <span>{dict.home.availableBalance}</span>
                <Scale className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-gold">
                {formatBDT(summary.availableBalanceBdt, locale)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
              <div className="flex items-center justify-between text-xs text-mint/80">
                <span>{dict.home.contributors}</span>
                <Users className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-2 text-2xl font-extrabold">
                {summary.contributorCount}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-5">
              <div className="flex items-center justify-between text-xs text-mint/80">
                <span>{locale === "bn" ? "অর্থায়িত প্রকল্প" : "Funded Projects"}</span>
                <FolderKanban className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-2 text-2xl font-extrabold">
                {summary.fundedProjectCount}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {/* Audit Integrity Notice */}
        <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-surface-tint/65 p-5 text-sm text-forest dark:text-mint">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p>{dict.transparency.auditNotice}</p>
        </div>

        {/* Charts */}
        <TransparencyCharts
          monthlySeries={monthlySeries}
          projectBreakdown={projectBreakdown}
        />

        {/* Downloadable PDF Reports */}
        <Card>
          <CardHeader>
            <CardTitle>{dict.transparency.reportsTitle}</CardTitle>
            <CardDescription>
              {locale === "bn"
                ? "যাচাইকৃত খতিয়ান থেকে সরাসরি তৈরি পিডিএফ আর্থিক প্রতিবেদন ডাউনলোড করুন।"
                : "Generate live PDF reports directly from verified ledger entries (Asia/Dhaka timezone, BDT / ৳)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Button asChild variant="outline" className="justify-between">
                <a href={`/api/reports/pdf?type=monthly&period=${currentMonth}`}>
                  <span>{locale === "bn" ? "মাসিক প্রতিবেদন" : "Monthly Report"}</span>
                  <FileDown className="h-4 w-4 text-primary" />
                </a>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <a href={`/api/reports/pdf?type=ramadan&period=${currentYear}`}>
                  <span>{locale === "bn" ? "রমজান ক্যাম্পেইন" : "Ramadan Report"}</span>
                  <FileDown className="h-4 w-4 text-primary" />
                </a>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <a href={`/api/reports/pdf?type=annual&period=${currentYear}`}>
                  <span>{locale === "bn" ? "বার্ষিক প্রতিবেদন" : "Annual Report"}</span>
                  <FileDown className="h-4 w-4 text-primary" />
                </a>
              </Button>
              <Button asChild variant="outline" className="justify-between">
                <a href="/api/reports/pdf?type=project">
                  <span>{locale === "bn" ? "সকল প্রকল্প প্রতিবেদন" : "All Projects Report"}</span>
                  <FileDown className="h-4 w-4 text-primary" />
                </a>
              </Button>
            </div>

            {documents.length > 0 ? (
              <div className="border-t border-line pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {locale === "bn" ? "প্রকাশিত আর্থিক নথিপত্র" : "Approved Financial Documents"}
                </h4>
                <ul className="mt-3 divide-y divide-line">
                  {documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <span className="font-medium text-ink">
                          {pickLocale(locale, doc.title_en, doc.title_bn)}
                        </span>
                        {doc.reporting_period ? (
                          <span className="ml-2 text-xs text-ink-muted">
                            ({doc.reporting_period})
                          </span>
                        ) : null}
                      </div>
                      {doc.file_url ? (
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          PDF
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Published Transaction Ledger */}
        <Card>
          <CardHeader>
            <CardTitle>{dict.transparency.ledgerTitle}</CardTitle>
            <CardDescription>{dict.transparency.ledgerSubtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <TransparencyLedgerTable transactions={transactions} projects={projects} />
          </CardContent>
        </Card>

        {/* Consented Contributors & Contribution Guidance */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                {locale === "bn"
                  ? "সম্মতিপ্রাপ্ত যাচাইকৃত দাতাবৃন্দ"
                  : "Verified Consented Contributors"}
              </CardTitle>
              <CardDescription>
                {locale === "bn"
                  ? "শুধুমাত্র দাতার সম্মতি ও সংগঠনের অনুমোদন থাকলে নাম দেখানো হয়; বাকি অনুদান বেনামী হিসেবে থাকে।"
                  : "Donor names appear only with explicit donor consent and organization approval. Payment references are never shown."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {consentedDonors.length === 0 ? (
                <p className="text-sm text-ink-muted">{dict.common.noData}</p>
              ) : (
                <ul className="divide-y divide-line">
                  {consentedDonors.map((d) => (
                    <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <div className="font-medium text-ink">{d.donor_display_name}</div>
                        <div className="text-xs text-ink-muted">
                          {formatDhakaDate(d.donation_date, locale)}
                        </div>
                      </div>
                      <span className="font-semibold text-success">
                        {formatBDT(d.amount_bdt, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>{dict.transparency.donationGuidanceTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-ink-secondary">
              <p>
                {pickLocale(
                  locale,
                  donationInstructions.notice_en,
                  donationInstructions.notice_bn
                )}
              </p>
              {donationInstructions.channels && donationInstructions.channels.length > 0 ? (
                <div className="space-y-2.5">
                  {donationInstructions.channels.map((ch, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-line bg-page p-3.5 text-xs"
                    >
                      <div className="font-semibold text-ink">{ch.label}</div>
                      <div className="mt-1 text-ink-secondary">{ch.details}</div>
                    </div>
                  ))}
                </div>
              ) : null}
              <Button asChild variant="secondary" size="sm" className="w-full">
                <Link href="/contact">{dict.nav.contact}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
