"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { useLocale } from "@/i18n/client";

export function PageMasthead({
  eyebrowEn,
  eyebrowBn,
  titleEn,
  titleBn,
  subtitleEn,
  subtitleBn,
  rightSlot,
  variant = "forest",
}: {
  eyebrowEn: string;
  eyebrowBn: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  rightSlot?: React.ReactNode;
  variant?: "forest" | "paper";
}) {
  const { locale, t } = useLocale();
  const isForest = variant === "forest";

  return (
    <section
      className={
        isForest
          ? "bg-architectural-forest relative overflow-hidden border-b border-forest-deep text-white"
          : "bg-paper-grid relative overflow-hidden border-b border-line bg-surface"
      }
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <Link
                href="/"
                className={
                  isForest
                    ? "text-mint/75 hover:text-white transition-colors"
                    : "text-ink-muted hover:text-primary transition-colors"
                }
              >
                {locale === "bn" ? "হোম" : "Home"}
              </Link>
              <ChevronRight
                className={
                  isForest ? "h-3.5 w-3.5 text-mint/50" : "h-3.5 w-3.5 text-ink-muted"
                }
              />
              <span
                className={
                  isForest
                    ? "inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-white/8 px-3 py-0.5 font-semibold text-gold"
                    : "inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-surface-tint px-3 py-0.5 font-semibold text-forest"
                }
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t(eyebrowEn, eyebrowBn)}
              </span>
            </div>

            <h1
              className={
                isForest
                  ? "mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]"
                  : "mt-4 text-3xl font-extrabold tracking-tight text-forest dark:text-white sm:text-5xl sm:leading-[1.12]"
              }
            >
              {t(titleEn, titleBn)}
            </h1>

            <p
              className={
                isForest
                  ? "mt-4 max-w-2xl text-base leading-relaxed text-mint/85 sm:text-lg"
                  : "mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg"
              }
            >
              {t(subtitleEn, subtitleBn)}
            </p>
          </div>

          {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
        </div>
      </div>
    </section>
  );
}
