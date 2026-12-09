import { Html, Head, Main, NextScript } from "next/document";

// <html lang> is set by Next from the active locale (see i18n in next.config.ts).
export default function Document() {
  return (
    <Html>
      <Head>
        <meta charSet="utf-8" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
