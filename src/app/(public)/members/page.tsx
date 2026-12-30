import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { getPublicMembers } from "@/lib/data/public";
import { BilingualText } from "@/i18n/client";
import { PageMasthead } from "@/components/layout/page-masthead";
import { MembersDirectory } from "@/components/home/members-directory";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Members Directory",
  description:
    "Searchable public directory of verified ACC Community members and volunteers.",
};

export const revalidate = 60;

export default async function MembersPage() {
  const members = await getPublicMembers();

  return (
    <div>
      <PageMasthead
        eyebrowEn="Privacy-Safe Member Roster"
        eyebrowBn="সদস্য ডিরেক্টরি"
        titleEn="Member Directory"
        titleBn="কমিউনিটি সদস্য তালিকা"
        subtitleEn="Verified active and alumni members of ACC Community. Personal phone numbers, email addresses, and home addresses are strictly protected by database column permissions."
        subtitleBn="ব্যক্তিগত ফোন নম্বর, ইমেইল বা ঠিকানা কখনো প্রকাশ্যে দেখানো হয় না—শুধুমাত্র অনুমোদিত সদস্য প্রোফাইল প্রদর্শিত হয়।"
        rightSlot={
          <Button asChild variant="gold" size="lg" className="rounded-xl font-bold">
            <Link href="/volunteer">
              <UserPlus className="h-4 w-4" />
              <BilingualText en="Become a Volunteer" bn="স্বেচ্ছাসেবক হোন" />
            </Link>
          </Button>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <MembersDirectory members={members} />
      </section>
    </div>
  );
}
