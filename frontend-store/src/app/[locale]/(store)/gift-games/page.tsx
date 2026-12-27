import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GiftIcon, LinkIcon, WalletIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cn } from "cn";

import CataloguePagination from "@/components/features/catalogue/catalogue-pagination";
import CatalogueState from "@/components/features/catalogue/catalogue-state";
import WideCard from "@/components/features/catalogue/wide-card";
import { StepsLine } from "@/components/features/layout/steps-line";
import { Link } from "@/i18n/navigation";
import { getStoreProduct, getStoreProducts } from "@/lib/api/product.api";
import { getSteamRanks } from "@/lib/api/steam-rank.api";
import { getCatalogueMetadata } from "@/lib/meta/get-catalogue-metadata";
import { JsonLd } from "@/lib/meta/json-ld/json-ld";
import { buildCollectionPageJsonLd } from "@/lib/meta/json-ld/schema";
import { absoluteUrl } from "@/lib/meta/seo-host";
import catchError from "@/lib/utils/catch-error";
import { isRedirect } from "@/lib/utils/is-redirect";
import { productPath } from "@/lib/utils/product-path";
import GamesStage, { type StageGame } from "./_components/games-stage";

// Made on every visit: it reads the budget and page from the address
export const dynamic = "force-dynamic";

/*
 * /gift-games: PC games sent as a Steam gift. Always dark, with wide covers: a banner with six best sellers, then the budget (?budget=), the games, and how the gift arrives.
 * In the menus only while there are games; without any, the page says so and is not indexed. A budget is not indexed.
 */
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; budget?: string }>;
};

const LIMIT = 24;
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
/** Prices are whole pounds, and maxPrice is not included */
const BUDGETS = {
  low: { maxPrice: 200 },
  mid: { minPrice: 200, maxPrice: 501 },
  high: { minPrice: 501 },
} as const;
type Budget = keyof typeof BUDGETS;

function readQuery(query: { page?: string; budget?: string }) {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const budget = Object.hasOwn(BUDGETS, query.budget ?? "") ? (query.budget as Budget) : null;
  return { page, budget };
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
  const { page, budget } = readQuery(await searchParams);
  const t = await getTranslations({ locale, namespace: "Store.giftGamesPage" });
  const result = await getStoreProducts({ kind: "STEAM_GAME", limit: 1 });
  return getCatalogueMetadata({
    locale,
    path: "gift-games",
    title: t("metaTitle"),
    description: t("metaDescription"),
    page,
    index: !budget && result.ok && result.data.meta.total > 0,
  });
}

export default async function GiftGamesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { page, budget } = readQuery(await searchParams);

  // Translation
  const t = await getTranslations("Store.giftGamesPage");
  const ts = await getTranslations("Store");

  // Page data: the games asked for, whether there are any at all, and the banner's
  const [ranks, [list, error], [first], ...best] = await Promise.all([
    getSteamRanks(),
    catchError(() =>
      getStoreProducts({ kind: "STEAM_GAME", page, limit: LIMIT, ...(budget ? BUDGETS[budget] : {}) }),
    ),
    catchError(() => getStoreProducts({ kind: "STEAM_GAME", limit: 1 })),
    ...Object.keys(BEST).map((slug) => catchError(() => getStoreProduct(slug))),
  ]);
  if (error) throw error;
  if (page > Math.max(1, list.meta.totalPages)) notFound();
  const games = list.data;
  const stage = best
    .flatMap(([found]) => {
      if (!found || isRedirect(found)) return [];
      const game = toStageGame(found.product, ranks.get(BEST[found.product.slug]!) ?? null);
      return game ? [game] : [];
    })
    .sort((a, b) => (a.rank ?? 1e6) - (b.rank ?? 1e6))
    .slice(0, STAGE);
  const url = absoluteUrl(locale, "gift-games");

  return (
    <div className="dark flex w-full flex-1 flex-col bg-page text-fg-strong">
      {games.length && !budget ? (
        <JsonLd
          data={buildCollectionPageJsonLd({
            locale,
            url,
            name: t("title"),
            description: t("metaDescription"),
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
        <GamesStage games={stage} />
      ) : (
        <h1 className="container-page pt-8 font-heading text-[30px] font-extrabold lg:pt-12 lg:text-[44px]">
          {t("title")}
        </h1>
      )}

      <div className="container-page flex flex-col gap-5 py-7 lg:gap-7 lg:py-10">
        {first?.meta.total ? (
          <nav
            aria-labelledby="budget"
            className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
          >
            <h2 id="budget" className="font-heading text-[20px] font-bold lg:text-[24px]">
              {t("budgetTitle")}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[640px]">
              {([null, "low", "mid", "high"] as const).map((b) => (
                <li key={b ?? "all"}>
                  <Link
                    href={b ? `/gift-games?budget=${b}` : "/gift-games"}
                    scroll={false}
                    aria-current={b === budget ? "true" : undefined}
                    className={cn(
                      "flex h-12 items-center justify-center rounded-[14px] px-2 text-center text-[14px] font-bold no-underline outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                      b === budget
                        ? "bg-lime text-navy"
                        : "bg-surface text-fg-strong shadow-[inset_0_0_0_1px_var(--border-subtle)] hover:bg-hover",
                    )}
                  >
                    {t(`budget.${b ?? "all"}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {games.length ? (
          <>
            <ul aria-label={t("title")} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {games.map((p) => (
                <li key={p.id}>
                  <WideCard product={p} />
                </li>
              ))}
            </ul>
            <CataloguePagination
              path="/gift-games"
              page={page}
              totalPages={list.meta.totalPages}
              kind={null}
              extra={budget ? { budget } : undefined}
            />
          </>
        ) : (
          <CatalogueState
            illustration="products"
            title={budget ? t("emptyBudgetTitle") : ts("shop.emptyTitle")}
            description={budget ? t("emptyBudgetText") : ts("shop.emptyText")}
          />
        )}
      </div>

      <section aria-labelledby="games-how" className="w-full bg-raised py-10 lg:py-14">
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
