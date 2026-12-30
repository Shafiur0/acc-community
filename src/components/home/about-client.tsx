"use client";

import React from "react";
import Link from "next/link";
import {
  HeartHandshake,
  ShieldCheck,
  Eye,
  Compass,
  Users,
  CalendarClock,
  Utensils,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { OrganizationProfileSettings } from "@/types/database";
import { useLocale } from "@/i18n/client";
import { PageMasthead } from "@/components/layout/page-masthead";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AboutClient({ org }: { org: OrganizationProfileSettings }) {
  const { locale, dict, t } = useLocale();

  const coreValues = [
    {
      icon: ShieldCheck,
      title: locale === "bn" ? "আর্থিক স্বচ্ছতা" : "Financial Transparency",
      desc:
        locale === "bn"
          ? "প্রতিটি অনুদান ও ব্যয় অপরিবর্তনীয় খতিয়ানে নথিভুক্ত থাকে।"
          : "Every Taka received and spent is documented in an append-only auditable ledger.",
    },
    {
      icon: HeartHandshake,
      title: locale === "bn" ? "মানবিক মর্যাদা" : "Human Dignity",
      desc:
        locale === "bn"
          ? "সহায়তা গ্রহীতাদের সম্মান ও ব্যক্তিগত গোপনীয়তা সর্বদা রক্ষা করা হয়।"
          : "We serve disadvantaged families with full respect for privacy and dignity.",
    },
    {
      icon: Users,
      title: locale === "bn" ? "শিক্ষার্থী সংহতি" : "Student Solidarity",
      desc:
        locale === "bn"
          ? "ক্ষুদ্র ক্ষুদ্র অবদান একত্রিত করে বড় সামাজিক পরিবর্তন গড়া।"
          : "Small student contributions pooled together create meaningful community support.",
    },
    {
      icon: CheckCircle2,
      title: locale === "bn" ? "সত্যনিষ্ঠ প্রতিবেদন" : "Verified Reporting",
      desc:
        locale === "bn"
          ? "শুধুমাত্র যাচাইকৃত ফলাফল ও প্রকৃত আলোকচিত্র প্রকাশ করা হয়।"
          : "We publish only verified outcomes and genuine community photography.",
    },
  ];

  const focusAreas = [
    {
      icon: Utensils,
      title: locale === "bn" ? "রমজান খাদ্য বিতরণ" : "Ramadan Food Distribution",
      desc:
        locale === "bn"
          ? "রমজান মাসে অসহায় পরিবারের জন্য ইফতার ও প্রয়োজনীয় খাদ্যসামগ্রী বিতরণ।"
          : "Coordinated food packs and essential groceries for disadvantaged families during Ramadan.",
    },
    {
      icon: Sparkles,
      title: locale === "bn" ? "জরুরি ও উৎসব সহায়তা" : "Essential & Seasonal Aid",
      desc:
        locale === "bn"
          ? "ঈদ বস্ত্র বিতরণ, শীতকালীন সহায়তা এবং জরুরি প্রয়োজনে মানবিক সহযোগিতা।"
          : "Eid clothing drives, emergency household assistance, and seasonal welfare initiatives.",
    },
    {
      icon: GraduationCap,
      title: locale === "bn" ? "শিক্ষা ও কমিউনিটি উন্নয়ন" : "Education & Community Care",
      desc:
        locale === "bn"
          ? "শিক্ষা উপকরণ সহায়তা, সচেতনতা এবং পরিবেশবান্ধব কমিউনিটি কার্যক্রম।"
          : "Educational support, volunteer mobilization, and sustainable local welfare programs.",
    },
  ];

  return (
    <div>
      <PageMasthead
        eyebrowEn="Organization Profile"
        eyebrowBn="সংগঠনের পরিচিতি"
        titleEn="About ACC Community"
        titleBn="এসিসি কমিউনিটি সম্পর্কে"
        subtitleEn="A student-led social welfare and volunteer community in Bangladesh committed to compassion, dignity, and radical financial accountability."
        subtitleBn="মানবিকতা, মর্যাদা ও সম্পূর্ণ আর্থিক স্বচ্ছতায় নিবেদিত বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন স্বেচ্ছাসেবী সংগঠন।"
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Editorial Story Split */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Badge variant="primary">{dict.about.story}</Badge>
            <h2 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">
              {locale === "bn"
                ? "শিক্ষার্থীদের সম্মিলিত দায়বদ্ধতা"
                : "Rooted in Student Civic Responsibility"}
            </h2>
            {org.founding_date ? (
              <p className="mt-2 text-sm text-ink-muted">{org.founding_date}</p>
            ) : null}
          </div>
          <div className="lg:col-span-8">
            <Card className="p-7 sm:p-9">
              <p className="whitespace-pre-line text-base leading-relaxed text-ink-secondary">
                {t(org.story_en, org.story_bn)}
              </p>
            </Card>
          </div>
        </div>

        {/* Mission & Vision Dossier */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Card className="border-primary/20 p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-ink">{dict.about.mission}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {t(org.mission_en, org.mission_bn)}
            </p>
          </Card>

          <Card className="border-primary/20 p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-ink">{dict.about.vision}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {t(org.vision_en, org.vision_bn)}
            </p>
          </Card>
        </div>

        {/* Core Values */}
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold text-ink">{dict.about.values}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {coreValues.map((val) => {
              const Icon = val.icon;
              return (
                <Card key={val.title} className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-ink">{val.title}</h3>
                      <p className="mt-1.5 text-sm text-ink-secondary">{val.desc}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* What We Do */}
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold text-ink">{dict.about.whatWeDo}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {focusAreas.map((area) => {
              const Icon = area.icon;
              return (
                <Card key={area.title} className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-ink">{area.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{area.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Architectural Forest Commitment Vault */}
        <div className="bg-architectural-forest mt-16 rounded-3xl border border-forest-deep p-8 text-white sm:p-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">{dict.about.commitment}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mint/90 sm:text-base">
            {t(org.commitment_en, org.commitment_bn)}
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
              className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/volunteer">{dict.nav.volunteerCta}</Link>
            </Button>
          </div>
        </div>

        {/* Community Timeline */}
        <div className="mt-16">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-extrabold text-ink">{dict.about.timeline}</h2>
          </div>

          {org.timeline && org.timeline.length > 0 ? (
            <ol className="mt-6 space-y-4 border-l-2 border-primary/30 pl-6">
              {org.timeline.map((item, idx) => (
                <li key={`${item.year}-${idx}`} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-primary" />
                  <Card>
                    <CardContent className="p-5">
                      <Badge variant="gold">{item.year}</Badge>
                      <h3 className="mt-2 font-bold text-ink">
                        {t(item.title_en, item.title_bn)}
                      </h3>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {t(item.description_en, item.description_bn)}
                      </p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          ) : (
            <Card className="mt-6 p-6 text-sm text-ink-secondary">
              {dict.about.timelineEmpty}
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
