"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, ShieldCheck, Lock, FileSpreadsheet } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DeveloperCredit } from "@/components/layout/developer-credit";
import { useLocale } from "@/i18n/client";
import type { ContactInfoSettings } from "@/types/database";

export function FooterClient({ contact }: { contact: ContactInfoSettings }) {
  const { locale, dict, t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <>
      <DeveloperCredit />

      <footer className="bg-architectural-forest border-t border-forest-deep text-white">
        <div className="border-b border-white/10 bg-black/15">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 text-xs text-mint/85 sm:grid-cols-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-gold" />
              <span>
                {locale === "bn"
                  ? "PostgreSQL ট্রিগার দ্বারা অপরিবর্তনীয় খতিয়ান সুরক্ষিত"
                  : "Immutable ledger enforced by PostgreSQL database triggers"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" />
              <span>
                {locale === "bn"
                  ? "বড় ব্যয়ে দ্বৈত কর্মকর্তার অনুমোদন বাধ্যতামূলক"
                  : "Two-person officer verification on high-value expenditures"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-gold" />
              <span>
                {locale === "bn"
                  ? "তাৎক্ষণিক পিডিএফ অডিট রিপোর্ট (BDT / ৳ · Asia/Dhaka)"
                  : "Live downloadable PDF financial reports (BDT / ৳ · Asia/Dhaka)"}
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <BrandLogo inverted />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-mint/85">
                {dict.footer.description}
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/6 px-3.5 py-1.5 text-xs font-medium text-gold">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {locale === "bn"
                    ? "অপরিবর্তনীয় আর্থিক স্বচ্ছতা খতিয়ান (৳)"
                    : "Append-Only Financial Ledger (BDT / ৳)"}
                </span>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold">
                {dict.footer.quickLinks}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
                {[
                  { href: "/about", label: dict.nav.about },
                  { href: "/projects", label: dict.nav.projects },
                  { href: "/gallery", label: dict.nav.gallery },
                  { href: "/videos", label: dict.nav.videos },
                  { href: "/transparency", label: dict.nav.transparency },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold">
                {dict.footer.organization}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
                {[
                  { href: "/leadership", label: dict.nav.leadership },
                  { href: "/members", label: dict.nav.members },
                  { href: "/volunteer", label: dict.nav.volunteerCta },
                  { href: "/assistant", label: dict.nav.assistant },
                  { href: "/admin/dashboard", label: dict.nav.adminPortal },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold">
                {dict.footer.contact}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>{t(contact.address_en, contact.address_bn)}</span>
                </li>
                {contact.email ? (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-gold" />
                    <a href={`mailto:${contact.email}`} className="hover:text-white">
                      {contact.email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-mint/75 sm:flex-row">
            <p>
              © {year} ACC Community. {dict.footer.rights}
            </p>
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="hover:text-white">
                {dict.footer.privacy}
              </Link>
              <Link href="/terms" className="hover:text-white">
                {dict.footer.terms}
              </Link>
              <Link href="/contact" className="hover:text-white">
                {dict.nav.contact}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
