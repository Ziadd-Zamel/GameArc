import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import ReloadPage from "@/components/features/catalogue/reload-page";
import { getStoreCategories } from "@/lib/api/category.api";
import { getAllOfKind } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import TopupsBrowser, { type GameType } from "./_components/topups-browser";

/*
 * /top-ups: every game that is topped up directly, on one page that starts from the question "which game do you play?".
 * All the games are in the page's HTML; the search, the game types and "top up again" work in the browser.
 */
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
  const [[products, error], [categories]] = await Promise.all([
    catchError(() => getAllOfKind("TOPUP")),
    catchError(() => getStoreCategories()),
  ]);
  if (error && process.env.NEXT_PHASE !== "phase-production-build") throw error;
  if (!products) return <ReloadPage />;

  // The game types that have games here, with their pictures
  const types: GameType[] = (categories ?? [])
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      image: c.imageUrl,
      count: products.filter((p) => p.category.slug === c.slug).length,
    }))
    .filter((c) => c.count > 0);

  const url = absoluteUrl(locale, "top-ups");
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      {products.length ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("metaName"),
            description: t("metaDescription"),
            items: products.map((p) => ({
              name: p.name,
              url: absoluteUrl(locale, `products/${p.slug}`),
              image: p.imageUrl ?? undefined,
            })),
            breadcrumbs: [
              { name: tn("home"), url: absoluteUrl(locale) },
              { name: t("metaName"), url },
            ],
          })}
        />
      ) : null}
      <TopupsBrowser products={products} types={types} />
    </div>
  );
}
