import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, HeartHandshake, ArrowRight } from "lucide-react";
import { getPublicSettings } from "@/lib/data/public";
import { BilingualText } from "@/i18n/client";
import { PageMasthead } from "@/components/layout/page-masthead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ACC Community for volunteering, partnerships, or financial transparency inquiries.",
};

export const revalidate = 60;

export default async function ContactPage() {
  const settings = await getPublicSettings();

  return (
    <div>
      <PageMasthead
        eyebrowEn="Community Desk"
        eyebrowBn="যোগাযোগ"
        titleEn="Contact ACC Community"
        titleBn="এসিসি কমিউনিটির সাথে যোগাযোগ"
        subtitleEn="Reach out for volunteer onboarding, community partnerships, or financial transparency inquiries."
        subtitleBn="স্বেচ্ছাসেবক হিসেবে যুক্ত হতে, প্রকল্প সম্পর্কে জানতে বা আর্থিক স্বচ্ছতা বিষয়ে অনুসন্ধানের জন্য আমাদের সাথে যোগাযোগ করুন।"
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-bold text-ink">
              <BilingualText en="Location" bn="অবস্থান" />
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              <BilingualText
                en={settings.contact.address_en}
                bn={settings.contact.address_bn}
              />
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-bold text-ink">
              <BilingualText en="Official Email" bn="অফিসিয়াল ইমেইল" />
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {settings.contact.email ? (
                <a href={`mailto:${settings.contact.email}`} className="font-medium text-primary hover:underline">
                  {settings.contact.email}
                </a>
              ) : (
                <BilingualText
                  en="Configure official email in Admin → Website Settings."
                  bn="অ্যাডমিন → ওয়েবসাইট সেটিংস থেকে অফিসিয়াল ইমেইল যুক্ত করুন।"
                />
              )}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-bold text-ink">
              <BilingualText en="Phone" bn="ফোন" />
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {settings.contact.phone ? (
                settings.contact.phone
              ) : (
                <BilingualText
                  en="Configure official phone in Admin → Website Settings."
                  bn="অ্যাডমিন → ওয়েবসাইট সেটিংস থেকে ফোন নম্বর যুক্ত করুন।"
                />
              )}
            </p>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-7">
              <HeartHandshake className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-bold text-ink">
                <BilingualText en="Become a Volunteer" bn="স্বেচ্ছাসেবক হোন" />
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                <BilingualText
                  en="Students and supporters can submit a volunteer application directly online for committee review."
                  bn="শিক্ষার্থী ও শুভাকাঙ্ক্ষীরা সরাসরি অনলাইনে স্বেচ্ছাসেবক আবেদন জমা দিতে পারেন।"
                />
              </p>
              <Button asChild className="mt-5" variant="primary" size="sm">
                <Link href="/volunteer">
                  <BilingualText en="Apply as a Volunteer" bn="আবেদন করুন" />
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-7">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-bold text-ink">
                <BilingualText en="Contribution Guidance" bn="অনুদান প্রদানের নির্দেশনা" />
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                <BilingualText
                  en={settings.donationInstructions.notice_en}
                  bn={settings.donationInstructions.notice_bn}
                />
              </p>
              <Button asChild className="mt-5" variant="secondary" size="sm">
                <Link href="/transparency">
                  <BilingualText
                    en="Open Financial Dashboard"
                    bn="সম্পূর্ণ আর্থিক ড্যাশবোর্ড"
                  />
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
