import Head from "next/head";
import { locales, localePath, SITE_URL, useLocale, type Locale } from "@/i18n";

export type PagePath = "/" | "/brands" | "/about" | "/contact";

const OG_LOCALE: Record<Locale, string> = { en: "en_US", vi: "vi_VN", "zh-TW": "zh_TW" };

interface SeoProps {
  title: string;
  description: string;
  path: PagePath;
  jsonLd?: object;
}

export default function Seo({ title, description, path, jsonLd }: SeoProps) {
  const locale = useLocale();
  const url = SITE_URL + localePath(locale, path);
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {locales.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={SITE_URL + localePath(l, path)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={SITE_URL + localePath("en", path)} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="EJEN" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={OG_LOCALE[locale]} />
      <meta property="og:image" content={`${SITE_URL}/images/logo.png`} />
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </Head>
  );
}
