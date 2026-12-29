import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import TitleBand from "@/components/features/layout/title-band";
import { getStoreGames, getStoreProducts } from "@/lib/api/product.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { productPath } from "@/lib/utils/product-path";
import GameSeries from "../../_components/game-series";

/* /gift-games/series/:series: every game of one series, then four other series */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; series: string }> };

async function readSeries(slug: string) {
  const [page, error] = await catchError(() => getStoreGames());
  if (error) throw error;
  return { found: page.series.find((s) => s.slug === slug), all: page.series };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, series } = await params;
  setRequestLocale(locale);
  const { found } = await readSeries(series);
  if (!found) return {};
  const t = await getTranslations({ locale, namespace: "Store.giftGamesPage.series" });
  return getCatalogueMetadata({
    locale,
    path: `gift-games/series/${series}`,
    title: t("metaTitle", { name: found.name }),
    description: t("metaDescription", { name: found.name }),
  });
}

export default async function SeriesPage({ params }: Props) {
  const { locale, series } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.giftGamesPage");
  const ts = await getTranslations("Store");

  // Page data: the series, and its games
  const [{ found, all }, [list, error]] = await Promise.all([
    readSeries(series),
    catchError(() => getStoreProducts({ kind: "STEAM_GAME", series, limit: 48 })),
  ]);
  if (!found) notFound();
  if (error) throw error;
  const url = absoluteUrl(locale, `gift-games/series/${series}`);

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <JsonLd
        data={buildCollectionPageJsonLd({
          locale,
          url,
          name: t("series.name", { name: found.name }),
          description: t("series.metaDescription", { name: found.name }),
          items: list.data.map((p) => ({
            name: p.name,
            url: absoluteUrl(locale, productPath(p.kind, p.slug).slice(1)),
            image: p.imageUrl ?? undefined,
          })),
          breadcrumbs: [
            { name: ts("nav.home"), url: absoluteUrl(locale) },
            { name: ts("nav.giftGames"), url: absoluteUrl(locale, "gift-games") },
            { name: t("series.title"), url: absoluteUrl(locale, "gift-games/series") },
            { name: found.name, url },
          ],
        })}
      />
      <TitleBand
        crumbs={[
          { label: ts("nav.giftGames"), href: "/gift-games" },
          { label: t("series.title"), href: "/gift-games/series" },
        ]}
        title={t("series.name", { name: found.name })}
        meta={<p className="text-[15px] font-semibold text-fg-muted">{t("games", { n: found.count })}</p>}
      />
      <h2 className="sr-only">{t("list.title")}</h2>
      <ul
        aria-label={found.name}
        className="container-page grid w-full grid-cols-2 gap-x-3 gap-y-6 py-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-7 lg:py-10"
      >
        {list.data.map((p) => (
          <li key={p.id}>
            <ProductCard
              product={toCatalogueProduct(p, locale)}
              sizes="(min-width: 1024px) 225px, (min-width: 640px) 31vw, 46vw"
            />
          </li>
        ))}
      </ul>
      <GameSeries series={all.filter((s) => s.slug !== series)} title={t("series.others")} />
    </div>
  );
}
