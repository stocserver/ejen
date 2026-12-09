import Seo from "@/components/Seo";
import { offices } from "@/data/offices";
import { useLocale, useT } from "@/i18n";
import { inquiryMailto } from "@/lib/contact";

export default function Contact() {
  const t = useT();
  const c = t.contact;
  const locale = useLocale();

  return (
    <>
      <Seo title={t.meta.contact.title} description={t.meta.contact.description} path="/contact" />

      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x animate-fade-up">
          <p className="eyebrow">{c.heroEyebrow}</p>
          <h1 className="font-display mt-5 max-w-3xl text-4xl leading-tight sm:text-5xl">{c.heroTitle}</h1>
          <p className="mt-5 max-w-2xl text-cream/70 sm:text-lg">{c.heroText}</p>
        </div>
      </section>

      {/* Inquiry */}
      <section className="py-16 sm:py-20">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-sand p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl">{c.inquiryTitle}</h2>
              <p className="mt-3 leading-relaxed text-ink/70">{c.inquiryText}</p>
            </div>
            <a href={inquiryMailto(locale)} className="btn-primary shrink-0 px-8 py-4 text-base">
              {c.inquiryButton}
            </a>
          </div>
        </div>
      </section>

      {/* Offices */}
      <section className="pb-20 sm:pb-24">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {offices.map((office) => (
            <article key={office.id} className="rounded-2xl bg-white/70 p-8 ring-1 ring-ink/10 sm:p-10">
              <p className="eyebrow">{office.city[locale]}</p>
              <h2 className="font-display mt-3 text-2xl">{office.contactName}</h2>
              <p className="text-sm text-ink/60">{office.role[locale]}</p>
              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className="text-ink/50">{c.phoneLabel}</dt>
                  <dd className="mt-1">
                    <a href={office.phoneHref} className="text-base font-medium hover:text-brand">
                      {office.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-ink/50">{c.emailLabel}</dt>
                  <dd className="mt-1">
                    <a href={`mailto:${office.email}`} className="text-base font-medium break-all hover:text-brand">
                      {office.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-ink/50">{c.addressLabel}</dt>
                  <dd className="mt-1 leading-relaxed">{office.address}</dd>
                  <dd className="mt-2">
                    <a
                      href={office.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand underline-offset-4 hover:underline"
                    >
                      {c.mapLink} ↗
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
