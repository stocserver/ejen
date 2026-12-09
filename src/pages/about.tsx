import Link from "next/link";
import Seo from "@/components/Seo";
import { offices } from "@/data/offices";
import { useLocale, useT } from "@/i18n";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

export default function About() {
  const t = useT();
  const a = t.about;
  const locale = useLocale();

  return (
    <>
      <Seo title={t.meta.about.title} description={t.meta.about.description} path="/about" />

      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x animate-fade-up">
          <p className="eyebrow">{a.heroEyebrow}</p>
          <h1 className="font-display mt-5 max-w-3xl text-4xl leading-tight sm:text-5xl">{a.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-cream/70 sm:text-lg">{a.heroText}</p>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">{a.storyEyebrow}</p>
            <h2 className="font-display mt-4 text-3xl leading-tight sm:text-4xl">{a.storyTitle}</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-ink/75 lg:col-span-8">
            {a.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="border-t border-ink/10 bg-sand/40 py-20 sm:py-24">
        <div className="container-x">
          <p className="eyebrow">{a.leadershipEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{a.leadershipTitle}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {offices.map((office) => (
              <div key={office.id} className="flex items-start gap-5 rounded-2xl bg-cream p-7 ring-1 ring-ink/5">
                <span
                  aria-hidden
                  className="font-wordmark flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-lg text-amber"
                >
                  {initials(office.contactName)}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{office.contactName}</h3>
                  <p className="text-sm text-amber">
                    {office.role[locale]} · {office.city[locale]}
                  </p>
                  <p className="mt-3 leading-relaxed text-ink/70">{a.leaders[office.id]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offices */}
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <p className="eyebrow">{a.officesEyebrow}</p>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{a.officesTitle}</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {offices.map((office) => (
              <div key={office.id} className="border-t border-ink/15 pt-6">
                <h3 className="font-display text-2xl">{office.city[locale]}</h3>
                <p className="mt-3 text-ink/70">{office.address}</p>
                <a href={office.phoneHref} className="mt-3 block text-ink hover:text-brand">
                  {office.phone}
                </a>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <Link href="/contact" className="btn-primary">
              {t.cta.inquiry}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
