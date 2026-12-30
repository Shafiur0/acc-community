import type { Metadata } from "next";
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
} from "lucide-react";
import { getPublicSettings } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { pickLocale } from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about ACC Community's mission, vision, core values, and commitment to transparent student-led social welfare in Bangladesh.",
};

export default async function AboutPage() {
  const [{ locale, dict }, settings] = await Promise.all([
    getServerDictionary(),
    getPublicSettings(),
  ]);

  const org = settings.organization;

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
      {/* Header Banner */}
      <section className="border-b border-line bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.about}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-5xl">
            {dict.about.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            {dict.about.subtitle}
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-bold text-ink">{dict.about.story}</h2>
            {org.founding_date ? (
              <p className="mt-2 text-sm text-ink-muted">{org.founding_date}</p>
            ) : null}
          </div>
          <div className="lg:col-span-8">
            <Card className="p-6 sm:p-8">
              <p className="whitespace-pre-line text-base leading-relaxed text-ink-secondary">
                {pickLocale(locale, org.story_en, org.story_bn)}
              </p>
            </Card>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Card className="p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-tint text-primary">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-ink">{dict.about.mission}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {pickLocale(locale, org.mission_en, org.mission_bn)}
            </p>
          </Card>

          <Card className="p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-tint text-primary">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-ink">{dict.about.vision}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {pickLocale(locale, org.vision_en, org.vision_bn)}
            </p>
          </Card>
        </div>

        {/* Core Values */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-ink">{dict.about.values}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {coreValues.map((val) => {
              const Icon = val.icon;
              return (
                <Card key={val.title} className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink">{val.title}</h3>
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
          <h2 className="text-2xl font-bold text-ink">{dict.about.whatWeDo}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {focusAreas.map((area) => {
              const Icon = area.icon;
              return (
                <Card key={area.title} className="p-6">
                  <Icon className="h-6 w-6 text-primary" />
                  <h3 className="mt-4 font-semibold text-ink">{area.title}</h3>
                  <p className="mt-2 text-sm text-ink-secondary">{area.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Our Commitment */}
        <div className="mt-16 rounded-3xl bg-forest p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold">{dict.about.commitment}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mint/90 sm:text-base">
            {pickLocale(locale, org.commitment_en, org.commitment_bn)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="gold">
              <Link href="/transparency">{dict.home.openDashboard}</Link>
            </Button>
            <Button asChild variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20">
              <Link href="/volunteer">{dict.nav.volunteerCta}</Link>
            </Button>
          </div>
        </div>

        {/* Community Timeline */}
        <div className="mt-16">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-ink">{dict.about.timeline}</h2>
          </div>

          {org.timeline && org.timeline.length > 0 ? (
            <ol className="mt-6 space-y-4 border-l-2 border-primary/25 pl-6">
              {org.timeline.map((item, idx) => (
                <li key={`${item.year}-${idx}`} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-primary" />
                  <Card>
                    <CardContent className="p-5">
                      <Badge variant="gold">{item.year}</Badge>
                      <h3 className="mt-2 font-semibold text-ink">
                        {pickLocale(locale, item.title_en, item.title_bn)}
                      </h3>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {pickLocale(locale, item.description_en, item.description_bn)}
                      </p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          ) : (
            <Card className="mt-6 p-6 text-sm text-ink-muted">
              {dict.about.timelineEmpty}
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
