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
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import { BilingualText } from "@/i18n/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidate = 60;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getProjectBySlug(slug);

  if (!detail) notFound();

  const { project, images, videos, transactions, financial, volunteers } = detail;

  return (
    <article className="pb-16">
      <section className="bg-architectural-forest border-b border-forest-deep py-12 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <BilingualText en="Back to Projects" bn="সকল প্রকল্প" />
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Badge variant="gold">
              <BilingualText
                en={PROJECT_CATEGORIES[project.category].en}
                bn={PROJECT_CATEGORIES[project.category].bn}
              />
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
              <BilingualText
                en={PROJECT_STATUS_LABELS[project.status].en}
                bn={PROJECT_STATUS_LABELS[project.status].bn}
              />
            </Badge>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            <BilingualText en={project.title_en} bn={project.title_bn} />
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-mint/85">
            <BilingualText en={project.summary_en} bn={project.summary_bn} />
          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-sm text-mint/80">
            {project.start_date ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-gold" />
                {formatDhakaDate(project.start_date)}
                {project.end_date ? ` — ${formatDhakaDate(project.end_date)}` : ""}
              </span>
            ) : null}
            {project.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-gold" />
                <BilingualText en={project.location} bn={project.location_bn} />
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        {project.featured_image_url ? (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-3xl border border-line bg-surface-subtle shadow-lg">
            <Image
              src={project.featured_image_url}
              alt={project.title_en}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          </div>
        ) : null}

        {/* Financial Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Target className="h-4 w-4 text-primary" />
              <BilingualText en="Planned Budget" bn="পরিকল্পিত বাজেট" />
            </div>
            <div className="ledger-num mt-2 text-xl font-extrabold text-ink">
              {formatBDT(project.budget_bdt)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Wallet className="h-4 w-4 text-success" />
              <BilingualText en="Verified Donations" bn="যাচাইকৃত অনুদান" />
            </div>
            <div className="ledger-num mt-2 text-xl font-extrabold text-success">
              {formatBDT(financial.totalDonationsBdt)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <TrendingDown className="h-4 w-4 text-warning" />
              <BilingualText en="Actual Expenditure" bn="প্রকৃত ব্যয়" />
            </div>
            <div className="ledger-num mt-2 text-xl font-extrabold text-ink">
              {formatBDT(financial.totalExpensesBdt)}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Users className="h-4 w-4 text-primary" />
              <BilingualText en="Beneficiaries" bn="উপকারভোগী" />
            </div>
            <div className="ledger-num mt-2 text-xl font-extrabold text-ink">
              {project.beneficiaries_verified && project.beneficiaries_count !== null ? (
                project.beneficiaries_count.toLocaleString()
              ) : (
                <BilingualText en="Pending verification" bn="যাচাইয়ের অপেক্ষায়" />
              )}
            </div>
          </Card>
        </div>

        {/* Description & Objective */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-bold text-ink">
                <BilingualText en="Project Overview" bn="প্রকল্পের বিবরণ" />
              </h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                <BilingualText en={project.description_en} bn={project.description_bn} />
              </div>

              {project.objective_en ? (
                <div className="mt-6 rounded-xl border border-line bg-page p-5">
                  <h3 className="text-sm font-bold text-forest dark:text-mint">
                    <BilingualText en="Project Objective" bn="মূল উদ্দেশ্য" />
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary">
                    <BilingualText en={project.objective_en} bn={project.objective_bn} />
                  </p>
                </div>
              ) : null}
            </Card>

            {/* Activity Timeline */}
            {project.activity_timeline && project.activity_timeline.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <BilingualText en="Project Activity Timeline" bn="কার্যক্রমের সময়রেখা" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-4 border-l-2 border-primary/25 pl-5">
                    {project.activity_timeline.map((step, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-primary" />
                        <div className="text-xs font-medium text-ink-muted">
                          {formatDhakaDate(step.date)}
                        </div>
                        <div className="font-semibold text-ink">
                          <BilingualText en={step.title_en} bn={step.title_bn} />
                        </div>
                        <p className="mt-1 text-sm text-ink-secondary">
                          <BilingualText en={step.description_en} bn={step.description_bn} />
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
                    <BilingualText
                      en="Related Financial Transactions"
                      bn="প্রকল্প-সংশ্লিষ্ট আর্থিক খতিয়ান"
                    />
                  </CardTitle>
                  <Badge variant="primary">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <BilingualText en="Verified" bn="যাচাইকৃত" />
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    <BilingualText
                      en="No verified public ledger transactions recorded for this project yet."
                      bn="এই প্রকল্পের জন্য এখনো কোনো যাচাইকৃত লেনদেন নথিভুক্ত হয়নি।"
                    />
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
                          <th className="py-2.5 pr-4">Date</th>
                          <th className="py-2.5 pr-4">Description</th>
                          <th className="py-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {transactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-3 pr-4 font-mono text-xs text-ink-muted">
                              {tx.transaction_code}
                            </td>
                            <td className="py-3 pr-4 whitespace-nowrap text-xs">
                              {formatDhakaDate(tx.transaction_date)}
                            </td>
                            <td className="py-3 pr-4 text-ink">{tx.description}</td>
                            <td
                              className={`ledger-num py-3 text-right font-semibold whitespace-nowrap ${
                                tx.direction === "credit" ? "text-success" : "text-ink"
                              }`}
                            >
                              {tx.direction === "credit" ? "+" : "-"}
                              {formatBDT(tx.amount_bdt)}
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

          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  <BilingualText en="Volunteers Involved" bn="যুক্ত স্বেচ্ছাসেবকবৃন্দ" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {volunteers.length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    <BilingualText
                      en="No assigned volunteer roster published yet."
                      bn="এখনো স্বেচ্ছাসেবক তালিকা যুক্ত হয়নি।"
                    />
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {volunteers.map((v, idx) =>
                      v.members ? (
                        <li key={v.members.id + idx} className="flex items-center justify-between text-sm">
                          <Link
                            href={`/members/${v.members.id}`}
                            className="font-medium text-ink hover:text-primary"
                          >
                            <BilingualText
                              en={v.members.full_name}
                              bn={v.members.full_name_bn}
                            />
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

        {images.length > 0 ? (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-ink">
              <BilingualText en="Project Gallery" bn="প্রকল্প গ্যালারি" />
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-subtle"
                >
                  <Image
                    src={img.thumbnail_url || img.image_url}
                    alt={img.caption_en || "Project photo"}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {videos.length > 0 ? (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-ink">
              <BilingualText en="Project Videos" bn="প্রকল্প ভিডিও" />
            </h2>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <Card key={v.id} className="overflow-hidden">
                  <div className="aspect-video bg-forest">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.youtube_video_id}`}
                      title={v.title_en}
                      loading="lazy"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  <CardContent className="pt-4">
                    <h3 className="font-semibold text-ink">
                      <BilingualText en={v.title_en} bn={v.title_bn} />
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
