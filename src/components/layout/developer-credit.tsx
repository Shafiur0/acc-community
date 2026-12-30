"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ExternalLink, Github, Globe, Linkedin, Facebook, Instagram, Youtube, ZoomIn } from "lucide-react";
import { DEVELOPER_INFO } from "@/config/site";
import { useLocale } from "@/i18n/client";
import { ModalDialog } from "@/components/ui/dialog";

function SocialIcon({ kind }: { kind: string }) {
  switch (kind) {
    case "globe":
      return <Globe className="h-3.5 w-3.5" />;
    case "github":
      return <Github className="h-3.5 w-3.5" />;
    case "linkedin":
      return <Linkedin className="h-3.5 w-3.5" />;
    case "facebook":
      return <Facebook className="h-3.5 w-3.5" />;
    case "instagram":
      return <Instagram className="h-3.5 w-3.5" />;
    case "youtube":
      return <Youtube className="h-3.5 w-3.5" />;
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

/**
 * Compact pill developer credit. Click the photo to open a large zoomed view.
 */
export function DeveloperCredit() {
  const { locale } = useLocale();
  const [zoomed, setZoomed] = useState(false);
  const role = locale === "bn" ? DEVELOPER_INFO.roleBn : DEVELOPER_INFO.role;

  return (
    <div className="border-t border-line bg-page">
      <div className="mx-auto flex max-w-7xl justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-line bg-surface-subtle/70 py-2 pl-2 pr-5 shadow-[0_6px_20px_-10px_rgba(18,59,42,0.25)]">
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={locale === "bn" ? "ছবি বড় করে দেখুন" : "View photo larger"}
            className="group relative shrink-0 cursor-zoom-in"
          >
            <span className="relative block h-12 w-12 overflow-hidden rounded-full border-2 border-[#7da7ff] bg-forest transition-transform group-hover:scale-105">
              <Image
                src={DEVELOPER_INFO.photoUrl}
                alt={DEVELOPER_INFO.name}
                fill
                sizes="48px"
                className="object-cover object-top"
              />
            </span>
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-surface bg-[#1a5cff] text-white"
              aria-hidden="true"
            >
              <ZoomIn className="h-2.5 w-2.5" />
            </span>
          </button>

          <div className="min-w-0">
            <p className="text-[11px] leading-tight text-ink-muted">
              {locale === "bn" ? "ডিজাইন ও ডেভেলপমেন্ট" : "Designed & Developed by"}
            </p>
            <a
              href={DEVELOPER_INFO.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-sm font-extrabold leading-tight text-[#1a5cff] hover:underline"
            >
              {DEVELOPER_INFO.name}
            </a>
            <p className="truncate text-[11px] leading-tight text-ink-secondary">{role}</p>

            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {DEVELOPER_INFO.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${DEVELOPER_INFO.name} on ${social.label}`}
                  title={social.label}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6eeff] text-[#44546f] transition-colors hover:bg-[#1a5cff] hover:text-white dark:bg-white/10 dark:text-mint"
                >
                  <SocialIcon kind={social.key} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ModalDialog
        open={zoomed}
        onClose={() => setZoomed(false)}
        title={DEVELOPER_INFO.name}
        description={role}
        className="w-[min(92vw,26rem)]"
      >
        <div className="space-y-4">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-surface-subtle">
            <Image
              src={DEVELOPER_INFO.photoUrl}
              alt={DEVELOPER_INFO.name}
              fill
              sizes="(max-width: 640px) 92vw, 26rem"
              className="object-cover object-top"
            />
          </div>
          <a
            href={DEVELOPER_INFO.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1a5cff] hover:underline"
          >
            {locale === "bn" ? "পোর্টফোলিও দেখুন" : "Visit portfolio"}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </ModalDialog>
    </div>
  );
}
