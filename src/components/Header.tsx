import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useT } from "@/i18n";

export const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/brands", key: "brands" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

export default function Header() {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [router.asPath]);

  const isActive = (href: string) => (href === "/" ? router.pathname === "/" : router.pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-md">
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="shrink-0" aria-label="EJEN">
          <Image src="/images/logo-wordmark.png" alt="EJEN Company Limited" width={88} height={28} priority />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`text-sm font-medium transition-colors ${isActive(item.href) ? "text-ink" : "text-ink/60 hover:text-ink"}`}
            >
              {t.nav[item.key]}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <LanguageSwitcher />
          <Link href="/contact" className="btn-primary">
            {t.cta.inquiry}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.close : t.nav.menu}
          className="-mr-2 rounded-lg p-2 text-ink lg:hidden"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
            {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-ink/10 bg-cream lg:hidden">
          <nav className="container-x flex flex-col py-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`py-3 text-base font-medium ${isActive(item.href) ? "text-brand" : "text-ink"}`}
              >
                {t.nav[item.key]}
              </Link>
            ))}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5">
              <LanguageSwitcher />
              <Link href="/contact" className="btn-primary">
                {t.cta.inquiry}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
