import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { supportedProviderSlugs } from '../providers/adapters';
import {
  attachUnconfirmed,
  gameWordsOf,
  g2bulkComparisonRegion,
  groupItems,
  numbersOf,
  packKeyOf,
  regionOf,
  searchMatcher,
  searchTokensOf,
  searchWordsOf,
} from './catalog.match';
import type { CompareQuery } from './catalog.schema';

/**
 * Compare: one search across every provider's synced catalog (top-up packages and gift cards),
 * with the same product grouped so its prices sit side by side.
 * Reads our database only: it never calls a provider.
 */

/** Rows read per kind. A broad search ("pubg") stays fast; the answer says when it was cut short. */
const ROW_LIMIT = 2500;
/** Packs returned: the best matches first */
const PACK_LIMIT = 600;

const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });

/** Every typed word must appear somewhere: "pubg 60" finds PUBG Mobile's "60 UC" */
const searchWords = (search: string) => search.split(/\s+/).filter(Boolean).slice(0, 8);
const isNumberWord = (word: string) => /^\d+([.,]\d+)?$/.test(word);

/**
 * Words match the item's name or its game/brand; a number matches the name only (SKUs are full of digits).
 * A pasted SKU finds its item directly.
 */
export function searchWhere(search: string, familyOf: (w: string) => object, { numbersLater = false } = {}) {
  const all = searchWords(search);
  // Top-ups: with a word to narrow by, numbers are checked after "300 + 25" becomes 325 (a game has a few hundred packages)
  const typed = numbersLater && all.some((w) => !isNumberWord(w)) ? all.filter((w) => !isNumberWord(w)) : all;
  return {
    OR: [
      {
        AND: typed.map((w) =>
          isNumberWord(w)
            ? { name: contains(w) }
            : { OR: [{ name: contains(w) }, familyOf(w), { providerSku: contains(w) }] },
        ),
      },
      { providerSku: { equals: search.trim(), mode: 'insensitive' as const } },
    ],
  };
}

type Offer = {
  id: string;
  kind: 'topup' | 'gift_card';
  providerId: string;
  name: string;
  /** The game (top-ups) or brand/platform (gift cards) the provider files it under */
  family: string | null;
  categoryLabel?: string;
  imageUrl: string | null;
  providerSku: string;
  price: string | null;
  currency: string | null;
  /** The price in USD, to compare across currencies; null when it can't be converted */
  priceUsd: number | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  regionCode: string | null;
  regionName: string | null;
  /** Gift cards: the card's face value, e.g. 20 USD */
  denomination: string | null;
  denominationCurrency: string | null;
  /** Top-ups: what the customer must enter */
  needsPlayerId: boolean | null;
  needsServerId: boolean | null;
  lastSyncedAt: Date | null;
};

export function toUsd(amount: Prisma.Decimal | null, currency: string | null, rates: ExchangeRates | null) {
  if (amount === null || !currency) return null;
  const code = currency.toUpperCase();
  if (code === 'USD') return Number(amount);
  const rate = rates?.rates[code];
  return rate ? Number(amount) / rate : null;
}

/** In stock, or a G2Bulk top-up: G2Bulk publishes no stock for direct top-ups, it is checked live at checkout */
export const availableTopup = {
  OR: [
    { inStock: true },
    { inStock: null, providerPrice: { gt: 0 }, provider: { slug: 'g2bulk', isActive: true } },
  ],
} satisfies Prisma.TopupWhereInput;

