"use client";

import React from "react";
import Image from "next/image";
import { Code2, Github, Globe, Linkedin, Facebook, Instagram, Youtube } from "lucide-react";
import { DEVELOPER_INFO } from "@/config/site";
import { useLocale } from "@/i18n/client";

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

/**
 * Pill-shaped developer credit: ringed avatar with badge, blue name, role line, round social buttons.
 */
export function DeveloperCredit() {
  const { locale } = useLocale();

  return (
    <div className="border-t border-line bg-page">
      <div className="mx-auto flex max-w-7xl justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex w-full max-w-2xl flex-col items-center gap-5 rounded-[2rem] border border-line bg-surface-subtle/70 p-5 shadow-[0_8px_30px_-12px_rgba(18,59,42,0.18)] sm:flex-row sm:rounded-full sm:py-4 sm:pl-4 sm:pr-8">
          <div className="relative shrink-0">
            <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full border-[3px] border-[#7da7ff] bg-forest shadow-sm">
              <Image
                src={DEVELOPER_INFO.photoUrl}
                alt={DEVELOPER_INFO.name}
                fill
                sizes="72px"
                className="object-cover object-top"
              />
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-[#1a5cff] text-white"
              aria-hidden="true"
            >
              <Code2 className="h-3 w-3" />
            </span>
          </div>

          <div className="min-w-0 text-center sm:text-left">
            <p className="text-[13px] text-ink-muted">
              {locale === "bn" ? "ডিজাইন ও ডেভেলপমেন্ট" : "Designed & Developed by"}
            </p>
            <a
              href={DEVELOPER_INFO.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xl font-extrabold tracking-tight text-[#1a5cff] hover:underline"
            >
              {DEVELOPER_INFO.name}
            </a>
            <p className="text-[13px] text-ink-secondary">
              {locale === "bn" ? DEVELOPER_INFO.roleBn : DEVELOPER_INFO.role}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {DEVELOPER_INFO.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${DEVELOPER_INFO.name} on ${social.label}`}
                  title={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6eeff] text-[#44546f] transition-all hover:-translate-y-0.5 hover:bg-[#1a5cff] hover:text-white dark:bg-white/10 dark:text-mint"
                >
                  <SocialIcon kind={social.key} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
