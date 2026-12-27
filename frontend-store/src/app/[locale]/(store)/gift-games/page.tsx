import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftIcon, LinkIcon, WalletIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import ProductRail from "@/components/features/catalogue/product-rail";
import { StepsLine } from "@/components/features/layout/steps-line";
import { getStoreGames, getStoreProduct, getStoreProducts } from "@/lib/api/product.api";
import { getSteamRanks } from "@/lib/api/steam-rank.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl, pagedUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";
import { productPath } from "@/lib/utils/product-path";
import { BUDGETS, GAMES_LIMIT, MAX_TAGS, type Budget } from "./_components/budgets";
import GameSeries from "./_components/game-series";
import GamesList from "./_components/games-list";
import GamesStage, { type StageGame } from "./_components/games-stage";
import HotDeals from "./_components/hot-deals";

// Made on every visit: it reads the filters and page from the address
export const dynamic = "force-dynamic";

/*
 * /gift-games: PC games sent as a Steam gift. A dark banner with six best sellers, then in the page's own colours: the
 * biggest discounts, the top sellers in Egypt, the game series (each with a page of its games), every game with a
 * search (?q=), tags (?tags=) and a price (?budget=), and how the gift arrives. A filtered list is not indexed.
 * In the menus only while there are games; without any, the page says so and is not indexed.
 */
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

/** Games in the banner */
const STAGE = 6;
/**
 * The games the banner chooses from, with their Steam AppIDs: the ones that sell the most on Steam in Egypt now, or
 * the first ones here while Steam's list is not known.
 */
const BEST: Record<string, number> = {
  "elden-ring": 1245620,
  "cyberpunk-2077": 1091500,
  "baldurs-gate-3": 1086940,
  "red-dead-redemption-2": 1174180,
  "it-takes-two": 1426210,
  "hogwarts-legacy": 990080,
  "forza-horizon-5": 1551360,
  "god-of-war": 1593500,
  "the-witcher-3-wild-hunt": 292030,
  "ea-sports-fc-26": 3405690,
};
function readQuery(query: Record<string, string | undefined>) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const budget = Object.hasOwn(BUDGETS, query.budget ?? "") ? (query.budget as Budget) : null;
  const q = (query.q ?? "").trim().slice(0, 80);
  const tags = (query.tags ?? "").slice(0, 200).split(",").filter(Boolean).slice(0, MAX_TAGS);
  return { page, budget, q, tags, filtered: Boolean(budget || q || tags.length) };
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
  const { page, budget, q, tags, filtered } = readQuery(await searchParams);

  // Translation
  const t = await getTranslations("Store.giftGamesPage");
  const ts = await getTranslations("Store");

  // Page data: the games asked for, the rows above them (the page works without those), and the banner's
  const [ranks, [list, error], ...best] = await Promise.all([
    getSteamRanks(),
    catchError(() =>
      getStoreProducts({
        kind: "STEAM_GAME",
        page,
        limit: GAMES_LIMIT,
        ...(q ? { q } : {}),
        ...(tags.length ? { tags: tags.join() } : {}),
        ...(budget ? BUDGETS[budget] : {}),
      }),
    ),
    ...Object.keys(BEST).map((slug) => catchError(() => getStoreProduct(slug))),
  ]);
  if (error) throw error;
  if (page > Math.max(1, list.meta.totalPages)) notFound();
  const top = [...ranks].sort((a, b) => a[1] - b[1]).map(([appId]) => appId);
  const [rows] = await catchError(() => getStoreGames(top));
  const games = list.data;
  const stage = best
    .flatMap(([found]) => {
      if (!found || isRedirect(found)) return [];
      const game = toStageGame(found.product, ranks.get(BEST[found.product.slug]!) ?? null);
      return game ? [game] : [];
    })
    .sort((a, b) => (a.rank ?? 1e6) - (b.rank ?? 1e6))
    .slice(0, STAGE);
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
          <HotDeals deals={rows.deals} />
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
      <GamesList tags={rows?.tags ?? []} initial={{ q, tags, budget, page, data: list }} />

      <section aria-labelledby="games-how" className="w-full border-t border-line-subtle py-10 lg:py-14">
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
