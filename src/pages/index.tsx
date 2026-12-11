import Link from "next/link";
import Seo from "@/components/Seo";
import SpeyStory from "@/components/SpeyStory";
import { featuredBrand } from "@/data/brands";
import { offices } from "@/data/offices";
import { SITE_URL, useLocale, useT } from "@/i18n";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "EJEN Company Limited",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.png`,
  address: offices.map((o) => ({
    "@type": "PostalAddress",
    streetAddress: o.address,
    addressCountry: o.id === "vietnam" ? "VN" : "TW",
  })),
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: offices[0].phoneHref.replace("tel:", ""),
    email: offices[0].email,
    availableLanguage: ["en", "vi", "zh-TW"],
  },
};

export default function Home() {
  const t = useT();
  const h = t.home;
  const locale = useLocale();
  const brand = featuredBrand();

  return (
    <>
      <Seo title={t.meta.home.title} description={t.meta.home.description} path="/" jsonLd={organizationJsonLd} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(176,141,87,0.28),transparent_55%)]"
        />
        <div className="container-x relative grid gap-14 py-20 sm:py-28 lg:grid-cols-12 lg:py-32">
          <div className="animate-fade-up lg:col-span-8">
            <p className="eyebrow">{h.heroEyebrow}</p>
            <h1 className="font-display mt-6 text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">{h.heroTitle}</h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/70 sm:text-lg">{h.heroSubtitle}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                {t.cta.inquiry}
              </Link>
              <Link href="/brands" className="btn-outline-light">
                {h.heroBrandsCta}
              </Link>
            </div>
          </div>
          <dl className="animate-fade-up self-end border-t border-cream/15 [animation-delay:150ms] lg:col-span-4">
            {h.heroFacts.map((fact) => (
              <div key={fact.label} className="flex items-baseline justify-between gap-6 border-b border-cream/15 py-4">
                <dt className="text-xs tracking-[0.18em] text-cream/50 uppercase">{fact.label}</dt>
                <dd className="text-right text-sm text-cream">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Two pillars */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <p className="eyebrow">{h.pillarsEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{h.pillarsTitle}</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {h.pillars.map((pillar, i) => (
              <Link
                key={pillar.title}
                href={i === 0 ? "/brands#spirits" : "/brands#food"}
                className="group border-t border-ink/15 pt-8"
              >
                <span className="font-display text-sm text-amber">0{i + 1}</span>
                <h3 className="font-display mt-3 text-2xl transition-colors group-hover:text-brand">{pillar.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-ink/70">{pillar.text}</p>
                <span aria-hidden className="mt-5 inline-block text-brand transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured brand: the SPEY story */}
      <section id="spey-story" className="scroll-mt-20 bg-ink py-20 text-cream sm:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">{h.featuredEyebrow}</p>
              <h2 className="font-display mt-4 text-3xl leading-tight sm:text-4xl">{h.story.title}</h2>
            </div>
            <p className="leading-relaxed text-cream/70 lg:col-span-5">{h.story.intro}</p>
          </div>

          <div className="mt-10">
            <SpeyStory />
          </div>

          <div className="mt-14 grid gap-8 border-t border-cream/10 pt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="font-wordmark text-3xl tracking-[0.2em] text-amber">{brand.name}</span>
              <p className="mt-3 leading-relaxed text-cream/75">{brand.description[locale]}</p>
            </div>
            <dl className="grid grid-cols-2 gap-6 text-sm lg:col-span-4">
              <div>
                <dt className="text-cream/50">{h.originLabel}</dt>
                <dd className="mt-1">{brand.origin[locale]}</dd>
              </div>
              <div>
                <dt className="text-cream/50">{h.kindLabel}</dt>
                <dd className="mt-1">{brand.kind[locale]}</dd>
              </div>
            </dl>
            <div className="lg:col-span-3 lg:text-right">
              <Link href="/contact" className="btn-primary">
                {h.featuredCta}
              </Link>
            </div>
          </div>
          <p className="mt-8 text-xs text-cream/50">{t.footer.responsible}</p>
        </div>
      </section>

      {/* Domestic & export */}
      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">{h.servicesEyebrow}</p>
            <h2 className="font-display mt-4 text-3xl leading-tight sm:text-4xl">{h.servicesTitle}</h2>
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7">
            {h.services.map((service) => (
              <div key={service.title} className="border-l-2 border-brand pl-6">
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{service.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why EJEN */}
      <section className="border-t border-ink/10 py-20 sm:py-28">
        <div className="container-x">
          <p className="eyebrow">{h.whyEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{h.whyTitle}</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {h.why.map((item) => (
              <div key={item.title}>
                <span aria-hidden className="block h-px w-10 bg-amber" />
                <h3 className="mt-6 text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-sand py-16 sm:py-20">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">{h.closingTitle}</h2>
            <p className="mt-3 text-ink/70">{h.closingText}</p>
          </div>
          <Link href="/contact" className="btn-primary shrink-0">
            {t.cta.inquiry}
          </Link>
        </div>
      </section>
    </>
  );
}
