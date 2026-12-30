import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, UserPlus } from "lucide-react";
import { getPublicMembers } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { MembersDirectory } from "@/components/home/members-directory";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Members Directory",
  description:
    "Searchable public directory of verified ACC Community members and volunteers.",
};

export const revalidate = 60;

export default async function MembersPage() {
  const [{ locale, dict }, members] = await Promise.all([
    getServerDictionary(),
    getPublicMembers(),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <div>
            <Badge variant="primary">{dict.nav.members}</Badge>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
              {locale === "bn" ? "কমিউনিটি সদস্য তালিকা" : "Member Directory"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
              {locale === "bn"
                ? "ব্যক্তিগত ফোন নম্বর, ইমেইল বা ঠিকানা কখনো প্রকাশ্যে দেখানো হয় না।"
                : "Verified active and alumni members of ACC Community. Personal phone numbers, email addresses, and home addresses are strictly protected."}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <ShieldCheck className="h-4 w-4 text-success" />
              <span>
                {locale === "bn"
                  ? "ব্যক্তিগত তথ্য সুরক্ষিত"
                  : "Privacy-first public directory"}
              </span>
            </div>
          </div>
          <Button asChild variant="primary">
            <Link href="/volunteer">
              <UserPlus className="h-4 w-4" />
              {dict.nav.volunteerCta}
            </Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <MembersDirectory members={members} />
      </section>
    </div>
  );
}
