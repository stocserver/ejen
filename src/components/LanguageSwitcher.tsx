import Link from "next/link";
import { useRouter } from "next/router";
import { locales, useLocale, useT, type Locale } from "@/i18n";

const LABELS: Record<Locale, string> = { en: "EN", vi: "VI", "zh-TW": "中文" };

/** Links to the same page in each language; remembers the choice so "/" stops auto-detecting. */
export default function LanguageSwitcher({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const router = useRouter();
  const current = useLocale();
  const t = useT();
  const idle = tone === "dark" ? "text-ink/55 hover:text-ink" : "text-cream/60 hover:text-cream";
  const active = tone === "dark" ? "text-ink" : "text-cream";

  return (
    <div role="group" aria-label={t.nav.language} className="flex items-center gap-1 text-xs font-semibold tracking-wider">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden className={tone === "dark" ? "text-ink/20" : "text-cream/25"}>/</span>}
          <Link
            href={router.asPath}
            locale={l}
            hrefLang={l}
            aria-current={l === current ? "true" : undefined}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
            }}
            className={`rounded px-1 py-1 transition-colors ${l === current ? `${active} underline decoration-brand decoration-2 underline-offset-4` : idle}`}
          >
            {LABELS[l]}
          </Link>
        </span>
      ))}
    </div>
  );
}
