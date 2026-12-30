import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Award, Users, ShieldCheck, Globe } from "lucide-react";
import { getPublicLeadership } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { pickLocale } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { PublicMember } from "@/types/database";

export const metadata: Metadata = {
  title: "Leadership",
  description:
    "Meet the student executive leadership and committee members managing ACC Community.",
};

export const revalidate = 60;

function LeaderCard({
  member,
  locale,
  featured = false,
}: {
  member: PublicMember;
  locale: "en" | "bn";
  featured?: boolean;
}) {
  return (
    <Card
      className={
        featured
          ? "overflow-hidden border-gold/40 bg-surface shadow-sm"
          : "overflow-hidden bg-surface"
      }
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface-tint">
            {member.avatar_url ? (
              <Image
                src={member.avatar_url}
                alt={pickLocale(locale, member.full_name, member.full_name_bn)}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-bold text-forest">
                {member.full_name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <Badge variant={featured ? "gold" : "primary"}>
              {pickLocale(
                locale,
                member.leadership_designation || member.current_role,
                member.leadership_designation_bn || member.current_role_bn
              )}
            </Badge>
            <h3 className="mt-2 text-lg font-bold text-ink">
              <Link href={`/members/${member.id}`} className="hover:text-primary">
                {pickLocale(locale, member.full_name, member.full_name_bn)}
              </Link>
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              {member.leadership_term ? <span>{member.leadership_term}</span> : null}
              {member.show_membership_id_public && member.membership_id ? (
                <span className="font-mono">ID: {member.membership_id}</span>
              ) : null}
            </div>
          </div>
        </div>

        {member.bio_en ? (
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            {pickLocale(locale, member.bio_en, member.bio_bn)}
          </p>
        ) : null}

        {member.social_links && Object.keys(member.social_links).length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
            {Object.entries(member.social_links).map(([platform, url]) =>
              url ? (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs font-medium capitalize text-ink-secondary hover:text-primary"
                >
                  <Globe className="h-3 w-3" />
                  {platform}
                </a>
              ) : null
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default async function LeadershipPage() {
  const [{ locale, dict }, leaders] = await Promise.all([
    getServerDictionary(),
    getPublicLeadership(),
  ]);

  const executives = leaders.filter((l) => l.leadership_tier === "executive");
  const committee = leaders.filter((l) => l.leadership_tier !== "executive");

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.leadership}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {locale === "bn" ? "কমিউনিটি নেতৃত্ব ও কমিটি" : "Community Leadership"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {locale === "bn"
              ? "এসিসি কমিউনিটির নির্বাহী নেতৃত্ব এবং কার্যকরী কমিটির সদস্যবৃন্দ। সকল পদবী অ্যাডমিন প্যানেল থেকে হালনাগাদযোগ্য।"
              : "Accountable student leaders managing ACC Community operations, projects, and financial stewardship."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {leaders.length === 0 ? (
          <EmptyState
            icon={Award}
            title={dict.common.noData}
            description={
              locale === "bn"
                ? "এখনো কোনো নেতৃত্বের তালিকা প্রকাশিত হয়নি। অ্যাডমিন প্যানেল থেকে অনুমোদিত নেতৃত্বের তথ্য যুক্ত করলে এখানে প্রদর্শিত হবে।"
                : "No leadership appointments have been published yet. Verified executive and committee profiles added in Admin → Leadership will appear here automatically."
            }
          />
        ) : (
          <div className="space-y-12">
            {executives.length > 0 ? (
              <div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-gold" />
                  <h2 className="text-xl font-bold text-ink">
                    {locale === "bn" ? "নির্বাহী নেতৃত্ব" : "Executive Leadership"}
                  </h2>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {executives.map((member) => (
                    <LeaderCard
                      key={member.id}
                      member={member}
                      locale={locale}
                      featured
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {committee.length > 0 ? (
              <div>
                <div className="flex items-center gap-2.5">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold text-ink">
                    {locale === "bn" ? "কার্যকরী কমিটি" : "Executive & Committee Members"}
                  </h2>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {committee.map((member) => (
                    <LeaderCard key={member.id} member={member} locale={locale} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
