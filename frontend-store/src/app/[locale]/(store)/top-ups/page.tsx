import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import AllProducts from "@/components/features/catalogue/all-products";
import { ALL_PRODUCTS_LIMIT } from "@/components/features/catalogue/all-products-limit";
import ProductRail from "@/components/features/catalogue/product-rail";
import { getStoreHome } from "@/lib/api/home.api";
import { getAllOfKind, getStoreProducts } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl, pagedUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";
import TopupAgain from "./_components/topup-again";
import TopupsHero from "./_components/topups-hero";

/*
 * /top-ups: the games that are topped up directly. A moving wall of them behind the title and a large search, "top up
 * again" for signed-in customers, the top selling ones (chosen in the dashboard: Pages, Home, Top-ups), the anime ones
 * (from the product's category; hidden when there are too few), then every game, 15 a page, with a search for
 * top-ups only (?q=, not indexed).
 */
const ANIME = ["gacha-anime"];
/** Fewer than this is not worth a row of its own */
const ROW_MIN = 3;
const ROW_MAX = 12;

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

const readPage = (query: Record<string, string | undefined>) =>
  Math.max(1, Math.floor(Number(query.page)) || 1);

const readSearch = (query: Record<string, string | undefined>) => (query.q ?? "").trim().slice(0, 80);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.topupsPage" });
  const query = await searchParams;
  return getCatalogueMetadata({
    locale,
    path: "top-ups",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page: readPage(query),
    index: !readSearch(query),
  });
}

export default async function TopupsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const page = readPage(query);
  const q = readSearch(query);

  // Translation
  const t = await getTranslations("Store.topupsPage");
  const tn = await getTranslations("Store.nav");

  // Page data: this page of the list, and every one for the banner and the rows above it (stays on the server)
  const [[list, error], [products, allError], [home]] = await Promise.all([
    catchError(() =>
      getStoreProducts({ kind: "TOPUP", page, limit: ALL_PRODUCTS_LIMIT, ...(q ? { q } : {}) }),
    ),
    catchError(() => getAllOfKind("TOPUP")),
    catchError(() => getStoreHome()),
  ]);
  if (error) throw error;
  if (allError) throw allError;
  if (page > Math.max(1, list.meta.totalPages)) notFound();

  const row = (categories: string[]) => {
    const games = products.filter((p) => categories.includes(p.category.slug) && p.fromPrice !== null);
    return games.length < ROW_MIN ? [] : games.slice(0, ROW_MAX);
  };

  const url = pagedUrl(absoluteUrl(locale, "top-ups"), page);
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {list.data.length && !q ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            before: (page - 1) * ALL_PRODUCTS_LIMIT,
            items: list.data.map((p) => ({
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
        id="topups-best"
        title={t("best.title")}
        subtitle={t("best.text")}
        products={home?.topups ?? []}
        locale={locale}
        priority
      />
      <ProductRail
        id="topups-anime"
        title={t("anime.title")}
        subtitle={t("anime.text")}
        products={row(ANIME)}
        locale={locale}
      />
      <AllProducts kind="TOPUP" initial={{ q, page, data: list }} />
    </div>
  );
}
