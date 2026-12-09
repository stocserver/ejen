import { useRouter } from "next/router";
import { en, type Dictionary } from "./dictionaries/en";
import { vi } from "./dictionaries/vi";
import { zhTW } from "./dictionaries/zh-TW";

export const locales = ["en", "vi", "zh-TW"] as const;
export type Locale = (typeof locales)[number];
export type Localized = Record<Locale, string>;
export type { Dictionary };

export const defaultLocale: Locale = "en";
export const SITE_URL = "https://e-jen.com";

const dictionaries: Record<Locale, Dictionary> = { en, vi, "zh-TW": zhTW };

export function toLocale(value: string | undefined): Locale {
  return (locales as readonly string[]).includes(value ?? "") ? (value as Locale) : defaultLocale;
}

/** "/brands" → "/vi/brands"; the default locale has no prefix and "/" maps to "/vi". */
export function localePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  return `/${locale}${path === "/" ? "" : path}`;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function useLocale(): Locale {
  return toLocale(useRouter().locale);
}

export function useT(): Dictionary {
  return getDictionary(useLocale());
}
