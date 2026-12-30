import { cookies } from "next/headers";
import { dictionaries, type Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/types/database";

export const LOCALE_COOKIE = "acc_locale";

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return value === "bn" ? "bn" : "en";
}

export async function getServerDictionary(): Promise<{
  locale: Locale;
  dict: Dictionary;
}> {
  const locale = await getServerLocale();
  return { locale, dict: dictionaries[locale] };
}
