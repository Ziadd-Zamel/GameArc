import "server-only";

import catchError from "@/lib/utils/catch-error";
import { getStoreGames, getStoreProducts } from "./product.api";
import { getSteamRanks, nameKey } from "./steam-rank.api";

const TOP_GAMES = 6;
/** What a popular game costs at most, of its price before, to be a hot deal: half */
const DEAL_SHARE = 0.5;
/** The API gives the ten best of the games it is asked for: asked ten at a time, none is left out */
const PART = 10;

export type TopGame = {
  game: StoreProductCard;
  /** Its place in Steam's top sellers in Egypt; null when Steam's list doesn't say */
  rank: number | null;
};

/**
 * The games shown first, the same six on Home and in the Gift games banner: of all our games that can be bought now,
 * the ones Egypt buys the most on Steam. With too few of those (or while Steam's list is not known), the dashboard's
 * first games fill the row. `rows` is the whole answer, for the rest of the Gift games page.
 */
export async function getTopGames() {
  const { places, names } = await getSteamRanks();
  const top = [...places].sort((a, b) => a[1] - b[1]).map(([appId]) => appId);
  const [rows] = await catchError(() => getStoreGames(top));

  const usable = (games: StoreProductCard[]) => games.filter((g) => g.fromPrice !== null && g.imageUrl);
  const picked = usable(rows?.best ?? []).slice(0, TOP_GAMES);
  if (picked.length < TOP_GAMES) {
    const [first] = await catchError(() => getStoreProducts({ kind: "STEAM_GAME", limit: TOP_GAMES * 2 }));
    const has = new Set(picked.map((g) => g.id));
    picked.push(
      ...usable(first?.data ?? [])
        .filter((g) => !has.has(g.id))
        .slice(0, TOP_GAMES - picked.length),
    );
  }
  const games: TopGame[] = picked.map((game) => ({ game, rank: names.get(nameKey(game.slug)) ?? null }));
  return { games, rows };
}

/**
 * Popular games with a big discount, the best selling first: our games in Steam's top 200 in Egypt, at least half off.
 * Empty while Steam's list is not known.
 */
export async function getPopularDeals(): Promise<StoreProductCard[]> {
  const { places } = await getSteamRanks();
  const top = [...places].sort((a, b) => a[1] - b[1]).map(([appId]) => appId);
  const parts = Array.from({ length: Math.ceil(top.length / PART) }, (_, i) =>
    top.slice(i * PART, (i + 1) * PART),
  );
  const answers = await Promise.all(parts.map((part) => catchError(() => getStoreGames(part))));
  return answers
    .flatMap(([rows]) => rows?.best ?? [])
    .filter((g) => g.imageUrl && Number(g.fromPrice) <= Number(g.compareAtPrice) * DEAL_SHARE);
}
