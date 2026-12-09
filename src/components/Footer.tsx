import Image from "next/image";
import Link from "next/link";
import { NAV_ITEMS } from "@/components/Header";
import { offices } from "@/data/offices";
import { useLocale, useT } from "@/i18n";

export default function Footer() {
  const t = useT();
  const locale = useLocale();

  return (
    <footer className="bg-ink text-cream/70">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr]">
        <div className="max-w-xs">
          <Image
            src="/images/logo-wordmark.png"
            alt="EJEN Company Limited"
            width={88}
            height={28}
            className="brightness-0 invert"
          />
          <p className="mt-5 text-sm leading-relaxed">{t.footer.tagline}</p>
        </div>

        {offices.map((office) => (
          <div key={office.id} className="text-sm">
            <h3 className="eyebrow">{office.city[locale]}</h3>
            <p className="mt-4 text-cream">{office.contactName}</p>
            <p className="mt-1">{office.role[locale]}</p>
            <a href={office.phoneHref} className="mt-3 block transition-colors hover:text-cream">
              {office.phone}
            </a>
            <a href={`mailto:${office.email}`} className="mt-1 block break-all transition-colors hover:text-cream">
              {office.email}
            </a>
          </div>
        ))}

        <div className="text-sm">
          <h3 className="eyebrow">{t.footer.pages}</h3>
          <ul className="mt-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-cream">
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>{t.footer.responsible}</p>
          <p>
            © {new Date().getFullYear()} EJEN Company Limited. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
