import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import TitleBand from "@/components/features/layout/title-band";
import { getTopGames } from "@/lib/api/top-games.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import SeriesSearch from "./_components/series-search";

/* /gift-games/series: every game series, the one that sells the most first, with a search over them (?q=) */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Store.giftGamesPage.series" });
  return getCatalogueMetadata({
    locale,
    path: "gift-games/series",
    title: t("allMetaTitle"),
    description: t("allMetaDescription"),
  });
}

export default async function AllSeriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Translation
  const t = await getTranslations("Store.giftGamesPage.series");
  const ts = await getTranslations("Store");

  // Page data
  const { rows } = await getTopGames();
  if (!rows) throw new Error("The game series could not be read");
  const url = absoluteUrl(locale, "gift-games/series");

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <JsonLd
        data={buildCollectionPageJsonLd({
          locale,
          url,
          name: t("title"),
          description: t("allMetaDescription"),
          items: rows.series.map((s) => ({
            name: s.name,
            url: absoluteUrl(locale, `gift-games/series/${s.slug}`),
            image: s.wideImageUrl ?? undefined,
          })),
          breadcrumbs: [
            { name: ts("nav.home"), url: absoluteUrl(locale) },
            { name: ts("nav.giftGames"), url: absoluteUrl(locale, "gift-games") },
            { name: t("title"), url },
          ],
        })}
      />
      <TitleBand
        crumbs={[{ label: ts("nav.giftGames"), href: "/gift-games" }]}
        title={t("title")}
        meta={
          <p className="text-[15px] font-semibold text-fg-muted">{t("count", { n: rows.series.length })}</p>
        }
      />
      <SeriesSearch series={rows.series} />
    </div>
  );
}
