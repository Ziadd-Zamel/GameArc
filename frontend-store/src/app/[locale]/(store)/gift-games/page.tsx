import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftIcon, LinkIcon, WalletIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import ProductRail from "@/components/features/catalogue/product-rail";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getStoreProduct, getStoreProducts } from "@/lib/api/product.api";
import { getPopularDeals, getTopGames } from "@/lib/api/top-games.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl, pagedUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";
import { productPath } from "@/lib/utils/product-path";
import GameSeries from "./_components/game-series";
import GamesList from "./_components/games-list";
import { GAMES_LIMIT, MAX_TAGS, gamesQuery, toPrice } from "./_components/games-query";
import GamesStage, { type StageGame } from "./_components/games-stage";
import HotDeals from "./_components/hot-deals";

// Made on every visit: it reads the filters and page from the address
export const dynamic = "force-dynamic";

/*
 * /gift-games: PC games sent as a Steam gift. A dark banner with the six games Home shows too, then in the page's own colours: the
 * popular games with big discounts, the top sellers in Egypt, four game series (the rest on /gift-games/series), every game with a
 * search (?q=), tags (?tags=) and prices (?from=, ?to=) beside it, and how the gift arrives. A filtered list is not indexed.
 * In the menus only while there are games; without any, the page says so and is not indexed.
 */
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

function readQuery(query: Record<string, string | undefined>) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const from = toPrice(query.from);
  const to = toPrice(query.to);
  const q = (query.q ?? "").trim().slice(0, 80);
  const tags = (query.tags ?? "").slice(0, 200).split(",").filter(Boolean).slice(0, MAX_TAGS);
  return { page, filters: { q, tags, from, to }, filtered: Boolean(q || tags.length || from || to !== null) };
}

/** A game as the banner shows it, at the price of its cheapest edition; null when it can't be bought now */
function toStageGame(p: StoreProduct, rank: number | null): StageGame | null {
  const [cheapest] = p.regions
    .flatMap((region) => region.packages)
    .filter((edition) => edition.inStock)
    .sort((a, b) => Number(a.price) - Number(b.price));
  if (!cheapest || !p.imageUrl) return null;
  const price = Number(cheapest.price);
  const was = Number(cheapest.compareAtPrice);
  return {
    id: p.id,
    name: p.name,
    href: productPath(p.kind, p.slug),
    cover: p.imageUrl,
    wide: p.bannerUrl,
    text: p.description,
    // The first two of many. "Steam gift" is on every one of them
    tags: p.tags.flatMap(({ label }) => (/steam/i.test(label) ? [] : [label])).slice(0, 2),
    rank,
    positive: p.gameInfo?.reviews?.percent ?? null,
    price,
    was: was > price ? was : null,
  };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { page, filtered } = readQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: "Store.giftGamesPage" });
  const result = await getStoreProducts({ kind: "STEAM_GAME", limit: 1 });
  return getCatalogueMetadata({
    locale,
    path: "gift-games",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page,
    index: !filtered && result.ok && result.data.meta.total > 0,
  });
}

export default async function GiftGamesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { page, filters, filtered } = readQuery(await searchParams);

  // Translation
  const t = await getTranslations("Store.giftGamesPage");
  const ts = await getTranslations("Store");

  // Page data: the games asked for, the rows above them (the page works without those), and the banner's
  const [{ games: top, rows }, popular, [list, error]] = await Promise.all([
    getTopGames(),
    getPopularDeals(),
    catchError(() => getStoreProducts(gamesQuery(filters, page))),
  ]);
  if (error) throw error;
  if (page > Math.max(1, list.meta.totalPages)) notFound();
  const games = list.data;
  // The banner's words come from each game's own page
  const pages = await Promise.all(top.map(({ game }) => catchError(() => getStoreProduct(game.slug))));
  const stage = pages.flatMap(([found], i) => {
    if (!found || isRedirect(found)) return [];
    const game = toStageGame(found.product, top[i]!.rank);
    return game ? [game] : [];
  });
  // Not the games the banner and the top sellers already show
  const shown = new Set([...top.map(({ game }) => game.id), ...(rows?.best ?? []).map((g) => g.id)]);
  const deals = popular.filter((g) => !shown.has(g.id));
  const url = pagedUrl(absoluteUrl(locale, "gift-games"), page);

  return (
    <div className="flex w-full flex-1 flex-col bg-page text-fg-strong">
      {games.length && !filtered ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
            before: (page - 1) * GAMES_LIMIT,
            items: games.map((p) => ({
              name: p.name,
              url: absoluteUrl(locale, productPath(p.kind, p.slug).slice(1)),
              image: p.imageUrl ?? undefined,
            })),
            breadcrumbs: [
              { name: ts("nav.home"), url: absoluteUrl(locale) },
              { name: t("title"), url },
            ],
          })}
        />
      ) : null}

      {stage.length ? (
        <div className="dark w-full bg-page text-fg-strong">
          <GamesStage games={stage} />
        </div>
      ) : (
        <h1 className="container-page pt-8 font-heading text-[30px] font-extrabold lg:pt-12 lg:text-[44px]">
          {t("title")}
        </h1>
      )}

      {rows ? (
        <>
          <HotDeals popular={deals} biggest={rows.deals} />
          <div className="w-full border-y border-line-subtle bg-surface">
            <ProductRail
              id="games-best"
              title={t("top.title")}
              subtitle={t("top.text")}
              products={rows.best}
              locale={locale}
            />
          </div>
          <GameSeries series={rows.series} />
        </>
      ) : null}
      <GamesList tags={rows?.tags ?? []} initial={{ ...filters, page, data: list }} />

      <section
        aria-labelledby="games-how"
        className="w-full render-later max-sm:after-load border-t border-line-subtle py-10 lg:py-14"
      >
        <div className="container-page flex flex-col gap-7 lg:gap-9">
          <h2 id="games-how" className="text-center font-heading text-[20px] font-bold lg:text-[24px]">
            {t("howTitle")}
          </h2>
          <StepsLine
            steps={[
              { icon: <LinkIcon aria-hidden />, title: t("how.link.title"), text: t("how.link.text") },
              { icon: <WalletIcon aria-hidden />, title: t("how.pay.title"), text: t("how.pay.text") },
              { icon: <GiftIcon aria-hidden />, title: t("how.accept.title"), text: t("how.accept.text") },
            ]}
          />
          <p className="mx-auto max-w-[36rem] text-center text-[14px] leading-7 text-fg-muted">
            {t("egypt")}
          </p>
        </div>
      </section>
    </div>
  );
}
