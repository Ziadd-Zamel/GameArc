import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import LazyToaster from "@/components/providers/lazy-toaster";
import QueryProvider from "@/components/providers/query-provider";
import { storeUrl } from "@/config/site";
import { isRtl, routing } from "@/i18n/routing";
import { Direction } from "radix-ui";
import { fontVariables } from "@/lib/fonts";
import { OG_IMAGE } from "@/lib/meta/get-info-page-metadata";
import { ogLocale } from "@/lib/meta/seo-host";

/*
 * The light/dark choice (ThemeSwitch) lives in the "theme" cookie. It is read in the browser by this tiny script,
 * before the first paint (no flash), instead of on the server: reading a cookie here would make every page dynamic,
 * and the catalogue pages are cached (ISR). The class differs from the server HTML, hence suppressHydrationWarning.
 */
/*
 * The same for the header: its account button (SHOPPER_COOKIE in lib/auth/tokens, set by the server at sign-in, holds
 * the initial), and its scrolled copy (header/sticky-bar), so a reload half way down a page keeps it in place
 * (the browser scrolls back only after the first paint, so the position is remembered here).
 * And `loading`, while a visit's first page loads: what a phone does not show yet waits for it (after-load in globals.css).
 */
const PAINT_SCRIPT = `try{var d=document.documentElement;var m=/(?:^|; )ga_me=([^;]+)/.exec(document.cookie);if(m){d.classList.add("signed-in");d.style.setProperty("--shopper",JSON.stringify(decodeURIComponent(m[1])))}if(/(?:^|; )theme=dark(?:;|$)/.test(document.cookie))d.classList.add("dark")}catch(e){}try{var n=performance.getEntriesByType("navigation")[0],k=function(){return"y:"+location.pathname},c=function(){d.classList.toggle("scrolled",scrollY>200)};addEventListener("scroll",c,{passive:true});addEventListener("load",c);addEventListener("pagehide",function(){sessionStorage[k()]=scrollY});if(n&&n.type!=="navigate"&&sessionStorage[k()]>200)d.classList.add("scrolled");if(n&&n.type==="navigate"&&!location.hash){var r=function(){d.classList.remove("loading")};d.classList.add("loading");setTimeout(r,6000);addEventListener("load",function(){setTimeout(r,1000)});["scroll","touchstart","pointerdown","keydown"].forEach(function(e){addEventListener(e,r,{once:true,passive:true})})}}catch(e){d.classList.remove("loading")}`;

/*
 * No page is made during the build: it runs without the API, so each would be saved empty and marked noindex, and the
 * first visitor after a deploy (or Google) would get it. The first visit makes the page with its data, then it is cached.
 * A page that reads the request (searchParams, cookies) must therefore say `dynamic = "force-dynamic"`, or it fails.
 */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  // Store-wide defaults; each page adds its own canonical, hreflang and texts
  return {
    metadataBase: new URL(storeUrl),
    applicationName: "GameArc",
    title: { default: t("title"), template: "%s · GameArc" },
    description: t("description"),
    icons: { icon: "/brand/favicon.png", apple: "/brand/favicon.png" },
    openGraph: {
      type: "website",
      siteName: "GameArc",
      locale: ogLocale(locale),
      images: [{ ...OG_IMAGE, alt: "GameArc" }],
    },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Store.toaster");

  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        {/* The first paint waits for the whole header, or it would appear in pieces */}
        <link rel="expect" href="#header-end" blocking="render" />
        <script dangerouslySetInnerHTML={{ __html: PAINT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-page font-sans">
        <Direction.DirectionProvider dir={isRtl(locale) ? "rtl" : "ltr"}>
          <NextIntlClientProvider>
            <QueryProvider>{children}</QueryProvider>
            {/* One toast area for the whole store, kept across page changes (a toast can follow a redirect) */}
            <LazyToaster dir={isRtl(locale) ? "rtl" : "ltr"} closeLabel={t("close")} label={t("label")} />
          </NextIntlClientProvider>
        </Direction.DirectionProvider>
      </body>
    </html>
  );
}
