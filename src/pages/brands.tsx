import Image from "next/image";
import Link from "next/link";
import Seo from "@/components/Seo";
import { brands } from "@/data/brands";
import { useLocale, useT, type Dictionary } from "@/i18n";

const FOOD_CATEGORIES: { key: keyof Dictionary["foodCategories"]; image: string }[] = [
  { key: "beverages", image: "/images/beverages-category.jpg" },
  { key: "snacks", image: "/images/snacks-category.jpg" },
  { key: "frozenFood", image: "/images/frozen-food-category.jpg" },
  { key: "packagedFood", image: "/images/packaged-food-category.jpg" },
];

export default function Brands() {
  const t = useT();
  const b = t.brands;
  const locale = useLocale();
  const spirits = brands.filter((brand) => brand.category === "spirits");

  return (
    <>
      <Seo title={t.meta.brands.title} description={t.meta.brands.description} path="/brands" />

      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x animate-fade-up">
          <p className="eyebrow">{b.heroEyebrow}</p>
          <h1 className="font-display mt-5 text-4xl leading-tight sm:text-5xl">{b.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-cream/70 sm:text-lg">{b.heroText}</p>
        </div>
      </section>

      {/* Spirits */}
      <section id="spirits" className="scroll-mt-24 py-20 sm:py-24">
        <div className="container-x">
          <p className="eyebrow">{b.spiritsEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{b.spiritsTitle}</h2>
          <div className="mt-10 space-y-8">
            {spirits.map((brand) => (
              <article
                key={brand.slug}
                className="grid overflow-hidden rounded-2xl border border-ink/10 bg-white/60 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
              >
                <div className="relative flex min-h-[220px] flex-col items-center justify-center gap-2 bg-ink p-8 text-center">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(176,141,87,0.35),transparent_65%)]"
                  />
                  <span className="font-wordmark relative text-5xl tracking-[0.25em] text-amber">{brand.name}</span>
                  <span className="relative text-[11px] tracking-[0.3em] text-cream/60 uppercase">{brand.origin.en}</span>
                </div>
                <div className="flex flex-col justify-center gap-4 p-8 sm:p-10">
                  <p className="text-sm font-medium text-amber">{brand.kind[locale]}</p>
                  <h3 className="font-wordmark text-3xl">{brand.name}</h3>
                  <p className="leading-relaxed text-ink/70">{brand.description[locale]}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <Link href="/contact" className="btn-primary">
                      {b.inquire}
                    </Link>
                    <span className="text-sm text-ink/50">{brand.origin[locale]}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Food & beverage */}
      <section id="food" className="scroll-mt-24 border-t border-ink/10 bg-sand/40 py-20 sm:py-24">
        <div className="container-x">
          <p className="eyebrow">{b.foodEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{b.foodTitle}</h2>
          <p className="mt-4 max-w-2xl text-ink/70">{b.foodText}</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FOOD_CATEGORIES.map(({ key, image }) => {
              const category = t.foodCategories[key];
              return (
                <article key={key} className="group overflow-hidden rounded-2xl bg-cream shadow-sm ring-1 ring-ink/5">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={image}
                      alt={category.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold">{category.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">{category.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-12">
            <Link href="/contact" className="btn-outline-dark">
              {t.cta.inquiry}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
