import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Globe,
  Github,
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DEVELOPER_INFO } from "@/config/site";
import { getServerDictionary } from "@/i18n/server";
import { getPublicSettings } from "@/lib/data/public";
import { pickLocale } from "@/lib/utils/format";

function SocialIcon({ kind }: { kind: string }) {
  switch (kind) {
    case "globe":
      return <Globe className="h-4 w-4" />;
    case "github":
      return <Github className="h-4 w-4" />;
    case "linkedin":
      return <Linkedin className="h-4 w-4" />;
    case "facebook":
      return <Facebook className="h-4 w-4" />;
    case "instagram":
      return <Instagram className="h-4 w-4" />;
    case "youtube":
      return <Youtube className="h-4 w-4" />;
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

export async function Footer() {
  const [{ locale, dict }, settings] = await Promise.all([
    getServerDictionary(),
    getPublicSettings(),
  ]);

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-forest/20 bg-forest text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Mission */}
          <div className="lg:col-span-4">
            <BrandLogo inverted />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mint/85">
              {dict.footer.description}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-gold">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {locale === "bn"
                  ? "অপরিবর্তনীয় আর্থিক স্বচ্ছতা খতিয়ান (৳)"
                  : "Append-Only Financial Ledger (BDT / ৳)"}
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-gold">{dict.footer.quickLinks}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  {dict.nav.projects}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  {dict.nav.gallery}
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-white transition-colors">
                  {dict.nav.videos}
                </Link>
              </li>
              <li>
                <Link href="/transparency" className="hover:text-white transition-colors">
                  {dict.nav.transparency}
                </Link>
              </li>
            </ul>
          </div>

          {/* Organization Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-gold">{dict.footer.organization}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-mint/85">
              <li>
                <Link href="/leadership" className="hover:text-white transition-colors">
                  {dict.nav.leadership}
                </Link>
              </li>
              <li>
                <Link href="/members" className="hover:text-white transition-colors">
                  {dict.nav.members}
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="hover:text-white transition-colors">
                  {dict.nav.volunteerCta}
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:text-white transition-colors">
                  {dict.nav.assistant}
                </Link>
              </li>
              <li>
                <Link href="/admin/dashboard" className="hover:text-white transition-colors">
                  {dict.nav.adminPortal}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Developer Card */}
          <div className="space-y-6 lg:col-span-4">
            <div>
              <h3 className="text-sm font-semibold text-gold">{dict.footer.contact}</h3>
              <ul className="mt-3 space-y-2 text-sm text-mint/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>
                    {pickLocale(locale, settings.contact.address_en, settings.contact.address_bn)}
                  </span>
                </li>
                {settings.contact.email ? (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-gold" />
                    <a
                      href={`mailto:${settings.contact.email}`}
                      className="hover:text-white transition-colors"
                    >
                      {settings.contact.email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>

            {/* Developer Credit Card */}
            <div className="rounded-2xl border border-white/15 bg-white/6 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                {dict.footer.developerTitle}
              </div>
              <div className="mt-3 flex items-center gap-3.5">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gold/40 bg-forest">
                  <Image
                    src={DEVELOPER_INFO.photoUrl}
                    alt={DEVELOPER_INFO.name}
                    fill
                    sizes="56px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <a
                    href={DEVELOPER_INFO.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-gold transition-colors"
                  >
                    <span className="truncate">{DEVELOPER_INFO.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <p className="text-xs text-mint/80">
                    {locale === "bn" ? DEVELOPER_INFO.roleBn : DEVELOPER_INFO.role}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {DEVELOPER_INFO.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${DEVELOPER_INFO.name} on ${social.label}`}
                    title={social.label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-mint/90 transition-colors hover:border-gold/50 hover:bg-gold/15 hover:text-gold"
                  >
                    <SocialIcon kind={social.key} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-mint/75 sm:flex-row">
          <p>
            © {year} ACC Community. {dict.footer.rights}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white transition-colors">
              {dict.footer.privacy}
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              {dict.footer.terms}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              {dict.nav.contact}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
