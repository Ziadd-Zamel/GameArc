/** Fills whole rows of two, three and four */
export const GAMES_LIMIT = 12;
/** As many as the API filters by at once */
export const MAX_TAGS = 5;
const MAX_PRICE = 999_999;

export type GamesFilters = { q: string; tags: string[]; from: number | null; to: number | null };

/** A price typed or read from the address: whole pounds, or none */
export const toPrice = (value: string | undefined) => {
  const digits = (value ?? "").replace(/[^\d]/g, "").slice(0, 6);
  return digits ? Math.min(Number(digits), MAX_PRICE) : null;
};

/** What the products API is asked for. Its maxPrice is not included, the shopper's "to" is */
export const gamesQuery = ({ q, tags, from, to }: GamesFilters, page: number) => ({
  kind: "STEAM_GAME" as const,
  page,
  limit: GAMES_LIMIT,
  ...(q ? { q } : {}),
  ...(tags.length ? { tags: tags.join() } : {}),
  ...(from ? { minPrice: from } : {}),
  ...(to !== null ? { maxPrice: to + 1 } : {}),
});
