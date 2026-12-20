import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { paginated, toSkipTake } from '../../utils/pagination';
import type {
  ListGiftCardsQuery,
  ListGroupsQuery,
  ListRegionsQuery,
  ListTopupRegionsQuery,
  ListTopupsQuery,
} from './catalog.schema';

const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });

const topupSelect = {
  id: true,
  name: true,
  providerSku: true,
  providerPrice: true,
  providerCurrency: true,
  inStock: true,
  stockQuantity: true,
  needsPlayerId: true,
  needsServerId: true,
  regionName: true,
  regionCode: true,
  lastSyncedAt: true,
  parent: { select: { id: true, name: true, imageUrl: true } },
} satisfies Prisma.TopupSelect;

const giftCardSelect = {
  id: true,
  name: true,
  imageUrl: true,
  providerSku: true,
  platform: true,
  regionCode: true,
  regionName: true,
  denomination: true,
  denominationCurrency: true,
  providerPrice: true,
  providerCurrency: true,
  inStock: true,
  stockQuantity: true,
  lastSyncedAt: true,
} satisfies Prisma.GiftCardSelect;

// --- Top-ups: the packages (rows with a SKU); games are their parents ---

export async function listTopups(query: ListTopupsQuery) {
  const where: Prisma.TopupWhereInput = {
    providerId: query.providerId,
    providerSku: { not: null },
    ...(query.gameId && { parentId: query.gameId }),
    // A package without a region (synced before regions were kept, or the provider doesn't say) counts as Global
    ...(query.region &&
      (query.region === GLOBAL
        ? { OR: [{ regionName: GLOBAL }, { regionName: null }] }
        : { regionName: query.region })),
    ...(query.search && {
      OR: [
        { name: contains(query.search) },
        { providerSku: contains(query.search) },
        { parent: { name: contains(query.search) } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.topup.findMany({
      where,
      select: topupSelect,
      // Cheapest first, so a game's packages read like a price list
      orderBy: [
        { parent: { name: 'asc' } },
        { providerPrice: { sort: 'asc', nulls: 'last' } },
        { name: 'asc' },
      ],
      ...toSkipTake(query),
    }),
    prisma.topup.count({ where }),
  ]);
  return paginated(items, total, query);
}

/** The region a package with none counts as */
const GLOBAL = 'Global';

/**
 * The regions one game's packages are sold for ("Global", "Indonesia", "KH/MY/PH/SG"…), with counts.
 * Keyed by the provider's region name: not every region is one country code.
 * Sold-out regions are left out and the biggest come first, as for gift card regions.
 */
export async function listTopupRegions(query: ListTopupRegionsQuery) {
  const rows = await prisma.$queryRaw<
    { key: string; regionName: string; regionCode: string | null; total: number; inStock: number }[]
  >`
    SELECT r."key", r."key" AS "regionName", max(r."code") AS "regionCode",
      count(*)::int AS "total",
      count(*) FILTER (WHERE r."inStock")::int AS "inStock"
    FROM (
      SELECT COALESCE("regionName", ${GLOBAL}) AS "key",
        COALESCE("regionCode", CASE WHEN "regionName" IS NULL THEN 'GLB' END) AS "code",
        "inStock"
      FROM "topups"
      WHERE "providerId" = ${query.providerId} AND "parentId" = ${query.gameId} AND "providerSku" IS NOT NULL
    ) r
    GROUP BY r."key"
    HAVING bool_or(r."inStock" IS DISTINCT FROM false)
    ORDER BY count(*) DESC, r."key" ASC`;
  return { data: rows };
}

// --- Gift cards ---

export async function listGiftCards(query: ListGiftCardsQuery) {
  const where: Prisma.GiftCardWhereInput = {
    providerId: query.providerId,
    ...(query.platform && { platform: query.platform }),
    ...(query.regionCode && { regionCode: query.regionCode }),
    ...(query.search && {
      OR: [
        { name: contains(query.search) },
        { providerSku: contains(query.search) },
        { platform: contains(query.search) },
        { regionCode: { equals: query.search.toUpperCase() } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.giftCard.findMany({
      where,
      select: giftCardSelect,
      orderBy: [{ platform: 'asc' }, { providerPrice: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
      ...toSkipTake(query),
    }),
    prisma.giftCard.count({ where }),
  ]);
  return paginated(items, total, query);
}

/**
 * The regions one brand's cards are sold for (e.g. PlayStation → US, TR, HK…), with counts.
 * Like the brand list, a region with nothing in stock is left out; a card search still finds its cards.
 * Biggest first: the main markets (US, EU…) come before one-card regions.
 */
export async function listRegions(query: ListRegionsQuery) {
  const rows = await prisma.$queryRaw<
    { key: string; regionCode: string; regionName: string | null; total: number; inStock: number }[]
  >`
    SELECT "regionCode" AS "key", "regionCode",
      max("regionName") AS "regionName",
      count(*)::int AS "total",
      count(*) FILTER (WHERE "inStock")::int AS "inStock"
    FROM "gift_cards"
    WHERE "providerId" = ${query.providerId} AND "platform" = ${query.platform}
    GROUP BY "regionCode"
    HAVING bool_or("inStock")
    ORDER BY count(*) DESC, "regionCode" ASC`;
  return { data: rows };
}

// --- Browsing groups: games (top-ups) and brands (gift cards), with how many items each holds ---

/** ILIKE pattern for a user's search: its own % and _ are matched literally */
const likePattern = (search: string) => `%${search.replace(/[\\%_]/g, '\\$&')}%`;

/** Provider tags we surface: "popular", and "fire" (trending) */
const POPULAR_TAGS = ['popular', 'fire'];

type GroupRow = { total: number; inStock: number; popular: boolean; trending: boolean };

/**
 * Browsing skips games / brands with nothing in stock, so the list shows what can be sold.
 * A search still finds them.
 */
function hideSoldOut(query: ListGroupsQuery, inStock: Prisma.Sql) {
  return query.search ? Prisma.empty : Prisma.sql`HAVING bool_or(${inStock})`;
}

export async function listGames(query: ListGroupsQuery) {
  const { skip, take } = toSkipTake(query);
  const search = query.search ? Prisma.sql`AND g."name" ILIKE ${likePattern(query.search)}` : Prisma.empty;
  const popular = query.popular ? Prisma.sql`AND g."tags" && ${POPULAR_TAGS}::text[]` : Prisma.empty;
  // Games are the parent rows (no SKU); a game without packages isn't listed
  const from = Prisma.sql`
    FROM "topups" g JOIN "topups" p ON p."parentId" = g."id"
    WHERE g."providerId" = ${query.providerId} AND g."providerSku" IS NULL ${search} ${popular}`;
  // G2Bulk doesn't report top-up stock (null): only a package marked sold out counts as unavailable
  const available = Prisma.sql`p."inStock" IS DISTINCT FROM false`;
  const having = hideSoldOut(query, available);

  const [items, [count]] = await prisma.$transaction([
    prisma.$queryRaw<(GroupRow & { id: string; name: string; imageUrl: string | null })[]>`
      SELECT g."id", g."name", g."imageUrl",
        ('popular' = ANY(g."tags")) AS "popular",
        ('fire' = ANY(g."tags")) AS "trending",
        count(*)::int AS "total",
        count(*) FILTER (WHERE ${available})::int AS "inStock"
      ${from}
      GROUP BY g."id" ${having}
      ORDER BY g."name" ASC
      LIMIT ${take} OFFSET ${skip}`,
    prisma.$queryRaw<{ total: number }[]>`
      SELECT count(*)::int AS "total" FROM (SELECT 1 ${from} GROUP BY g."id" ${having}) s`,
  ]);
  return paginated(items, count?.total ?? 0, query);
}

export async function listBrands(query: ListGroupsQuery) {
  const { skip, take } = toSkipTake(query);
  const search = query.search ? Prisma.sql`AND "platform" ILIKE ${likePattern(query.search)}` : Prisma.empty;
  const popular = query.popular ? Prisma.sql`AND "tags" && ${POPULAR_TAGS}::text[]` : Prisma.empty;
  const from = Prisma.sql`
    FROM "gift_cards"
    WHERE "providerId" = ${query.providerId} AND "platform" IS NOT NULL ${search} ${popular}`;
  const having = hideSoldOut(query, Prisma.sql`"inStock"`);

  const [items, [count]] = await prisma.$transaction([
    prisma.$queryRaw<(GroupRow & { platform: string; imageUrl: string | null })[]>`
      SELECT "platform",
        max("imageUrl") AS "imageUrl",
        bool_or('popular' = ANY("tags")) AS "popular",
        bool_or('fire' = ANY("tags")) AS "trending",
        count(*)::int AS "total",
        count(*) FILTER (WHERE "inStock")::int AS "inStock"
      ${from}
      GROUP BY "platform" ${having}
      ORDER BY "platform" ASC
      LIMIT ${take} OFFSET ${skip}`,
    prisma.$queryRaw<{ total: number }[]>`
      SELECT count(*)::int AS "total" FROM (SELECT 1 ${from} GROUP BY "platform" ${having}) s`,
  ]);
  return paginated(items, count?.total ?? 0, query);
}
