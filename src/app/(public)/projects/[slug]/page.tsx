import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Wallet,
  TrendingDown,
  ShieldCheck,
  Target,
} from "lucide-react";
import { getProjectBySlug } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { formatBDT, formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidate = 60;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale, dict }, detail] = await Promise.all([
    getServerDictionary(),
    getProjectBySlug(slug),
  ]);

  if (!detail) notFound();

  const { project, images, videos, transactions, financial, volunteers } = detail;

  return (
    <article className="pb-16">
      {/* Editorial Hero */}
      <section className="border-b border-line bg-surface py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-forest"
          >
            <ArrowLeft className="h-4 w-4" />
            {dict.common.back}
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Badge variant="primary">
              {PROJECT_CATEGORIES[project.category][locale]}
            </Badge>
            <Badge
              variant={
                project.status === "completed"
                  ? "success"
                  : project.status === "ongoing"
                  ? "gold"
                  : "default"
              }
            >
              {PROJECT_STATUS_LABELS[project.status][locale]}
            </Badge>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {pickLocale(locale, project.title_en, project.title_bn)}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary">
            {pickLocale(locale, project.summary_en, project.summary_bn)}
          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-sm text-ink-muted">
            {project.start_date ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" />
                {formatDhakaDate(project.start_date, locale)}
                {project.end_date ? ` — ${formatDhakaDate(project.end_date, locale)}` : ""}
              </span>
            ) : null}
            {project.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" />
                {pickLocale(locale, project.location, project.location_bn)}
              </span>
            ) : null}
          </div>

          {project.featured_image_url ? (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl border border-line bg-surface-subtle">
              <Image
                src={project.featured_image_url}
                alt={pickLocale(locale, project.title_en, project.title_bn)}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
      </section>

      {/* Main Content + Financial Breakdown */}
      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Financial Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Target className="h-4 w-4 text-primary" />
              {locale === "bn" ? "পরিকল্পিত বাজেট" : "Planned Budget"}
            </div>
            <div className="mt-2 text-xl font-bold text-ink">
              {formatBDT(project.budget_bdt, locale)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Wallet className="h-4 w-4 text-success" />
              {locale === "bn" ? "যাচাইকৃত অনুদান" : "Verified Donations"}
            </div>
            <div className="mt-2 text-xl font-bold text-success">
              {formatBDT(financial.totalDonationsBdt, locale)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <TrendingDown className="h-4 w-4 text-warning" />
              {locale === "bn" ? "প্রকৃত ব্যয়" : "Actual Expenditure"}
            </div>
            <div className="mt-2 text-xl font-bold text-ink">
              {formatBDT(financial.totalExpensesBdt, locale)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Users className="h-4 w-4 text-primary" />
              {locale === "bn" ? "উপকারভোগী" : "Beneficiaries"}
            </div>
            <div className="mt-2 text-xl font-bold text-ink">
              {project.beneficiaries_verified && project.beneficiaries_count !== null
                ? project.beneficiaries_count.toLocaleString()
                : dict.common.unverifiedHidden}
            </div>
          </Card>
        </div>

        {/* Description & Objective */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-bold text-ink">
                {locale === "bn" ? "প্রকল্পের বিবরণ" : "Project Overview"}
              </h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                {pickLocale(locale, project.description_en, project.description_bn)}
              </div>

              {project.objective_en ? (
                <div className="mt-6 rounded-xl border border-line bg-page p-5">
                  <h3 className="text-sm font-bold text-forest dark:text-mint">
                    {locale === "bn" ? "মূল উদ্দেশ্য" : "Project Objective"}
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary">
                    {pickLocale(locale, project.objective_en, project.objective_bn)}
                  </p>
                </div>
              ) : null}
            </Card>

            {/* Activity Timeline */}
            {project.activity_timeline && project.activity_timeline.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {locale === "bn" ? "কার্যক্রমের সময়রেখা" : "Project Activity Timeline"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-4 border-l-2 border-primary/25 pl-5">
                    {project.activity_timeline.map((step, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-primary" />
                        <div className="text-xs font-medium text-ink-muted">
                          {formatDhakaDate(step.date, locale)}
                        </div>
                        <div className="font-semibold text-ink">
                          {pickLocale(locale, step.title_en, step.title_bn)}
                        </div>
                        <p className="mt-1 text-sm text-ink-secondary">
                          {pickLocale(locale, step.description_en, step.description_bn)}
                        </p>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            ) : null}

            {/* Project Ledger Transactions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {locale === "bn"
                      ? "প্রকল্প-সংশ্লিষ্ট আর্থিক খতিয়ান"
                      : "Related Financial Transactions"}
                  </CardTitle>
                  <Badge variant="primary">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {dict.common.verified}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    {dict.transparency.noTransactions}
                  </p>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Project financial transactions"
                    className="table-scroll-region"
                  >
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-line text-xs text-ink-muted">
                        <tr>
                          <th className="py-2.5 pr-4">ID</th>
                          <th className="py-2.5 pr-4">{dict.common.date}</th>
                          <th className="py-2.5 pr-4">Description</th>
                          <th className="py-2.5 text-right">{dict.common.amount}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {transactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-3 pr-4 font-mono text-xs text-ink-muted">
                              {tx.transaction_code}
                            </td>
                            <td className="py-3 pr-4 whitespace-nowrap text-xs">
                              {formatDhakaDate(tx.transaction_date, locale)}
                            </td>
                            <td className="py-3 pr-4 text-ink">{tx.description}</td>
                            <td
                              className={`py-3 text-right font-semibold whitespace-nowrap ${
                                tx.direction === "credit" ? "text-success" : "text-ink"
                              }`}
                            >
                              {tx.direction === "credit" ? "+" : "-"}
                              {formatBDT(tx.amount_bdt, locale)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar: Volunteers */}
          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {locale === "bn" ? "যুক্ত স্বেচ্ছাসেবকবৃন্দ" : "Volunteers Involved"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {volunteers.length === 0 ? (
                  <p className="text-sm text-ink-muted">{dict.common.noData}</p>
                ) : (
                  <ul className="space-y-3">
                    {volunteers.map((v, idx) =>
                      v.members ? (
                        <li key={v.members.id + idx} className="flex items-center justify-between text-sm">
                          <Link
                            href={`/members/${v.members.id}`}
                            className="font-medium text-ink hover:text-primary"
                          >
                            {pickLocale(locale, v.members.full_name, v.members.full_name_bn)}
                          </Link>
                          <Badge>{v.role_in_project}</Badge>
                        </li>
                      ) : null
                    )}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Project Gallery */}
        {images.length > 0 ? (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-ink">{dict.nav.gallery}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-subtle"
                >
                  <Image
                    src={img.thumbnail_url || img.image_url}
                    alt={pickLocale(locale, img.caption_en, img.caption_bn) || "Project photo"}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Associated Videos */}
        {videos.length > 0 ? (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-ink">{dict.nav.videos}</h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <Card key={v.id} className="overflow-hidden">
                  <div className="aspect-video bg-forest">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.youtube_video_id}`}
                      title={pickLocale(locale, v.title_en, v.title_bn)}
                      loading="lazy"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  <CardContent className="pt-4">
                    <h3 className="font-semibold text-ink">
                      {pickLocale(locale, v.title_en, v.title_bn)}
                    </h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
