import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ShieldCheck, Award } from "lucide-react";
import { getPublicMemberById } from "@/lib/data/public";
import { formatDhakaDate } from "@/lib/utils/format";
import { BilingualText } from "@/i18n/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await getPublicMemberById(id);

  if (!member) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/members"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        <BilingualText en="Back to Members" bn="সদস্য তালিকায় ফিরুন" />
      </Link>

      <Card className="mt-6 overflow-hidden">
        <div className="bg-architectural-forest h-28" />
        <CardContent className="relative px-6 pb-8 pt-0 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-4 border-surface bg-surface-tint shadow-md">
              {member.avatar_url ? (
                <Image
                  src={member.avatar_url}
                  alt={member.full_name}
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
                  <BilingualText en={member.full_name} bn={member.full_name_bn} />
                </h1>
                <Badge variant={member.status === "active" ? "success" : "default"}>
                  {member.status}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-primary">
                <BilingualText
                  en={member.leadership_designation || member.current_role}
                  bn={member.leadership_designation_bn || member.current_role_bn}
                />
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-xl border border-line bg-page p-4 text-sm sm:grid-cols-3">
            <div>
              <div className="text-xs text-ink-muted">
                <BilingualText en="Category" bn="সদস্যপদ ধরন" />
              </div>
              <div className="mt-0.5 font-semibold text-ink">
                {member.membership_category}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">
                <BilingualText en="Joining Date" bn="যোগদানের তারিখ" />
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-ink">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {formatDhakaDate(member.joining_date)}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">
                <BilingualText en="Membership ID" bn="সদস্য আইডি" />
              </div>
              <div className="mt-0.5 font-mono font-semibold text-ink">
                {member.show_membership_id_public && member.membership_id ? (
                  member.membership_id
                ) : (
                  <BilingualText en="Private" bn="ব্যক্তিগত" />
                )}
              </div>
            </div>
          </div>

          {member.bio_en ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-ink">
                <BilingualText en="Biography" bn="পরিচিতি" />
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                <BilingualText en={member.bio_en} bn={member.bio_bn} />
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
            <BilingualText
              en="Personal contact details are never exposed in public profiles."
              bn="ব্যক্তিগত যোগাযোগের তথ্য সুরক্ষার স্বার্থে গোপন রাখা হয়েছে।"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
