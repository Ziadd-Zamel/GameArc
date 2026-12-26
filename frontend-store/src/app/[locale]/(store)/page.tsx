import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { getStoreHome } from "@/lib/api/home.api";
import { getStoreProducts } from "@/lib/api/product.api";
import { OG_IMAGE } from "@/lib/meta/get-info-page-metadata";
import { absoluteUrl, hreflangLanguages, ogLocale } from "@/lib/meta/seo-host";
import OpenPanels from "@/components/features/catalogue/open-panels";
import ProductRail from "@/components/features/catalogue/product-rail";
import ReloadPage from "@/components/features/catalogue/reload-page";
import catchError from "@/lib/utils/catch-error";

import HomeAbout from "./_components/home-about";
import HomeFaq from "./_components/home-faq";
import HomeHero from "./_components/home-hero";
import HomeHow from "./_components/home-how";

/*
 * Home (GET /store/home), top to bottom:
 *  hero banners → the chosen top-ups → the chosen gift cards → the first gift games (the dashboard's order) →
 *  how it works (steps, four points, ways to pay) → common questions → about GameArc.
 * Each section hides itself when the dashboard has nothing for it. Title and description come from the dashboard's
 * home SEO fields, else the store-wide defaults; the link preview (Open Graph, Twitter) carries them with the
 * 1200×630 share image.
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  // The locale for this render (lets the API client read it without the request, so the page can be cached)
  setRequestLocale(locale);
  const tm = await getTranslations({ locale, namespace: "Metadata" });
  const result = await getStoreHome();
  const seo = result.ok ? result.data.seo : null;
  const title = seo?.metaTitle || tm("title");
  const description = seo?.metaDescription || tm("description");
  const url = absoluteUrl(locale);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: hreflangLanguages() },
    openGraph: {
      type: "website",
      url,
      siteName: "GameArc",
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(locale === "ar" ? "en" : "ar")],
      title,
      description,
      images: [{ ...OG_IMAGE, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.home");

  // Home data; each section shows only what the dashboard has
  const [[data, error], [games]] = await Promise.all([
    catchError(() => getStoreHome()),
    catchError(() => getStoreProducts({ kind: "STEAM_GAME", limit: 10 })),
  ]);
  const home = data ?? null;
  // A failed refresh keeps the last good page. Only a build has none: it runs without the API, and ReloadPage then
  // brings the page in for its first visitors
  if (!home && process.env.NEXT_PHASE !== "phase-production-build") throw error;

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {home ? (
        <>
          <HomeHero home={home} />
          <ProductRail
            id="home-topups"
            title={t("topups.title")}
            subtitle={t("topups.subtitle")}
            products={home.topups}
            locale={locale}
            viewAll="/top-ups"
            priority
          />
          <ProductRail
            id="home-gift-cards"
            title={t("giftCards.title")}
            subtitle={t("giftCards.subtitle")}
            products={home.giftCards}
            locale={locale}
            viewAll="/gift-cards"
          />
          <OpenPanels
            id="home-gift-games"
            title={t("giftGames.title")}
            subtitle={t("giftGames.subtitle")}
            products={games?.data.filter((p) => p.fromPrice !== null) ?? []}
            viewAll="/gift-games"
          />
          <HomeHow />
          <HomeFaq faqs={home.faqs} locale={locale} />
          <HomeAbout seo={home.seo} />
        </>
      ) : (
        <ReloadPage />
      )}
    </div>
  );
}
