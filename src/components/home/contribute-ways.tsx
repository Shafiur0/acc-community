"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Banknote, Smartphone, Landmark, HandCoins, UserCheck, BookOpenCheck } from "lucide-react";
import { useLocale } from "@/i18n/client";
import { Button } from "@/components/ui/button";

export function ContributeWays() {
  const { t } = useLocale();

  const methods = [
    { icon: Banknote, en: "Cash", bn: "নগদ অর্থ" },
    { icon: Smartphone, en: "bKash", bn: "বিকাশ" },
    { icon: Smartphone, en: "Nagad", bn: "নগদ" },
    { icon: Landmark, en: "Bank Transfer", bn: "ব্যাংক ট্রান্সফার" },
  ];

  const steps = [
    {
      icon: HandCoins,
      titleEn: "Give any amount",
      titleBn: "যেকোনো অংকের অনুদান দিন",
      bodyEn: "No minimum. Even ৳50 helps. You can stay anonymous.",
      bodyBn: "কোনো ন্যূনতম সীমা নেই। ৫০ টাকাও মূল্যবান। চাইলে নাম গোপন রাখতে পারেন।",
    },
    {
      icon: UserCheck,
      titleEn: "Treasurer verifies",
      titleBn: "কোষাধ্যক্ষ যাচাই করেন",
      bodyEn: "Every contribution is checked by hand. No online gateway is active yet.",
      bodyBn: "প্রতিটি অনুদান হাতে যাচাই করা হয়। এখনো অনলাইন পেমেন্ট গেটওয়ে চালু নেই।",
    },
    {
      icon: BookOpenCheck,
      titleEn: "Appears in the public ledger",
      titleBn: "পাবলিক খতিয়ানে যুক্ত হয়",
      bodyEn: "The entry is posted to the append-only ledger and cannot be silently edited.",
      bodyBn: "লেনদেনটি অপরিবর্তনীয় খতিয়ানে যুক্ত হয়; গোপনে বদলানো যায় না।",
    },
  ];

  return (
    <div className="mb-10 overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="grid gap-0 lg:grid-cols-12">
        <div className="bg-architectural-forest p-8 text-white lg:col-span-4 lg:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("Want to contribute?", "অনুদান দিতে চান?")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-mint/85">
            {t(
              "Small student contributions, pooled together, fund our Ramadan food packs and relief work.",
              "শিক্ষার্থীদের ছোট ছোট অবদান একত্রিত হয়েই আমাদের রমজান খাদ্য বিতরণ ও ত্রাণ কার্যক্রম চলে।"
            )}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {methods.map((m) => {
              const Icon = m.icon;
              return (
                <span
                  key={m.en}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold"
                >
                  <Icon className="h-3.5 w-3.5 text-gold" />
                  {t(m.en, m.bn)}
                </span>
              );
            })}
          </div>
          <Button asChild variant="gold" className="mt-6 rounded-xl font-bold">
            <Link href="/contact">
              {t("Contact the Treasurer", "কোষাধ্যক্ষের সাথে যোগাযোগ")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <ol className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0 lg:col-span-8">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.titleEn} className="p-6 lg:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-tint text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{t(s.titleEn, s.titleBn)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {t(s.bodyEn, s.bodyBn)}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
