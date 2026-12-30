import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ShieldCheck, Award } from "lucide-react";
import { getPublicMemberById } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { formatDhakaDate, pickLocale } from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ locale, dict }, member] = await Promise.all([
    getServerDictionary(),
    getPublicMemberById(id),
  ]);

  if (!member) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/members"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.common.back}
      </Link>

      <Card className="mt-6 overflow-hidden">
        <div className="h-24 bg-forest" />
        <CardContent className="relative px-6 pb-8 pt-0 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-4 border-surface bg-surface-tint shadow-sm">
              {member.avatar_url ? (
                <Image
                  src={member.avatar_url}
                  alt={pickLocale(locale, member.full_name, member.full_name_bn)}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-forest">
                  {member.full_name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-ink">
                  {pickLocale(locale, member.full_name, member.full_name_bn)}
                </h1>
                <Badge variant={member.status === "active" ? "success" : "default"}>
                  {member.status}
                </Badge>
              </div>
              <p className="text-sm font-medium text-primary">
                {pickLocale(
                  locale,
                  member.leadership_designation || member.current_role,
                  member.leadership_designation_bn || member.current_role_bn
                )}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-xl border border-line bg-page p-4 text-sm sm:grid-cols-3">
            <div>
              <div className="text-xs text-ink-muted">
                {locale === "bn" ? "সদস্যপদ ধরন" : "Category"}
              </div>
              <div className="mt-0.5 font-semibold text-ink">
                {member.membership_category}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">
                {locale === "bn" ? "যোগদানের তারিখ" : "Joining Date"}
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-ink">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {formatDhakaDate(member.joining_date, locale)}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">
                {locale === "bn" ? "সদস্য আইডি" : "Membership ID"}
              </div>
              <div className="mt-0.5 font-mono font-semibold text-ink">
                {member.show_membership_id_public && member.membership_id
                  ? member.membership_id
                  : locale === "bn"
                  ? "ব্যক্তিগত"
                  : "Private"}
              </div>
            </div>
          </div>

          {member.bio_en ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-ink">
                {locale === "bn" ? "পরিচিতি" : "Biography"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {pickLocale(locale, member.bio_en, member.bio_bn)}
              </p>
            </div>
          ) : null}

          {member.is_leadership && member.leadership_term ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-medium text-forest">
              <Award className="h-4 w-4 text-gold" />
              <span>Leadership Term: {member.leadership_term}</span>
            </div>
          ) : null}

          <div className="mt-8 flex items-center gap-2 border-t border-line pt-4 text-xs text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-success" />
            <span>
              {locale === "bn"
                ? "ব্যক্তিগত যোগাযোগের তথ্য সুরক্ষার স্বার্থে গোপন রাখা হয়েছে।"
                : "Personal contact details are never exposed in public profiles."}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
