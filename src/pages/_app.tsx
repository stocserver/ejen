import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import Layout from "@/components/Layout";

// Both families ship a Vietnamese subset; Chinese falls back to system CJK fonts (see globals.css).
const heading = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-heading",
  display: "swap",
});
const body = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className={`${heading.variable} ${body.variable} font-sans`}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </div>
  );
}
