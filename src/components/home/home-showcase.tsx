"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Lock,
  FileDown,
  CheckCircle2,
  Camera,
  PlayCircle,
  HeartHandshake,
  Calendar,
  MapPin,
  Megaphone,
  Utensils,
  Shirt,
  LifeBuoy,
  GraduationCap,
  Users,
  Sprout,
  Layers,
  Scale,
  FolderKanban,
} from "lucide-react";
import type { HomePageData } from "@/lib/data/public";
import type { ProjectCategory } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { formatBDT, formatDhakaDate } from "@/lib/utils/format";
import { PROJECT_CATEGORIES, PROJECT_STATUS_LABELS } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ContributeWays } from "@/components/home/contribute-ways";

const INITIATIVE_PILLARS: Array<{
  key: ProjectCategory;
  icon: React.ComponentType<{ className?: string }>;
  detailEn: string;
  detailBn: string;
  auditEn: string;
  auditBn: string;
}> = [
  {
    key: "ramadan_food_distribution",
    icon: Utensils,
    detailEn:
      "Student-pooled funds procure essential Ramadan iftar and household grocery packs for low-income families, prioritizing staple nutrition and dignified doorstep or local distribution.",
    detailBn:
      "শিক্ষার্থীদের সম্মিলিত তহবিলে স্বল্প-আয়ের পরিবারের জন্য রমজান ইফতার ও নিত্যপ্রয়োজনীয় খাদ্যসামগ্রী সংগ্রহ এবং মর্যাদার সাথে বিতরণ করা হয়।",
    auditEn: "Batch wholesale invoices + per-pack unit cost published in ledger",
    auditBn: "পাইকারি ক্রয়ের রসিদ ও প্রতি প্যাকেটের ব্যয় খতিয়ানে প্রকাশিত",
  },
  {
    key: "eid_clothing_distribution",
    icon: Shirt,
    detailEn:
      "New festival garments for children and vulnerable households before Eid, organized with local student volunteers and verified beneficiary lists.",
    detailBn:
      "ঈদের পূর্বে সুবিধাবঞ্চিত শিশু ও পরিবারের জন্য নতুন পোশাক বিতরণ কার্যক্রম, যা যাচাইকৃত তালিকার মাধ্যমে সম্পন্ন হয়।",
    auditEn: "Vendor receipts archived in private storage + verified count",
    auditBn: "বিক্রেতার রসিদ সংরক্ষিত ও উপকারভোগীর সংখ্যা যাচাইকৃত",
  },
  {
    key: "emergency_assistance",
    icon: LifeBuoy,
    detailEn:
      "Rapid-response relief during floods, cold waves, or urgent family medical/household crises across Bangladesh.",
    detailBn:
      "বন্যা, শৈত্যপ্রবাহ বা জরুরি পারিবারিক সংকটে দ্রুত মানবিক সহায়তা ও ত্রাণ কার্যক্রম।",
    auditEn: "Two-person officer sign-off required on high-value disbursements",
    auditBn: "বড় অঙ্কের জরুরি ব্যয়ে দুজন কর্মকর্তার অনুমোদন বাধ্যতামূলক",
  },
  {
    key: "educational_support",
    icon: GraduationCap,
    detailEn:
      "Books, stationery, exam fee assistance, and peer mentorship from university volunteers to keep underprivileged students in school.",
    detailBn:
      "সুবিধাবঞ্চিত শিক্ষার্থীদের পড়াশোনা অব্যাহত রাখতে বই, শিক্ষা উপকরণ ও পরীক্ষার ফি সহায়তা।",
    auditEn: "Privacy-protected recipient records + public aggregate expense",
    auditBn: "শিক্ষার্থীর গোপনীয়তা রক্ষা করে মোট ব্যয় খতিয়ানে প্রকাশ",
  },
  {
    key: "community_development",
    icon: Users,
    detailEn:
      "Neighborhood welfare drives, hygiene awareness, and collaborative student civic initiatives tailored to local needs.",
    detailBn:
      "স্থানীয় জনকল্যাণ, স্বাস্থ্যসচেতনতা এবং শিক্ষার্থীদের সমন্বিত সামাজিক উন্নয়ন উদ্যোগ।",
    auditEn: "Full project timeline & itemized budget vs. actual spend",
    auditBn: "প্রকল্পের সময়রেখা এবং বাজেট বনাম প্রকৃত ব্যয়ের তুলনা",
  },
  {
    key: "environmental_activities",
    icon: Sprout,
    detailEn:
      "Tree plantation drives, campus/neighborhood cleanups, and climate resilience campaigns led by student volunteers.",
    detailBn:
      "বৃক্ষরোপণ কর্মসূচি, পরিচ্ছন্নতা অভিযান এবং পরিবেশ সুরক্ষায় শিক্ষার্থীদের সচেতনতামূলক কার্যক্রম।",
    auditEn: "Location-tagged field albums + verified sapling/material costs",
    auditBn: "স্থানভিত্তিক ফটো অ্যালবাম ও উপকরণ ব্যয়ের হিসাব",
  },
];

