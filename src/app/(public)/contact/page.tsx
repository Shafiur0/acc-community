import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, HeartHandshake, ArrowRight } from "lucide-react";
import { getPublicSettings } from "@/lib/data/public";
import { getServerDictionary } from "@/i18n/server";
import { pickLocale } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact ACC Community for volunteering, partnerships, or financial transparency inquiries.",
};

export default async function ContactPage() {
  const [{ locale, dict }, settings] = await Promise.all([
    getServerDictionary(),
    getPublicSettings(),
  ]);

  return (
    <div>
      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">{dict.nav.contact}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-4xl">
            {locale === "bn" ? "এসিসি কমিউনিটির সাথে যোগাযোগ" : "Contact ACC Community"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-secondary sm:text-base">
            {locale === "bn"
              ? "স্বেচ্ছাসেবক হিসেবে যুক্ত হতে, প্রকল্প সম্পর্কে জানতে বা আর্থিক স্বচ্ছতা বিষয়ে অনুসন্ধানের জন্য আমাদের সাথে যোগাযোগ করুন।"
              : "Reach out for volunteer onboarding, community partnerships, or financial transparency inquiries."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <MapPin className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-semibold text-ink">
              {locale === "bn" ? "অবস্থান" : "Location"}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {pickLocale(locale, settings.contact.address_en, settings.contact.address_bn)}
            </p>
          </Card>

          <Card className="p-6">
            <Mail className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-semibold text-ink">
              {locale === "bn" ? "ইমেইল" : "Email"}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {settings.contact.email ? (
                <a href={`mailto:${settings.contact.email}`} className="text-primary hover:underline">
                  {settings.contact.email}
                </a>
              ) : locale === "bn" ? (
                "অ্যাডমিন → ওয়েবসাইট সেটিংস থেকে অফিসিয়াল ইমেইল যুক্ত করুন।"
              ) : (
                "Official email can be configured in Admin → Website Settings."
              )}
            </p>
          </Card>

          <Card className="p-6">
            <Phone className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-semibold text-ink">
              {locale === "bn" ? "ফোন" : "Phone"}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {settings.contact.phone
                ? settings.contact.phone
                : locale === "bn"
                ? "অ্যাডমিন → ওয়েবসাইট সেটিংস থেকে ফোন নম্বর যুক্ত করুন।"
                : "Official phone number can be configured in Admin → Website Settings."}
            </p>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <HeartHandshake className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-bold text-ink">
                {dict.nav.volunteerCta}
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                {dict.home.volunteerDesc}
              </p>
              <Button asChild className="mt-4" variant="primary" size="sm">
                <Link href="/volunteer">
                  {dict.home.volunteerButton}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h3 className="mt-3 text-lg font-bold text-ink">
                {dict.transparency.donationGuidanceTitle}
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                {pickLocale(
                  locale,
                  settings.donationInstructions.notice_en,
                  settings.donationInstructions.notice_bn
                )}
              </p>
              <Button asChild className="mt-4" variant="secondary" size="sm">
                <Link href="/transparency">
                  {dict.home.openDashboard}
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
