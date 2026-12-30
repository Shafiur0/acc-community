"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { dictionaries, type Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/types/database";
import { pickLocale } from "@/lib/utils/format";

interface LocaleContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (next: Locale) => void;
  t: (enText: string | null | undefined, bnText?: string | null) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale = "en",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const saved =
        (localStorage.getItem("acc_locale") as Locale | null) ||
        (document.cookie.match(/(?:^|;\s*)acc_locale=(bn|en)/)?.[1] as Locale | undefined);
      if (saved === "bn" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore restricted storage
    }
  }, []);

  // Instant 0ms client-side language switch — zero server round-trip!
  const setLocale = (next: Locale) => {
    if (next === locale) return;
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("acc_locale", next);
    } catch {
      // ignore
    }
    document.cookie = `acc_locale=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        dict: dictionaries[locale],
        setLocale,
        t: (enText, bnText) => pickLocale(locale, enText, bnText),
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}

/**
 * Lightweight bilingual text leaf for Server Components — switches in 0ms without SSR cookies.
 */
export function BilingualText({
  en,
  bn,
  className,
}: {
  en: string | null | undefined;
  bn?: string | null;
  className?: string;
}) {
  const { t } = useLocale();
  return <span className={className}>{t(en, bn)}</span>;
}