export function HomeShowcase({ data }: { data: HomePageData }) {
  const { locale, dict, t } = useLocale();
  const [terminalTab, setTerminalTab] = useState<"ledger" | "flow" | "media">("ledger");
  const [activePillar, setActivePillar] = useState<number>(0);

  const {
    stats,
    featuredProjects,
    recentTransactions,
    recentImages,
    recentVideos,
    announcements,
    settings,
    heroPhoto,
  } = data;

  const currentYear = new Date().getFullYear();
  const selectedPillar = INITIATIVE_PILLARS[activePillar] ?? INITIATIVE_PILLARS[0];
  const PillarIcon = selectedPillar.icon;

  return (
    <div>
      {/* Optional Live Announcement Strip */}
      {announcements.length > 0 ? (
        <div className="border-b border-gold/30 bg-forest-deep text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 shrink-0 text-gold" />
              <span className="font-bold text-gold">
                {t(announcements[0].title_en, announcements[0].title_bn)}
              </span>
              <span className="hidden text-mint/85 md:inline">
                — {t(announcements[0].description_en, announcements[0].description_bn).slice(0, 120)}
              </span>
            </div>
            <span className="text-[11px] text-mint/70">
              {formatDhakaDate(announcements[0].publish_date, locale)}
            </span>
          </div>
        </div>
      ) : null}

      {/* =====================================================================
          SCREEN 1: MONUMENTAL ARCHITECTURAL FOREST HERO + INTERACTIVE TERMINAL
      ===================================================================== */}
      <section className="bg-architectural-forest relative overflow-hidden border-b border-forest-deep text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-gold backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-emerald" />
                <span>{dict.hero.badge}</span>
              </div>

              <h1 className="mt-6 max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                {dict.hero.headline}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-mint/88 sm:text-lg">
                {dict.hero.subtext}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" variant="gold" className="rounded-xl px-6 font-bold">
                  <Link href="/projects">
                    {dict.hero.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-white/25 bg-white/8 px-6 text-white hover:bg-white/15"
                >
                  <Link href="/volunteer">{dict.hero.secondaryCta}</Link>
                </Button>
              </div>

              {/* 3 Concrete Institutional Pillars */}
              <div className="mt-10 grid gap-3 border-t border-white/12 pt-6 text-xs text-mint/85 sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    {locale === "bn"
                      ? "অপরিবর্তনীয় খতিয়ান (কোনো গোপন এডিট বা ডিলিট নেই)"
                      : "Append-only ledger (zero silent edits or deletions)"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    {locale === "bn"
                      ? `৳${settings.highValueThresholdBdt.toLocaleString()}+ ব্যয়ে দ্বৈত অনুমোদন`
                      : `Two-person sign-off on expenses ≥ ৳${settings.highValueThresholdBdt.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    {locale === "bn"
                      ? "কোনো ভুয়া পরিসংখ্যান বা স্টক ছবির দাবি নেই"
                      : "Zero fabricated stats or stock-photo claims"}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Signature Product Surface: Interactive Transparency Terminal */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl border border-white/18 bg-[#0E2E20]/90 shadow-2xl backdrop-blur-md">
                {/* Terminal Top Bar */}
                <div className="flex items-center justify-between border-b border-white/12 bg-black/20 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald" />
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-mint/90">
                      ACC-LEDGER · BDT (৳)
                    </span>
                  </div>
                  <div
                    role="tablist"
                    aria-label="Transparency inspector tabs"
                    className="inline-flex rounded-lg bg-white/8 p-0.5 text-[11px] font-semibold"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={terminalTab === "ledger"}
                      onClick={() => setTerminalTab("ledger")}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        terminalTab === "ledger"
                          ? "bg-gold text-forest"
                          : "text-mint/80 hover:text-white"
                      }`}
                    >
                      {locale === "bn" ? "খতিয়ান" : "Live Ledger"}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={terminalTab === "flow"}
                      onClick={() => setTerminalTab("flow")}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        terminalTab === "flow"
                          ? "bg-gold text-forest"
                          : "text-mint/80 hover:text-white"
                      }`}
                    >
                      {locale === "bn" ? "প্রক্রিয়া" : "How ৳ Flows"}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={terminalTab === "media"}
                      onClick={() => setTerminalTab("media")}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        terminalTab === "media"
                          ? "bg-gold text-forest"
                          : "text-mint/80 hover:text-white"
                      }`}
                    >
                      {locale === "bn" ? "মিডিয়া" : "Field Photo"}
                    </button>
                  </div>
                </div>

                {/* Tab 1: Live Verified Ledger */}
                {terminalTab === "ledger" ? (
                  <div className="p-6">
                    <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/15 to-transparent p-4">
                      <div className="flex items-center justify-between text-xs text-gold">
                        <span>{dict.home.availableBalance}</span>
                        <span className="font-mono text-[10px] uppercase">Verified SQL</span>
                      </div>
                      <div className="ledger-num mt-1.5 text-3xl font-extrabold text-white">
                        {formatBDT(stats.financial.availableBalanceBdt, locale)}
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                        <div>
                          <div className="text-mint/70">{dict.home.totalCollected}</div>
                          <div className="ledger-num mt-0.5 font-bold text-emerald-300">
                            +{formatBDT(stats.financial.totalDonationsBdt, locale)}
                          </div>
                        </div>
                        <div>
                          <div className="text-mint/70">{dict.home.totalSpent}</div>
                          <div className="ledger-num mt-0.5 font-bold text-white">
                            -{formatBDT(stats.financial.totalExpensesBdt, locale)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-mint/70">
                        <span>
                          {locale === "bn" ? "সাম্প্রতিক খতিয়ান এন্ট্রি" : "Latest Published Entries"}
                        </span>
                        <span>Asia/Dhaka</span>
                      </div>

                      {recentTransactions.length > 0 ? (
                        <ul className="mt-2.5 divide-y divide-white/10 text-xs">
                          {recentTransactions.slice(0, 3).map((tx) => (
                            <li key={tx.id} className="flex items-center justify-between py-2.5">
                              <div className="min-w-0 pr-3">
                                <div className="truncate font-medium text-white">
                                  {tx.description}
                                </div>
                                <div className="font-mono text-[10px] text-mint/65">
                                  {tx.transaction_code} · {formatDhakaDate(tx.transaction_date, locale)}
                                </div>
                              </div>
                              <span
                                className={`ledger-num shrink-0 font-bold ${
                                  tx.direction === "credit" ? "text-emerald-300" : "text-gold"
                                }`}
                              >
                                {tx.direction === "credit" ? "+" : "-"}
                                {formatBDT(tx.amount_bdt, locale)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="mt-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-mint/80">
                          <div className="flex items-center justify-between font-mono text-[11px] text-gold">
                            <span>STATUS: LEDGER_INITIALIZED</span>
                            <span>0 ENTRIES</span>
                          </div>
                          <p className="mt-1.5 leading-relaxed">
                            {locale === "bn"
                              ? "কোষাধ্যক্ষ অনুদান বা ব্যয় যাচাই করলেই তা স্বয়ংক্রিয়ভাবে এখানে যুক্ত হবে। কোনো কাল্পনিক সংখ্যা দেখানো হয় না।"
                              : "Ready for live entries. Every verified donation or approved expense posted by the Treasurer appears here automatically."}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/12 pt-4">
                      <Link
                        href="/transparency"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline"
                      >
                        {dict.home.openDashboard}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={`/api/reports/pdf?type=annual&period=${currentYear}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                      >
                        <FileDown className="h-3.5 w-3.5 text-gold" />
                        {locale === "bn" ? "পিডিএফ রিপোর্ট" : "Audit PDF"}
                      </a>
                    </div>
                  </div>
                ) : null}

                {/* Tab 2: Interactive Governance Pipeline */}
                {terminalTab === "flow" ? (
                  <div className="p-6 space-y-3">
                    {[
                      {
                        step: "01",
                        titleEn: "Student & Supporter Contribution",
                        titleBn: "শিক্ষার্থী ও শুভাকাঙ্ক্ষীর অনুদান",
                        descEn: "Recorded by Treasurer with private payment reference shielded by RLS.",
                        descBn: "কোষাধ্যক্ষ কর্তৃক নথিভুক্ত; পেমেন্ট রেফারেন্স ডাটাবেস RLS দ্বারা গোপন থাকে।",
                      },
                      {
                        step: "02",
                        titleEn: "Two-Person Expense Governance",
                        titleBn: "ব্যয়ে দ্বৈত কর্মকর্তার অনুমোদন",
                        descEn: `Expenditures ≥ ৳${settings.highValueThresholdBdt.toLocaleString()} require two distinct officers + private receipt upload.`,
                        descBn: `৳${settings.highValueThresholdBdt.toLocaleString()}+ ব্যয়ে দুজন ভিন্ন কর্মকর্তার অনুমোদন ও রসিদ আবশ্যক।`,
                      },
                      {
                        step: "03",
                        titleEn: "Append-Only PostgreSQL Ledger",
                        titleBn: "অপরিবর্তনীয় খতিয়ান ভুক্তি",
                        descEn: "Database triggers block UPDATE/DELETE; corrections post traceable reversals.",
                        descBn: "ডাটাবেস ট্রিগার এডিট বা ডিলিট ব্লক করে; সংশোধনে রিভার্সাল এন্ট্রি তৈরি হয়।",
                      },
                    ].map((item) => (
                      <div
                        key={item.step}
                        className="flex gap-3.5 rounded-2xl border border-white/12 bg-white/6 p-3.5"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold/20 font-mono text-xs font-bold text-gold">
                          {item.step}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white">
                            {t(item.titleEn, item.titleBn)}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-mint/80">
                            {t(item.descEn, item.descBn)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Tab 3: Authentic Field Photography */}
                {terminalTab === "media" ? (
                  <div className="p-6">
                    {heroPhoto ? (
                      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15">
                        <Image
                          src={heroPhoto.image_url}
                          alt={t(heroPhoto.caption_en, heroPhoto.caption_bn) || "ACC Community activity"}
                          fill
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover"
                        />
                        {heroPhoto.caption_en ? (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 text-xs text-white">
                            {t(heroPhoto.caption_en, heroPhoto.caption_bn)}
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
                        <Camera className="h-7 w-7 text-gold" />
                        <h3 className="mt-3 text-base font-bold text-white">
                          {dict.hero.photoEmptyTitle}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-mint/80">
                          {dict.hero.photoEmptyDesc}
                        </p>
                        <Link
                          href="/gallery"
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline"
                        >
                          {dict.home.exploreGallery}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCREEN 2: BROADSHEET HAIRLINE IMPACT RIBBON (NO FLOATING SAAS CARDS)
      ===================================================================== */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {[
              {
                label: dict.stats.totalProjects,
                value: stats.totalProjects.toLocaleString(),
                live: stats.totalProjects > 0,
              },
              {
                label: dict.stats.peopleHelped,
                value: stats.verifiedBeneficiaries.toLocaleString(),
                live: stats.verifiedBeneficiaries > 0,
              },
              {
                label: dict.stats.totalDonations,
                value: formatBDT(stats.financial.totalDonationsBdt, locale),
                live: stats.financial.totalDonationsBdt > 0,
              },
              {
                label: dict.stats.totalExpenditure,
                value: formatBDT(stats.financial.totalExpensesBdt, locale),
                live: stats.financial.totalExpensesBdt > 0,
              },
              {
                label: dict.stats.activeVolunteers,
                value: stats.activeVolunteers.toLocaleString(),
                live: stats.activeVolunteers > 0,
              },
            ].map((m) => (
              <div key={m.label} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>{m.label}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      m.live ? "bg-success" : "bg-gold/70"
                    }`}
                  />
                </div>
                <div className="ledger-num mt-2 text-3xl font-extrabold text-forest dark:text-white">
                  {m.value}
                </div>
                <div className="mt-1 text-[11px] text-ink-muted">
                  {m.live ? dict.stats.verifiedOnly : dict.stats.noRecords}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCREEN 3: ASYMMETRIC STICKY EDITORIAL + INTERACTIVE INITIATIVE EXPLORER
      ===================================================================== */}
      <section className="bg-paper-grid border-b border-line py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Sticky Narrative */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <Badge variant="primary">{dict.home.aboutEyebrow}</Badge>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
                  {dict.home.aboutTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                  {t(settings.organization.story_en, settings.organization.story_bn)}
                </p>

                <div className="mt-6 space-y-3 border-l-2 border-primary/30 pl-4 text-sm">
                  <div>
                    <span className="font-bold text-ink">{dict.about.mission}: </span>
                    <span className="text-ink-secondary">
                      {t(settings.organization.mission_en, settings.organization.mission_bn)}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-ink">{dict.about.vision}: </span>
                    <span className="text-ink-secondary">
                      {t(settings.organization.vision_en, settings.organization.vision_bn)}
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <Button asChild variant="secondary">
                    <Link href="/about">
                      {dict.home.readMoreAbout}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Interactive Welfare Pillars Explorer */}
            <div className="lg:col-span-7">
              <Card className="overflow-hidden p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {locale === "bn" ? "আমাদের কর্মক্ষেত্রসমূহ" : "Core Welfare Initiatives"}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {locale === "bn" ? "বিস্তারিত দেখতে ক্লিক করুন" : "Select an initiative"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {INITIATIVE_PILLARS.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    const active = idx === activePillar;
                    return (
                      <button
                        key={pillar.key}
                        type="button"
                        onClick={() => setActivePillar(idx)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "border-forest bg-forest text-white shadow-sm"
                            : "border-line bg-page text-ink-secondary hover:border-primary/40 hover:text-ink"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {PROJECT_CATEGORIES[pillar.key][locale]}
                      </button>
                    );
                  })}
                </div>

                {/* Active Pillar Detail Panel */}
                <div className="mt-6 rounded-2xl border border-line bg-page p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-gold">
                      <PillarIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-ink">
                        {PROJECT_CATEGORIES[selectedPillar.key][locale]}
                      </h3>
                      <div className="text-xs text-primary font-medium">
                        {locale === "bn"
                          ? "এসিসি কমিউনিটি পরিচালন প্রোটোকল"
                          : "ACC Community Execution & Audit Standard"}
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                    {t(selectedPillar.detailEn, selectedPillar.detailBn)}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-forest dark:text-mint">
                      <ShieldCheck className="h-4 w-4 text-success" />
                      {t(selectedPillar.auditEn, selectedPillar.auditBn)}
                    </span>
                    <Link
                      href="/projects"
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      {dict.home.viewAllProjects}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCREEN 4: FEATURED PROJECTS OR ARCHITECTURAL EXECUTION BLUEPRINT
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="primary">
              <Layers className="h-3.5 w-3.5" />
              <span>{dict.nav.projects}</span>
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
              {dict.home.featuredProjectsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              {dict.home.featuredProjectsSubtitle}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/projects">{dict.home.viewAllProjects}</Link>
          </Button>
        </div>

        {featuredProjects.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <Card
                key={project.id}
                className="group flex flex-col overflow-hidden transition-transform hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/10] bg-surface-subtle">
                  {project.featured_image_url ? (
                    <Image
                      src={project.featured_image_url}
                      alt={t(project.title_en, project.title_bn)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="bg-architectural-forest flex h-full items-center justify-center text-gold">
                      <FolderKanban className="h-10 w-10 opacity-80" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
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
                </div>
                <CardContent className="flex flex-1 flex-col pt-5">
                  <div className="text-xs font-semibold text-primary">
                    {PROJECT_CATEGORIES[project.category][locale]}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-ink">
                    {t(project.title_en, project.title_bn)}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-secondary">
                    {t(project.summary_en, project.summary_bn)}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
                    <span className="font-semibold text-ink ledger-num">
                      {locale === "bn" ? "বাজেট:" : "Budget:"}{" "}
                      {formatBDT(project.budget_bdt, locale)}
                    </span>
                    {project.start_date ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDhakaDate(project.start_date, locale)}
                      </span>
                    ) : null}
                  </div>
                  {project.location ? (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" />
                      {t(project.location, project.location_bn)}
                    </div>
                  ) : null}
                  <div className="mt-auto pt-5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-forest"
                    >
                      {dict.home.viewDetails}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Purpose-built 4-Stage Campaign Lifecycle Dossier when DB starts fresh */
          <Card className="mt-8 overflow-hidden">
            <div className="border-b border-line bg-surface-subtle/70 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-forest dark:text-mint">
                <span className="h-2 w-2 rounded-full bg-gold" />
                <span>
                  {locale === "bn"
                    ? "প্রকল্প ডিরেক্টরি প্রস্তুত · প্রথম যাচাইকৃত প্রকল্প প্রকাশের অপেক্ষায়"
                    : "Project Directory Ready · How Every Published ACC Initiative Is Documented"}
                </span>
              </div>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-primary hover:underline"
              >
                {locale === "bn" ? "অ্যাডমিন থেকে প্রকল্প প্রকাশ করুন →" : "Publish first project in Admin →"}
              </Link>
            </div>
            <div className="grid divide-y divide-line md:grid-cols-4 md:divide-x md:divide-y-0">
              {[
                {
                  step: "Stage 01",
                  titleEn: "Budget & Scope",
                  titleBn: "বাজেট ও পরিকল্পনা",
                  bodyEn: "Target location, dates, objective, and planned BDT budget are published upfront.",
                  bodyBn: "লক্ষ্যমাত্রা, স্থান, তারিখ এবং পরিকল্পিত বাজেট শুরুতেই প্রকাশ করা হয়।",
                },
                {
                  step: "Stage 02",
                  titleEn: "Pooled Collection",
                  titleBn: "তহবিল সংগ্রহ",
                  bodyEn: "Student & community donations link directly to the project in the verified ledger.",
                  bodyBn: "শিক্ষার্থী ও দাতাদের অনুদান সরাসরি প্রকল্পের খতিয়ানে যুক্ত হয়।",
                },
                {
                  step: "Stage 03",
                  titleEn: "Dignified Delivery",
                  titleBn: "মর্যাদাপূর্ণ বিতরণ",
                  bodyEn: "Field distribution with consent-checked photography and itemized expense receipts.",
                  bodyBn: "সম্মতি-যাচাইকৃত ছবি ও ব্যয়ের রসিদসহ মাঠপর্যায়ে সহায়তা বিতরণ।",
                },
                {
                  step: "Stage 04",
                  titleEn: "Audited Closure",
                  titleBn: "নিরীক্ষিত সমাপ্তি",
                  bodyEn: "Verified beneficiary count and downloadable project PDF financial report.",
                  bodyBn: "যাচাইকৃত উপকারভোগীর সংখ্যা ও ডাউনলোডযোগ্য পিডিএফ হিসাব প্রতিবেদন।",
                },
              ].map((s) => (
                <div key={s.step} className="p-6">
                  <span className="font-mono text-xs font-bold text-primary">{s.step}</span>
                  <h3 className="mt-2 text-base font-bold text-ink">
                    {t(s.titleEn, s.titleBn)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {t(s.bodyEn, s.bodyBn)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>

      {/* =====================================================================
          SCREEN 5: DEEP FOREST FINANCIAL ACCOUNTABILITY VAULT
      ===================================================================== */}
      <section className="bg-architectural-forest border-y border-forest-deep py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/15 px-3.5 py-1 text-xs font-semibold text-gold">
                <Scale className="h-3.5 w-3.5" />
                <span>{locale === "bn" ? "নিরীক্ষাযোগ্য তহবিল" : "Radical Financial Openness"}</span>
              </div>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {dict.home.transparencyTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mint/85 sm:text-base">
                {dict.home.transparencySubtitle}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild variant="gold" size="lg" className="rounded-xl font-bold">
                  <Link href="/transparency">
                    {dict.home.openDashboard}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-xl border-white/25 bg-white/8 text-white hover:bg-white/15"
                >
                  <a href={`/api/reports/pdf?type=annual&period=${currentYear}`}>
                    <FileDown className="h-4 w-4 text-gold" />
                    {locale === "bn" ? `বার্ষিক পিডিএফ (${currentYear})` : `Annual PDF (${currentYear})`}
                  </a>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs">
                <div className="text-xs font-medium text-mint/80">
                  {dict.home.totalCollected}
                </div>
                <div className="ledger-num mt-2 text-3xl font-extrabold text-white">
                  {formatBDT(stats.financial.totalDonationsBdt, locale)}
                </div>
                <div className="mt-2 text-[11px] text-emerald-300">
                  {locale === "bn" ? "যাচাইকৃত অনুদান জমা" : "Verified ledger credits"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs">
                <div className="text-xs font-medium text-mint/80">{dict.home.totalSpent}</div>
                <div className="ledger-num mt-2 text-3xl font-extrabold text-white">
                  {formatBDT(stats.financial.totalExpensesBdt, locale)}
                </div>
                <div className="mt-2 text-[11px] text-mint/70">
                  {locale === "bn" ? "অনুমোদিত প্রকল্প ব্যয়" : "Approved project disbursements"}
                </div>
              </div>

              <div className="rounded-2xl border border-gold/45 bg-gradient-to-br from-gold/20 to-gold/5 p-6">
                <div className="text-xs font-semibold text-gold">
                  {dict.home.availableBalance}
                </div>
                <div className="ledger-num mt-2 text-3xl font-extrabold text-gold">
                  {formatBDT(stats.financial.availableBalanceBdt, locale)}
                </div>
                <div className="mt-2 text-[11px] text-gold/85">
                  {locale === "bn" ? "বর্তমান নিট তহবিল" : "Net auditable reserve"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs">
                <div className="text-xs font-medium text-mint/80">{dict.home.contributors}</div>
                <div className="ledger-num mt-2 text-3xl font-extrabold text-white">
                  {stats.financial.contributorCount}
                </div>
                <div className="mt-2 text-[11px] text-mint/70">
                  {locale === "bn" ? "গোপনীয়তা-সুরক্ষিত দাতা" : "Privacy-protected contributors"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCREEN 6: UNIFIED FIELD MEDIA & DOCUMENTARY DESK (GALLERY + YOUTUBE)
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="primary">
              <Camera className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "মাঠপর্যায়ের চিত্র ও ভিডিও" : "Field Documentation"}</span>
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
              {dict.home.recentActivitiesTitle}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              {dict.home.recentActivitiesSubtitle}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/gallery">{dict.home.exploreGallery}</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/videos">{dict.home.viewAllVideos}</Link>
            </Button>
          </div>
        </div>

        {recentImages.length > 0 || recentVideos.length > 0 ? (
          <div className="mt-8 space-y-8">
            {recentImages.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recentImages.map((img) => (
                  <Link
                    key={img.id}
                    href="/gallery"
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-subtle"
                  >
                    <Image
                      src={img.thumbnail_url || img.image_url}
                      alt={t(img.caption_en, img.caption_bn) || "ACC Community activity"}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {img.caption_en ? (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/90 to-transparent p-4 text-xs font-medium text-white">
                        {t(img.caption_en, img.caption_bn)}
                      </div>
                    ) : null}
                  </Link>
                ))}
              </div>
            ) : null}

            {recentVideos.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-3">
                {recentVideos.map((vid) => (
                  <Card key={vid.id} className="overflow-hidden">
                    <div className="relative aspect-video bg-forest">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${vid.youtube_video_id}`}
                        title={t(vid.title_en, vid.title_bn)}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                    <CardContent className="pt-4">
                      <h3 className="font-semibold text-ink">
                        {t(vid.title_en, vid.title_bn)}
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatDhakaDate(vid.published_date, locale)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          /* Single Cohesive Editorial Media Charter Split (replaces 2 stacked dashed boxes) */
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="flex flex-col justify-between p-7">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-tint text-primary">
                  <Camera className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink">{dict.nav.gallery}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {locale === "bn"
                    ? "রমজান খাদ্য বিতরণ ও সামাজিক কার্যক্রমের প্রতিটি ছবি সম্মতি ও মর্যাদা যাচাইয়ের পর অ্যালবাম আকারে এখানে প্রকাশিত হয়।"
                    : "Field albums (Ramadan drives, Eid distributions, emergency relief) are published only after dignity and consent review in Supabase Storage."}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-xs">
                <span className="text-ink-muted">
                  {locale === "bn" ? "স্টক ছবিমুক্ত নীতি" : "Zero stock-photo policy"}
                </span>
                <Link href="/gallery" className="font-bold text-primary hover:underline">
                  {dict.home.exploreGallery} →
                </Link>
              </div>
            </Card>

            <Card className="flex flex-col justify-between p-7">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-tint text-primary">
                  <PlayCircle className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink">{dict.home.videoTitle}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {locale === "bn"
                    ? "মাঠপর্যায়ের ভিডিও প্রতিবেদন ও ক্যাম্পেইন ডকুমেন্টারি গোপনীয়তা-সুরক্ষিত ইউটিউব এমবেডের মাধ্যমে প্রদর্শিত হয়।"
                    : "Campaign recaps and volunteer field reports stream through privacy-enhanced YouTube embeds linked directly to their corresponding project."}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-xs">
                <span className="text-ink-muted">youtube-nocookie.com</span>
                <Link href="/videos" className="font-bold text-primary hover:underline">
                  {dict.home.viewAllVideos} →
                </Link>
              </div>
            </Card>
          </div>
        )}
      </section>

      {/* =====================================================================
          SCREEN 7: TACTILE STUDENT VOLUNTEER INVITATION
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <ContributeWays />
        <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-surface-tint via-surface to-surface-tint/60 p-8 sm:p-12 lg:p-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-1 text-xs font-semibold text-gold">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>
                  {locale === "bn" ? "স্বেচ্ছাসেবক নিবন্ধন উন্মুক্ত" : "Student Volunteer Onboarding Open"}
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
                {dict.home.volunteerTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                {dict.home.volunteerDesc}
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-forest dark:text-mint">
                {(locale === "bn"
                  ? ["মাঠপর্যায়ে সমন্বয়", "রমজান ফুড প্যাকিং", "হিসাব ও অডিট", "ডকুমেন্টেশন ও মিডিয়া"]
                  : ["Field Coordination", "Ramadan Logistics", "Treasury & Audit", "Media & Storytelling"]
                ).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-primary/20 bg-surface px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <Button asChild size="lg" variant="primary" className="w-full rounded-xl sm:w-auto">
                <Link href="/volunteer">
                  {dict.home.volunteerButton}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full rounded-xl sm:w-auto">
                <Link href="/contact">{dict.nav.contact}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
