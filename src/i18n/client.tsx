"use client";

import React, { createContext, useContext, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { dictionaries, type Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/types/database";

interface LocaleContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (next: Locale) => void;
  isPending: boolean;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const setLocale = (next: Locale) => {
    if (next === locale) return;
    setLocaleState(next);
    document.cookie = `acc_locale=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next === "bn" ? "bn" : "en";
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        dict: dictionaries[locale],
        setLocale,
        isPending,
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