async function findTopups(search: string, inStock: boolean, rates: ExchangeRates | null) {
  const where: Prisma.TopupWhereInput = {
    providerSku: { not: null },
    provider: comparisonProviders,
    AND: [
      ...(inStock ? [availableTopup] : []),
      searchWhere(search, (w) => ({ parent: { name: contains(w) } }), { numbersLater: true }),
    ],
  };
  const rows = await prisma.topup.findMany({
    where,
    select: {
      id: true,
      name: true,
      imageUrl: true,
      providerId: true,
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
      parent: { select: { name: true, imageUrl: true } },
    },
    orderBy: [{ providerPrice: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
    take: ROW_LIMIT + 1,
  });

  return rows.map((r): Offer => ({
    id: r.id,
    kind: 'topup',
    providerId: r.providerId as string,
    name: r.name,
    family: r.parent?.name ?? null,
    imageUrl: r.imageUrl ?? r.parent?.imageUrl ?? null,
    providerSku: r.providerSku as string,
    price: r.providerPrice?.toString() ?? null,
    currency: r.providerCurrency,
    priceUsd: toUsd(r.providerPrice, r.providerCurrency, rates),
    inStock: r.inStock,
    stockQuantity: r.stockQuantity,
    // A package with no region is sold everywhere
    regionCode: r.regionCode,
    regionName: r.regionName,
    denomination: null,
    denominationCurrency: null,
    needsPlayerId: r.needsPlayerId,
    needsServerId: r.needsServerId,
    lastSyncedAt: r.lastSyncedAt,
  }));
}

async function findGiftCards(search: string, inStock: boolean, rates: ExchangeRates | null) {
  const where: Prisma.GiftCardWhereInput = {
    provider: comparisonProviders,
    ...(inStock && { inStock: true }),
    ...searchWhere(search, (w) => ({ platform: contains(w) })),
  };
  const rows = await prisma.giftCard.findMany({
    where,
    select: {
      id: true,
      name: true,
      imageUrl: true,
      providerId: true,
      providerSku: true,
      platform: true,
      tags: true,
      providerPrice: true,
      providerCurrency: true,
      inStock: true,
      stockQuantity: true,
      regionCode: true,
      regionName: true,
      denomination: true,
      denominationCurrency: true,
      lastSyncedAt: true,
    },
    orderBy: [{ providerPrice: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
    take: ROW_LIMIT + 1,
  });

  return rows.map((r): Offer => ({
    id: r.id,
    kind: 'gift_card',
    providerId: r.providerId,
    name: r.name,
    family: r.platform,
    categoryLabel: r.tags[0],
    imageUrl: r.imageUrl,
    providerSku: r.providerSku,
    price: r.providerPrice?.toString() ?? null,
    currency: r.providerCurrency,
    priceUsd: toUsd(r.providerPrice, r.providerCurrency, rates),
    inStock: r.inStock,
    stockQuantity: r.stockQuantity,
    regionCode: r.regionCode,
    regionName: r.regionName,
    denomination: r.denomination?.toString() ?? null,
    denominationCurrency: r.denominationCurrency,
    needsPlayerId: null,
    needsServerId: null,
    lastSyncedAt: r.lastSyncedAt,
  }));
}

/** What can be bought first, cheapest first; offers without a comparable price go last */
const byPrice = (a: Offer, b: Offer) =>
  Number(b.inStock) - Number(a.inStock) || (a.priceUsd ?? Infinity) - (b.priceUsd ?? Infinity);

/** A trailing "(Indonesia)", "(Global)", "(Manual)": the region header already says it */
const TRAILING_NOTE = /\s*\([^)]*\)\s*$/;

/**
 * The name a person would call it: the shortest provider name that doesn't start with the game
 * ("110 Diamonds" over "Freefire Europe 110"), without a trailing region note.
 */
function titleOf(offers: (Offer & { region: string })[]) {
  const names = offers.map((o) => {
    const name = o.name.trim();
    const bare = name.replace(TRAILING_NOTE, '').trim();
    const note = name.slice(bare.length).replace(/[()]/g, '').trim();
    // Keep a note that isn't a place: "Prime (1 Month)"
    const keep = note && regionOf({ name: note }) === 'GLB' && !/^(global|manual|worldwide)$/i.test(note);
    const title = keep ? name : bare || name;
    const game = gameWordsOf(o.family);
    return { name: game === 'wuthering waves' && /^\d+$/.test(title) ? `${title} Lunite` : title, game };
  });
  const startsWithGame = (n: { name: string; game: string }) =>
    n.game !== '' && gameWordsOf(n.name).startsWith(n.game.split(' ')[0] as string);
  const pool = names.filter((n) => !startsWithGame(n));
  return (pool.length > 0 ? pool : names).map((n) => n.name).sort((a, b) => a.length - b.length)[0] as string;
}

/** The biggest number in a pack's name, to list packs small to large */
const amountOf = (numbers: string) => Math.max(0, ...numbers.split(' ').filter(Boolean).map(Number));

/** Areas a region can't be told from: listed after real countries */
const ANYWHERE = new Set(['GLB', 'ROW']);
const comparisonProviders = {
  slug: { in: supportedProviderSlugs },
  OR: [{ isActive: true }, { slug: 'g2bulk' }],
} satisfies Prisma.ProviderWhereInput;

export async function compareOffers(query: CompareQuery) {
  // Without rates, USD prices still compare; other currencies just don't get a USD price
  const rates = await getRates().catch(() => null);

  const [providers, topups, giftCards] = await Promise.all([
    prisma.provider.findMany({
      where: comparisonProviders,
      select: { id: true, slug: true, name: true, isActive: true, lastSyncedAt: true },
      orderBy: { name: 'asc' },
    }),
    query.kind === 'gift_cards' ? [] : findTopups(query.search, query.inStock, rates),
    query.kind === 'topups' ? [] : findGiftCards(query.search, query.inStock, rates),
  ]);

  const previewId = providers.find((provider) => provider.slug === 'g2bulk')?.id;
  const activeProviders = new Set(
    providers.filter((provider) => provider.isActive).map((provider) => provider.id),
  );
  const truncated = topups.length > ROW_LIMIT || giftCards.length > ROW_LIMIT;

  // The database matched parts of words; a number must match whole: "20" is not "2014"
  const wanted = searchWordsOf(query.search);
  const numbers = wanted.filter((w) => /^\d/.test(w));
  const exactNumbers = [...numbers].sort().join(' ');
  const pastedSku = query.search.trim().toLowerCase();
  const relevance = new Map<Offer, number>();
  const rows = [...topups.slice(0, ROW_LIMIT), ...giftCards.slice(0, ROW_LIMIT)];
  const textOf = (o: Offer) => `${o.name} ${o.family ?? ''}`;
  const matches = searchMatcher(query.search, rows.map(textOf));
  const offers = rows
    .filter((o) => {
      if (o.providerSku.toLowerCase() === pastedSku) {
        relevance.set(o, 2);
        return true;
      }
      if (!matches(textOf(o))) return false;
      // Whole words found, out of all typed: "steam 20" ranks "Steam Wallet 20 USD" over "Steam Deck 20"
      const tokens = searchTokensOf(textOf(o));
      const found = wanted.filter((w) => tokens.has(w)).length / Math.max(wanted.length, 1);
      // …and an item whose number is exactly the one typed over "Duke Nukem 3D 20th Anniversary"
      const exact = numbers.length > 0 && numbersOf(o.name) === exactNumbers ? 0.5 : 0;
      relevance.set(o, found + exact);
      return true;
    })
    // Where each can really be used, read from its name, game/brand, currency and stored region
    .map((o) => ({
      ...o,
      region:
        o.providerId === previewId
          ? g2bulkComparisonRegion(o.name, o.categoryLabel ?? o.family, o.providerSku)
          : regionOf(o),
    }));

  // How often each game/brand is named, so a pack is filed under the name most providers use
  const gameCount = new Map<string, number>();
  const spellings = new Map<string, Map<string, number>>();
  for (const o of offers) {
    const game = gameWordsOf(o.family);
    if (!game || !o.family) continue;
    gameCount.set(game, (gameCount.get(game) ?? 0) + 1);
    const counts = spellings.get(game) ?? new Map<string, number>();
    counts.set(o.family.trim(), (counts.get(o.family.trim()) ?? 0) + 1);
    spellings.set(game, counts);
  }
  // One spelling per game on the whole page: the most used ("Free Fire" over "Freefire"), the shortest on ties
  const spellingOf = (game: string) =>
    [...(spellings.get(game) ?? new Map<string, number>()).entries()].sort(
      (a, b) => b[1] - a[1] || a[0].length - b[0].length,
    )[0]?.[0] ?? null;

  const groups = attachUnconfirmed(groupItems(offers, packKeyOf), (offer) => offer.providerId === previewId);
  const packs = groups.map(({ key, items }) => {
    // Eligible: could take an order for this pack now. A region-unconfirmed offer is shown for review only
    const eligible = (o: (typeof offers)[number]) =>
      o.region === key.region &&
      o.priceUsd !== null &&
      activeProviders.has(o.providerId) &&
      (o.inStock === true || (o.inStock === null && o.kind === 'topup' && o.providerId === previewId));
    const sorted = [...items]
      .sort(byPrice)
      .map((o) => ({ ...o, regionConfirmed: o.region === key.region, eligible: eligible(o) }));
    const priced = sorted.filter((o) => o.priceUsd !== null && o.regionConfirmed);
    // The best price is one that can be bought now; out of stock everywhere, the cheapest listed
    const buyable = priced.filter((o) => o.inStock && o.eligible);
    const prices = priced.map((o) => o.priceUsd as number);
    const first = sorted[0] as (typeof sorted)[number];

    // The game/brand: the one most named across the results, in its most used spelling
    const gameKey = sorted
      .map((o) => gameWordsOf(o.family))
      .filter(Boolean)
      .sort((a, b) => (gameCount.get(b) ?? 0) - (gameCount.get(a) ?? 0) || b.length - a.length)[0];
    const game = gameKey ? spellingOf(gameKey) : null;

    return {
      key: `${key.bucket}|${key.words.join(' ')}`,
      kind: first.kind,
      title: titleOf(sorted),
      game,
      gameKey: gameKey ?? '',
      amount: amountOf(key.numbers),
      imageUrl: sorted.find((o) => o.imageUrl)?.imageUrl ?? null,
      region: key.region,
      providerIds: [...new Set(sorted.map((o) => o.providerId))],
      bestPriceUsd: (buyable[0] ?? priced[0])?.priceUsd ?? null,
      highestPriceUsd: prices.length > 0 ? Math.max(...prices) : null,
      inStock: sorted.some((o) => o.eligible),
      relevance: Math.max(...sorted.map((o) => relevance.get(o) ?? 0)),
      offers: sorted,
    };
  });

  // Keep the best matches (products more providers sell first: that's where comparing pays)
  packs.sort((a, b) => b.relevance - a.relevance || b.providerIds.length - a.providerIds.length);
  const shown = packs.slice(0, PACK_LIMIT);

  // All of one region together, whichever provider it came from
  const byRegion = new Map<string, typeof shown>();
  for (const p of shown) byRegion.set(p.region, [...(byRegion.get(p.region) ?? []), p]);

  const regions = [...byRegion.entries()].map(([code, list]) => {
    // Inside a region: by game, then small packs to large, top-ups before codes
    list.sort(
      (a, b) =>
        b.relevance - a.relevance ||
        a.gameKey.localeCompare(b.gameKey) ||
        a.amount - b.amount ||
        a.kind.localeCompare(b.kind) ||
        a.title.localeCompare(b.title),
    );
    return {
      code,
      providerIds: [...new Set(list.flatMap((p) => p.providerIds))],
      /** Packs at two or more providers: what can be compared here */
      comparable: list.filter((p) => p.providerIds.length > 1).length,
      relevance: Math.max(...list.map((p) => p.relevance)),
      packs: list.map(({ gameKey: _gameKey, region: _region, ...p }) => p),
    };
  });

  // Best matches first; then the regions with the most to compare; "Global" ahead of single countries on ties
  regions.sort(
    (a, b) =>
      b.relevance - a.relevance ||
      b.comparable - a.comparable ||
      Number(ANYWHERE.has(b.code)) - Number(ANYWHERE.has(a.code)) ||
      b.packs.length - a.packs.length,
  );

  return {
    search: query.search,
    providers,
    offerCount: offers.length,
    packCount: packs.length,
    truncated: truncated || packs.length > PACK_LIMIT,
    ratesUpdatedAt: rates?.updatedAt ?? null,
    regions,
  };
}
