import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Users, ShieldCheck, Globe } from "lucide-react";
import { getPublicLeadership } from "@/lib/data/public";
import { BilingualText } from "@/i18n/client";
import { PageMasthead } from "@/components/layout/page-masthead";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicMember } from "@/types/database";

export const metadata: Metadata = {
  title: "Leadership",
  description:
    "Meet the student executive leadership and committee members managing ACC Community.",
};

export const revalidate = 60;

const GOVERNANCE_ROLES = [
  {
    roleEn: "President",
    roleBn: "সভাপতি",
    scopeEn: "Overall strategic oversight, project approvals, and second-person high-value expense authorization.",
    scopeBn: "সামগ্রিক তত্ত্বাবধান, প্রকল্প অনুমোদন এবং বড় ব্যয়ে দ্বিতীয় অনুমোদনকারী।",
  },
  {
    roleEn: "Vice President",
    roleBn: "সহ-সভাপতি",
    scopeEn: "Supports executive coordination, volunteer mobilization, and campaign planning.",
    scopeBn: "নির্বাহী সমন্বয়, স্বেচ্ছাসেবক পরিচালনা এবং ক্যাম্পেইন পরিকল্পনায় সহায়তা।",
  },
  {
    roleEn: "General Secretary",
    roleBn: "সাধারণ সম্পাদক",
    scopeEn: "Manages member onboarding, volunteer application reviews, meetings, and official announcements.",
    scopeBn: "সদস্য নিবন্ধন, স্বেচ্ছাসেবক আবেদন পর্যালোচনা, সভা ও ঘোষণা পরিচালনা।",
  },
  {
    roleEn: "Treasurer",
    roleBn: "কোষাধ্যক্ষ",
    scopeEn: "Stewards donations, private expense receipts, append-only ledger postings, and audited financial reports.",
    scopeBn: "অনুদান যাচাই, ব্যয়ের রসিদ সংরক্ষণ, অপরিবর্তনীয় খতিয়ান ও আর্থিক প্রতিবেদন প্রস্তুত।",
  },
  {
    roleEn: "Organizing & PR Secretaries",
    roleBn: "সাংগঠনিক ও প্রচার সম্পাদক",
    scopeEn: "Field logistics, Ramadan pack assembly, dignity-checked photography, and community outreach.",
    scopeBn: "মাঠপর্যায়ের ব্যবস্থাপনা, রমজান বিতরণ সমন্বয় এবং মর্যাদাপূর্ণ ডকুমেন্টেশন।",
  },
  {
    roleEn: "Executive Committee Members",
    roleBn: "কার্যকরী পরিষদ সদস্যবৃন্দ",
    scopeEn: "Student representatives participating in field execution and peer review.",
    scopeBn: "মাঠপর্যায়ের বাস্তবায়ন ও তদারকিতে যুক্ত শিক্ষার্থী প্রতিনিধি।",
  },
];

function LeaderCard({
  member,
  featured = false,
}: {
  member: PublicMember;
  featured?: boolean;
}) {
  return (
    <Card
      className={
        featured
          ? "overflow-hidden border-gold/45 bg-surface shadow-md"
          : "overflow-hidden bg-surface"
      }
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface-tint">
            {member.avatar_url ? (
              <Image
                src={member.avatar_url}
                alt={member.full_name}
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
              <BilingualText
                en={member.leadership_designation || member.current_role}
                bn={member.leadership_designation_bn || member.current_role_bn}
              />
            </Badge>
            <h3 className="mt-2 text-lg font-bold text-ink">
              <Link href={`/members/${member.id}`} className="hover:text-primary">
                <BilingualText en={member.full_name} bn={member.full_name_bn} />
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
            <BilingualText en={member.bio_en} bn={member.bio_bn} />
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
  const leaders = await getPublicLeadership();
  const executives = leaders.filter((l) => l.leadership_tier === "executive");
  const committee = leaders.filter((l) => l.leadership_tier !== "executive");

  return (
    <div>
      <PageMasthead
        eyebrowEn="Governance & Stewardship"
        eyebrowBn="নেতৃত্ব ও পরিচালনা পর্ষদ"
        titleEn="Community Leadership"
        titleBn="কমিউনিটি নেতৃত্ব ও কমিটি"
        subtitleEn="Accountable student officers managing ACC Community operations, field outreach, and two-person financial verification."
        subtitleBn="এসিসি কমিউনিটির নির্বাহী নেতৃত্ব এবং কার্যকরী কমিটির সদস্যবৃন্দ। সকল পদবী অ্যাডমিন প্যানেল থেকে হালনাগাদযোগ্য।"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {leaders.length > 0 ? (
          <div className="space-y-12">
            {executives.length > 0 ? (
              <div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-gold" />
                  <h2 className="text-xl font-bold text-ink">
                    <BilingualText en="Executive Leadership" bn="নির্বাহী নেতৃত্ব" />
                  </h2>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {executives.map((member) => (
                    <LeaderCard key={member.id} member={member} featured />
                  ))}
                </div>
              </div>
            ) : null}

            {committee.length > 0 ? (
              <div>
                <div className="flex items-center gap-2.5">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold text-ink">
                    <BilingualText
                      en="Executive & Committee Members"
                      bn="কার্যকরী কমিটি"
                    />
                  </h2>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {committee.map((member) => (
                    <LeaderCard key={member.id} member={member} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          /* Governance Role Architecture Overview (no invented names!) */
          <div className="space-y-6">
            <Card className="border-primary/20 bg-surface-tint/40 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge variant="primary">
                    <BilingualText
                      en="Official Committee Structure"
                      bn="কমিটি কাঠামো"
                    />
                  </Badge>
                  <h2 className="mt-2 text-lg font-bold text-ink">
                    <BilingualText
                      en="Leadership Appointments Ready for Publication"
                      bn="নেতৃত্ব পর্ষদের তালিকা প্রকাশের অপেক্ষায়"
                    />
                  </h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    <BilingualText
                      en="We never display placeholder or fictional officer names. Once verified committee appointments are published in Admin → Leadership, profiles appear here automatically."
                      bn="আমরা কখনো কাল্পনিক নাম প্রকাশ করি না। অ্যাডমিন → নেতৃত্ব থেকে অনুমোদিত কর্মকর্তাদের প্রোফাইল যুক্ত করলে এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।"
                    />
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {GOVERNANCE_ROLES.map((item) => (
                <Card key={item.roleEn} className="p-6">
                  <Badge variant="gold">
                    <BilingualText en="Committee Office" bn="পদবী কাঠামো" />
                  </Badge>
                  <h3 className="mt-3 text-lg font-bold text-ink">
                    <BilingualText en={item.roleEn} bn={item.roleBn} />
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    <BilingualText en={item.scopeEn} bn={item.scopeBn} />
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
