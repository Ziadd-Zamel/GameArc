import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import AllProducts from "@/components/features/catalogue/all-products";
import OpenPanels from "@/components/features/catalogue/open-panels";
import ProductRail from "@/components/features/catalogue/product-rail";
import ReloadPage from "@/components/features/catalogue/reload-page";
import { getStoreHome } from "@/lib/api/home.api";
import { getAllOfKind } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";
import TopupAgain from "./_components/topup-again";
import TopupsHero from "./_components/topups-hero";

/*
 * /top-ups: the games that are topped up directly. A moving wall of them behind the title and a large search, "top up
 * again" for signed-in customers, two special rows by the kind of game (from the product's category in the dashboard; a
 * row without enough games hides), then every game with a search.
 */
const BATTLE = ["battle-royale", "shooters"];
const ANIME = ["gacha-anime"];
/** Fewer than this is not worth a row of its own */
const ROW_MIN = 3;
const ROW_MAX = 12;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.topupsPage" });
  return getCatalogueMetadata({
    locale,
    path: "top-ups",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function TopupsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.topupsPage");
  const tn = await getTranslations("Store.nav");

  // Page data. A failed refresh keeps the last good page; a build runs without the API (see the home page)
  const [[products, error], [home]] = await Promise.all([
    catchError(() => getAllOfKind("TOPUP")),
    catchError(() => getStoreHome()),
  ]);
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  if (!products) return <ReloadPage />;

  const row = (categories: string[]) => {
    const games = products.filter((p) => categories.includes(p.category.slug) && p.fromPrice !== null);
    return games.length < ROW_MIN ? [] : games.slice(0, ROW_MAX);
  };

  const url = absoluteUrl(locale, "top-ups");
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {products.length ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            items: products.map((p) => ({
              name: p.name,
              url: absoluteUrl(locale, productPath(p.kind, p.slug).slice(1)),
              image: p.imageUrl ?? undefined,
            })),
            breadcrumbs: [
              { name: tn("home"), url: absoluteUrl(locale) },
              { name: t("title"), url },
            ],
          })}
        />
      ) : null}
      <TopupsHero products={products} picks={[...(home?.popular ?? []), ...(home?.topups ?? [])]} />
      <TopupAgain />
      <ProductRail
        id="topups-anime"
        title={t("anime.title")}
        subtitle={t("anime.text")}
        products={row(ANIME)}
        locale={locale}
      />
      <OpenPanels
        id="topups-battle"
        title={t("battle.title")}
        subtitle={t("battle.text")}
        products={row(BATTLE)}
      />
      <AllProducts kind="TOPUP" products={products} title={t("all")} searchLabel={t("search")} />
    </div>
  );
}
