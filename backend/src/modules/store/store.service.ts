import { activeFaqs, publishedPicks } from '../home-page/home-page.service';
import { publishedPages } from '../store-pages/store-pages.service';
import { getSettings } from '../settings/settings.service';
import { hasPlayerCheck } from '../orders/orders.player-check';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { listActive as activeSlides } from '../home-slides/home-slides.service';
import {
  bestValueByZone,
  fromGiftCard,
  fromTopup,
  giftCardSelect,
  topupSelect,
  usable,
} from '../products/packages.service';
import { uploadUrl } from '../uploads/uploads.service';
import { paginated, type PaginationQuery, toSkipTake } from '../../utils/pagination';
import { publicReviews } from '../reviews/reviews.service';
import type { StoreCategoryQuery, StoreProductsQuery } from './store.routes';
import { GIFT } from '../steam-games/steam-games.tags';
import { seriesOf } from './store.series';
import { searchProducts } from './store.search';

/**
 * What the store front reads, without signing in. Only what a customer may see: no providers,
 * costs or stock levels, only whether a package can be bought now. Prices are in the zone's currency.
 * Reads are cached for a few seconds, so a busy home page does not hit the database on every visit.
 */

const CACHE_MS = 15_000;
/** Reviews that come with the product page */
const FIRST_REVIEWS = 5;
const cache = new Map<string, { at: number; value: unknown }>();

/** Loads in progress: requests that arrive together while the copy is old share one load, not one each */
const loading = new Map<string, Promise<unknown>>();

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value as T;
  const running = loading.get(key);
  if (running) return running as Promise<T>;
  const next = load()
    .then((value) => {
      cache.set(key, { at: Date.now(), value });
      if (cache.size > 500) cache.delete(cache.keys().next().value as string);
      return value;
    })
    .finally(() => loading.delete(key));
  loading.set(key, next);
  return next;
}

// ── Zones ───────────────────────────────────────────────────────────────

const zoneSelect = {
  id: true,
  code: true,
  nameEn: true,
  nameAr: true,
  dialCode: true,
  currencyCode: true,
  currencyEn: true,
  currencyAr: true,
} satisfies Prisma.ZoneSelect;
type StoreZone = Prisma.ZoneGetPayload<{ select: typeof zoneSelect }>;

export function zones() {
  return cached('zones', () =>
    // Country selector, bounded even if the zone table grows beyond the ISO country list.
    prisma.zone.findMany({
      take: 250,
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
      select: zoneSelect,
    }),
  );
}

/** The zone asked for, or the first one when it is unknown or off */
async function zoneOf(code?: string): Promise<StoreZone> {
  const all = await zones();
  const zone = all.find((z) => z.code === code?.toUpperCase()) ?? all[0];
  if (!zone) throw new ApiError(503, 'The store has no country to sell in yet');
  return zone;
}

// ── Regions, in the order the store shows them ──────────────────────────

const regionOrder = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];
const packageOrder = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

/** The regions accounts in Egypt mostly use come first, for every product; the rest keep the dashboard's order */
const NEAREST = ['EG', 'MENA', 'GLB', 'WW', 'US', 'SA', 'AE', 'EU', 'TR', 'GB'];
function nearestFirst<T extends { region: { code: string } }>(links: T[]): T[] {
  const rank = (l: T) => {
    const at = NEAREST.indexOf(l.region.code);
    return at < 0 ? NEAREST.length : at;
  };
  return [...links].sort((a, b) => rank(a) - rank(b));
}

// ── Product cards ───────────────────────────────────────────────────────

const offerSelect = {
  select: { topup: { select: topupSelect }, giftCard: { select: giftCardSelect } },
} as const;

const sellable = (offers: Prisma.PackageOfferGetPayload<typeof offerSelect>[], rates: ExchangeRates | null) =>
  offers.some((o) => usable(o.topup ? fromTopup(o.topup, rates) : fromGiftCard(o.giftCard!, rates)));

const cardSelect = (zoneId: string) =>
  ({
    id: true,
    slug: true,
    kind: true,
    nameEn: true,
    nameAr: true,
    imagePath: true,
    cardImagePath: true,
    bannerPath: true,
    imageAltEn: true,
    imageAltAr: true,
    category: { select: { slug: true, nameEn: true, nameAr: true } },
    tags: { orderBy: { sortOrder: 'asc' }, take: 3, select: { labelEn: true, labelAr: true } },
    checkoutFields: { where: { kind: 'PASSWORD' }, select: { kind: true } },
    regions: {
      where: { isActive: true },
      orderBy: regionOrder,
      select: {
        region: { select: { code: true } },
        packages: {
          where: { isActive: true, prices: { some: { zoneId } } },
          orderBy: packageOrder,
          select: {
            groupId: true,
            prices: { where: { zoneId }, select: { price: true, compareAtPrice: true } },
            offers: offerSelect,
          },
        },
      },
    },
  }) satisfies Prisma.ProductSelect;
type CardRow = Prisma.ProductGetPayload<{ select: ReturnType<typeof cardSelect> }>;

/** A product in a list: its picture, and the price its page opens on */
function toCard(p: CardRow, zone: StoreZone, rates: ExchangeRates | null) {
  let from: { price: Prisma.Decimal; compareAtPrice: Prisma.Decimal | null } | null = null;
  let onSale = false;
  let saleEndsAt: Date | null = null;
  let opensOn: string | null = null;
  const links = nearestFirst(p.regions);
  // The page opens on the first region, and there the first group, with something to buy: the card says that price
  for (const link of links) {
    const packs = link.packages.filter((pack) => pack.prices[0] && sellable(pack.offers, rates));
    for (const { prices } of packs) if (prices[0]!.compareAtPrice?.gt(prices[0]!.price)) onSale = true;
    if (from) continue;
    const group = link.packages.find((x) => packs.some((s) => s.groupId === x.groupId))?.groupId;
    for (const { groupId, prices, offers } of packs)
      if (groupId === group && (!from || prices[0]!.price.lt(from.price))) {
        from = prices[0]!;
        saleEndsAt = offers.find((o) => o.topup?.priceEndsAt)?.topup?.priceEndsAt ?? null;
      }
    if (from) opensOn = link.region.code;
  }
  const discounted = !!from?.compareAtPrice?.gt(from.price);
  const regionCodes = links.filter((r) => r.packages.length > 0).map((r) => r.region.code);
  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    // Top-ups show their square cover; gift cards their card artwork
    imageUrl: uploadUrl(p.kind === 'TOPUP' ? p.imagePath : (p.cardImagePath ?? p.imagePath)),
    /** The wide artwork, for the banners of the store's pages */
    wideImageUrl: uploadUrl(p.bannerPath),
    imageAltEn: p.imageAltEn,
    imageAltAr: p.imageAltAr,
    category: p.category,
    // "Steam gift" is on every game and says nothing on its card
    tags: p.tags.filter((t) => p.kind !== 'STEAM_GAME' || t.labelEn !== GIFT.labelEn).slice(0, 2),
    /** Delivered by signing in to the customer's game account (asks for a password) */
    loginTopup: p.checkoutFields.length > 0,
    /** The region fromPrice belongs to comes first */
    regionCodes: [...new Set(opensOn ? [opensOn, ...regionCodes] : regionCodes)],
    /** null = nothing can be bought in this country right now */
    fromPrice: from?.price.toString() ?? null,
    compareAtPrice: discounted ? from!.compareAtPrice!.toString() : null,
    /** When Steam's sale behind that price ends; null when it has none or no known end */
    saleEndsAt:
      discounted && p.kind === 'STEAM_GAME' && saleEndsAt && saleEndsAt > new Date() ? saleEndsAt : null,
    currency: zone.currencyCode,
    /** A package that can be bought now is cheaper than its "was" price */
    onSale,
  };
}
export type ProductCard = ReturnType<typeof toCard>;

const visibleProduct = { isActive: true, category: { isActive: true } } satisfies Prisma.ProductWhereInput;
const productOrder = [{ sortOrder: 'asc' as const }, { createdAt: 'desc' as const }];

async function cards(where: Prisma.ProductWhereInput, zone: StoreZone, take?: number) {
  const [rows, rates] = await Promise.all([
    prisma.product.findMany({
      where: { ...visibleProduct, ...where },
      orderBy: productOrder,
      take,
      select: cardSelect(zone.id),
    }),
    getRates().catch(() => null),
  ]);
  return rows.map((r) => toCard(r, zone, rates));
}

// ── Categories ──────────────────────────────────────────────────────────

const categorySelect = {
  id: true,
  slug: true,
  nameEn: true,
  nameAr: true,
  descriptionEn: true,
  descriptionAr: true,
  imagePath: true,
  imageAltEn: true,
  imageAltAr: true,
  _count: { select: { products: { where: { isActive: true } } } },
} satisfies Prisma.CategorySelect;

function toCategory({
  imagePath,
  _count,
  ...c
}: Prisma.CategoryGetPayload<{ select: typeof categorySelect }>) {
  return { ...c, imageUrl: uploadUrl(imagePath), productCount: _count.products };
}

async function activeCategories() {
  const rows = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
    select: categorySelect,
  });
  return rows.map(toCategory).filter((c) => c.productCount > 0);
}

export function categories() {
  return cached('categories', activeCategories);
}

const categoryPageSelect = {
  ...categorySelect,
  metaTitleEn: true,
  metaTitleAr: true,
  metaDescriptionEn: true,
  metaDescriptionAr: true,
} satisfies Prisma.CategorySelect;

/** A category page: the category (with its SEO texts) and its products a page at a time, top-ups or gift cards only (kind) */
export async function category(slug: string, query: StoreCategoryQuery) {
  const zone = await zoneOf(query.zone);
  return cached(
    `category:${slug}:${zone.code}:${query.kind ?? ''}:${query.page}:${query.limit}`,
    async () => {
      const row = await prisma.category.findFirst({
        where: { slug, isActive: true },
        select: categoryPageSelect,
      });
      if (!row) {
        const old = await prisma.categorySlugRedirect.findUnique({
          where: { slug },
          select: { category: { select: { slug: true, isActive: true } } },
        });
        if (old?.category.isActive) return { redirect: old.category.slug };
        throw ApiError.notFound('Category not found');
      }
      const where: Prisma.ProductWhereInput = {
        ...visibleProduct,
        categoryId: row.id,
        ...(query.kind ? { kind: query.kind } : {}),
      };
      const [rows, total, rates] = await Promise.all([
        prisma.product.findMany({
          where,
          orderBy: productOrder,
          ...toSkipTake(query),
          select: cardSelect(zone.id),
        }),
        prisma.product.count({ where }),
        getRates().catch(() => null),
      ]);
      return {
        zone,
        category: toCategory(row),
        ...paginated(
          rows.map((r) => toCard(r, zone, rates)),
          total,
          query,
        ),
      };
    },
  );
}

// ── Home, search ────────────────────────────────────────────────────────

/** Products in the order they were picked (hidden or deleted ones drop out) */
async function pickedCards(ids: string[], zone: StoreZone) {
  if (ids.length === 0) return [];
  const found = await cards({ id: { in: ids } }, zone);
  return ids.map((id) => found.find((c) => c.id === id)).filter((c) => c !== undefined);
}

/**
 * The home page, top to bottom: banner slides, then the hand-picked categories, top-ups, popular products and
 * gift cards (a section that is off or empty comes back as []), then the FAQs, and the page's SEO texts.
 */
export async function home(zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  return cached(`home:${zone.code}`, async () => {
    const [slides, allCategories, picks, faqs, settings] = await Promise.all([
      activeSlides(),
      activeCategories(),
      publishedPicks(),
      activeFaqs(),
      getSettings(),
    ]);
    const [topups, popular, giftCards] = await Promise.all([
      pickedCards(picks.topups, zone),
      pickedCards(picks.popular, zone),
      pickedCards(picks.giftCards, zone),
    ]);
    return {
      zone,
      slides: slides.map(
        ({
          id,
          imageUrl,
          mobileImageUrl,
          titleEn,
          titleAr,
          subtitleEn,
          subtitleAr,
          buttonEn,
          buttonAr,
          linkUrl,
        }) => ({
          id,
          imageUrl,
          mobileImageUrl,
          titleEn,
          titleAr,
          subtitleEn,
          subtitleAr,
          buttonEn,
          buttonAr,
          linkUrl,
        }),
      ),
      categories: picks.categories
        .map((id) => allCategories.find((c) => c.id === id))
        .filter((c) => c !== undefined),
      topups,
      popular,
      giftCards,
      faqs,
      seo: {
        metaTitleEn: settings.homeMetaTitleEn,
        metaTitleAr: settings.homeMetaTitleAr,
        metaDescriptionEn: settings.homeMetaDescriptionEn,
        metaDescriptionAr: settings.homeMetaDescriptionAr,
      },
    };
  });
}

/**
 * The store page (/store), top to bottom: offers, best sellers (most bought in the last 30 days, or the home
 * page's popular picks before there are sales) and the newest products. Plus the page's SEO texts.
 */
const SHOP_TAKE = 12;
const BEST_SELLER_DAYS = 30;

async function bestSellerIds() {
  const since = new Date(Date.now() - BEST_SELLER_DAYS * 24 * 60 * 60 * 1000);
  const rows = await prisma.order.groupBy({
    by: ['productId'],
    where: {
      isTest: false,
      productId: { not: null },
      status: { in: ['PAID', 'PROCESSING', 'COMPLETED'] },
      createdAt: { gte: since },
    },
    _count: { _all: true },
    orderBy: { _count: { productId: 'desc' } },
    take: SHOP_TAKE * 2,
  });
  return rows.map((r) => r.productId!);
}

export async function shop(zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  return cached(`shop:${zone.code}`, async () => {
    const [onSaleRows, sold, picks, latest, settings] = await Promise.all([
      cards(
        {
          regions: {
            some: {
              isActive: true,
              packages: {
                some: {
                  isActive: true,
                  prices: { some: { zoneId: zone.id, compareAtPrice: { not: null } } },
                },
              },
            },
          },
        },
        zone,
        48,
      ),
      bestSellerIds(),
      publishedPicks(),
      prisma.product.findMany({
        where: visibleProduct,
        orderBy: { createdAt: 'desc' },
        take: SHOP_TAKE,
        select: { id: true },
      }),
      getSettings(),
    ]);
    const bestSellers = (await pickedCards(sold.length > 0 ? sold : picks.popular, zone)).slice(0, SHOP_TAKE);
    return {
      zone,
      offers: onSaleRows.filter((c) => c.onSale).slice(0, SHOP_TAKE),
      bestSellers,
      latest: await pickedCards(
        latest.map((p) => p.id),
        zone,
      ),
      seo: {
        metaTitleEn: settings.storeMetaTitleEn,
        metaTitleAr: settings.storeMetaTitleAr,
        metaDescriptionEn: settings.storeMetaDescriptionEn,
        metaDescriptionAr: settings.storeMetaDescriptionAr,
      },
    };
  });
}

/** The words each visible product is found by (a few dozen products, kept with the rest of the catalogue) */
const searchEntries = () =>
  cached('search', async () => {
    // What top-ups sell, without the amounts (UC, شدة). Gift card packages only repeat the card's name and value
    const [rows, packs] = await Promise.all([
      prisma.product.findMany({
        where: visibleProduct,
        select: {
          id: true,
          nameEn: true,
          nameAr: true,
          slug: true,
          category: { select: { nameEn: true, nameAr: true } },
          tags: { select: { labelEn: true, labelAr: true } },
          packageGroups: { select: { nameEn: true, nameAr: true } },
        },
      }),
      prisma.productPackage.findMany({
        where: {
          isActive: true,
          productRegion: { isActive: true, product: { ...visibleProduct, kind: 'TOPUP' } },
        },
        select: { nameEn: true, nameAr: true, productRegion: { select: { productId: true } } },
      }),
    ]);
    const sold = new Map<string, Set<string>>();
    for (const { nameEn, nameAr, productRegion } of packs) {
      const words = sold.get(productRegion.productId) ?? new Set();
      for (const name of [nameEn, nameAr]) words.add(name.replace(/[\d,.+]+/g, ' ').trim());
      sold.set(productRegion.productId, words);
    }
    return rows.map((p) => ({
      id: p.id,
      extras: [
        ...p.tags.flatMap((t) => [t.labelEn, t.labelAr]),
        ...p.packageGroups.flatMap((g) => [g.nameEn, g.nameAr]),
        ...(sold.get(p.id) ?? []),
      ],
      names: [p.nameEn, p.nameAr, p.slug],
      category: [p.category.nameEn, p.category.nameAr],
    }));
  });

/** Every product on the store, a page at a time: search by name (q) and filter top-ups or gift cards (kind) */
/** Products with a package on sale here that costs less than `below` */
const pricedBelow = (zoneId: string, below: number): Prisma.ProductWhereInput => ({
  regions: {
    some: {
      isActive: true,
      packages: { some: { isActive: true, prices: { some: { zoneId, price: { lt: below } } } } },
    },
  },
});

// ── Steam games ─────────────────────────────────────────────────────────

const DEALS = 24;
const BEST_SELLERS = 10;
const visibleGame = { ...visibleProduct, kind: 'STEAM_GAME' } satisfies Prisma.ProductWhereInput;
const tagKey = (labelEn: string) =>
  labelEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The series on the store, each with its games */
const gameSeries = () =>
  cached('game-series', async () =>
    seriesOf(
      await prisma.product.findMany({
        where: visibleGame,
        orderBy: productOrder,
        select: { id: true, nameEn: true, steamAppId: true, imagePath: true, bannerPath: true },
      }),
    ),
  );

/** The games' tags, the most used first */
const gameTagList = () =>
  cached('game-tags', async () => {
    const [rows, games] = await Promise.all([
      prisma.productTag.groupBy({
        by: ['labelEn', 'labelAr'],
        where: { product: visibleGame },
        _count: { _all: true },
        orderBy: [{ _count: { labelEn: 'desc' } }, { labelEn: 'asc' }],
        take: 100,
      }),
      prisma.product.count({ where: visibleGame }),
    ]);
    return rows.map(({ labelEn, labelAr, _count }) => ({
      key: tagKey(labelEn),
      labelEn,
      labelAr,
      count: _count._all,
      /** On every game: nothing to choose */
      onAll: _count._all === games,
    }));
  });

/** The games with the biggest discounts */
async function gameDeals(zone: StoreZone) {
  const rows = await prisma.packagePrice.findMany({
    where: {
      zoneId: zone.id,
      compareAtPrice: { not: null },
      package: { isActive: true, productRegion: { isActive: true, product: visibleGame } },
    },
    select: {
      price: true,
      compareAtPrice: true,
      package: { select: { productRegion: { select: { productId: true } } } },
    },
  });
  const off = (price: unknown, was: unknown) => 1 - Number(price) / Number(was);
  const most = new Map<string, number>();
  for (const r of rows) {
    const id = r.package.productRegion.productId;
    most.set(id, Math.max(most.get(id) ?? 0, off(r.price, r.compareAtPrice)));
  }
  const ids = [...most].sort((a, b) => b[1] - a[1]).slice(0, DEALS * 2);
  // A card shows its cheapest edition, whose discount can be another one
  return (await cards({ id: { in: ids.map(([id]) => id) } }, zone))
    .filter((c) => c.compareAtPrice !== null)
    .sort((a, b) => off(b.fromPrice, b.compareAtPrice) - off(a.fromPrice, a.compareAtPrice))
    .slice(0, DEALS);
}

/** The Steam games page above its list. `top` = Steam AppIDs, the best selling first */
export async function games(zoneCode?: string, top: number[] = []) {
  const zone = await zoneOf(zoneCode);
  return cached(`games:${zone.code}:${top.join()}`, async () => {
    const place = new Map(top.map((appId, i) => [appId, i]));
    const placeOf = (appId: number | null) => place.get(appId ?? 0) ?? top.length;
    const [deals, sellers, series, tags] = await Promise.all([
      gameDeals(zone),
      prisma.product.findMany({
        where: { ...visibleGame, steamAppId: { in: top } },
        select: { id: true, steamAppId: true },
      }),
      gameSeries(),
      gameTagList(),
    ]);
    // A few more than shown, for the ones that can't be bought now
    const ids = sellers
      .sort((a, b) => placeOf(a.steamAppId) - placeOf(b.steamAppId))
      .slice(0, BEST_SELLERS * 2)
      .map((p) => p.id);
    const best = (await cards({ id: { in: ids } }, zone))
      .filter((c) => c.fromPrice !== null)
      .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
      .slice(0, BEST_SELLERS);
    return {
      deals,
      best,
      // The series that sells the most first, then the longest one
      series: series
        .map(({ slug, nameEn, nameAr, games: list }) => {
          const first = [...list].sort((a, b) => placeOf(a.steamAppId) - placeOf(b.steamAppId));
          return {
            slug,
            nameEn,
            nameAr,
            count: list.length,
            wideImageUrl: uploadUrl(first.find((g) => g.bannerPath)?.bannerPath ?? null),
            coverUrls: first.flatMap((g) => uploadUrl(g.imagePath) ?? []).slice(0, 3),
            place: placeOf(first[0]!.steamAppId),
          };
        })
        .sort((a, b) => a.place - b.place || b.count - a.count)
        .map(({ place: _place, ...s }) => s),
      tags: tags.filter((t) => !t.onAll).map(({ key, labelEn, labelAr }) => ({ key, labelEn, labelAr })),
    };
  });
}

/** Games with every tag asked for; an unknown tag finds none */
async function withTags(keys: string[]): Promise<Prisma.ProductWhereInput[]> {
  const all = await gameTagList();
  return keys.map((key) => ({
    tags: { some: { labelEn: { in: all.filter((t) => t.key === key).map((t) => t.labelEn) } } },
  }));
}

export async function products(query: StoreProductsQuery) {
  const zone = await zoneOf(query.zone);
  const term = query.q?.trim();
  const series = query.series ? (await gameSeries()).find((s) => s.slug === query.series) : undefined;
  const where: Prisma.ProductWhereInput = {
    ...visibleProduct,
    ...(query.kind ? { kind: query.kind } : {}),
    ...(term ? { id: { in: searchProducts(await searchEntries(), term) } } : {}),
    AND: [
      ...(query.maxPrice ? [pricedBelow(zone.id, query.maxPrice)] : []),
      ...(query.tags?.length ? await withTags(query.tags) : []),
      ...(query.series ? [{ id: { in: series?.games.map((g) => g.id) ?? [] } }] : []),
    ],
    ...(query.minPrice ? { NOT: pricedBelow(zone.id, query.minPrice) } : {}),
  };
  return cached(
    `products:${zone.code}:${query.kind ?? ''}:${term ?? ''}:${query.minPrice ?? ''}:${query.maxPrice ?? ''}:${query.tags?.join() ?? ''}:${query.series ?? ''}:${query.page}:${query.limit}`,
    async () => {
      const [rows, total, rates] = await Promise.all([
        prisma.product.findMany({
          where,
          orderBy: productOrder,
          ...toSkipTake(query),
          select: cardSelect(zone.id),
        }),
        prisma.product.count({ where }),
        getRates().catch(() => null),
      ]);
      return {
        zone,
        ...paginated(
          rows.map((r) => toCard(r, zone, rates)),
          total,
          query,
        ),
      };
    },
  );
}

/**
 * Everything the store shows, for sitemap.xml: live products (by slug and kind) and pages with
 * content, each with when it last changed. Not priced, so not per zone.
 */
export function sitemap() {
  return cached('sitemap', async () => {
    const [products, pages] = await Promise.all([
      prisma.product.findMany({
        where: visibleProduct,
        orderBy: productOrder,
        select: { slug: true, kind: true, updatedAt: true },
      }),
      publishedPages(),
    ]);
    return { products, pages };
  });
}

/** More of a product's approved reviews, a page at a time */
export function productReviews(slug: string, query: PaginationQuery) {
  return cached(`reviews:${slug}:${query.page}:${query.limit}`, async () => {
    const row = await prisma.product.findFirst({ where: { slug, ...visibleProduct }, select: { id: true } });
    if (!row) throw ApiError.notFound('Product not found');
    return publicReviews(row.id, query);
  });
}

// ── Product page ────────────────────────────────────────────────────────

const productSelect = (zoneId: string) =>
  ({
    id: true,
    slug: true,
    kind: true,
    nameEn: true,
    nameAr: true,
    descriptionEn: true,
    descriptionAr: true,
    contentEn: true,
    contentAr: true,
    imagePath: true,
    bannerPath: true,
    cardImagePath: true,
    screenshotPaths: true,
    gameInfo: true,
    imageAltEn: true,
    imageAltAr: true,
    metaTitleEn: true,
    metaTitleAr: true,
    metaDescriptionEn: true,
    metaDescriptionAr: true,
    regionNoteEn: true,
    regionNoteAr: true,
    noteEn: true,
    noteAr: true,
    noteEndsAt: true,
    termsEn: true,
    termsAr: true,
    updatedAt: true,
    category: { select: { id: true, slug: true, nameEn: true, nameAr: true, isActive: true } },
    tags: { orderBy: { sortOrder: 'asc' }, select: { labelEn: true, labelAr: true } },
    faqs: {
      orderBy: { sortOrder: 'asc' },
      select: { questionEn: true, questionAr: true, answerEn: true, answerAr: true },
    },
    steps: { orderBy: { sortOrder: 'asc' }, select: { textEn: true, textAr: true } },
    checkoutFields: {
      orderBy: { sortOrder: 'asc' },
      select: { kind: true, labelEn: true, labelAr: true, placeholder: true, required: true },
    },
    packageGroups: {
      orderBy: { sortOrder: 'asc' },
      select: { id: true, nameEn: true, nameAr: true, imagePath: true },
    },
    regions: {
      where: { isActive: true },
      orderBy: regionOrder,
      select: {
        id: true,
        imagePath: true,
        region: { select: { code: true, nameEn: true, nameAr: true } },
        packages: {
          where: { isActive: true, prices: { some: { zoneId } } },
          orderBy: packageOrder,
          select: {
            id: true,
            nameEn: true,
            nameAr: true,
            groupId: true,
            imagePath: true,
            units: true,
            bonusUnits: true,
            bonusEn: true,
            bonusAr: true,
            badge: true,
            deliverTimes: true,
            prices: {
              where: { zoneId },
              select: { zoneId: true, price: true, compareAtPrice: true, discountType: true },
            },
            offers: offerSelect,
          },
        },
      },
    },
  }) satisfies Prisma.ProductSelect;

export async function product(slug: string, zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  return cached(`product:${slug}:${zone.code}`, async () => {
    const [row, rates] = await Promise.all([
      prisma.product.findFirst({ where: { slug, ...visibleProduct }, select: productSelect(zone.id) }),
      getRates().catch(() => null),
    ]);
    if (!row) {
      const old = await prisma.productSlugRedirect.findUnique({
        where: { slug },
        select: {
          product: { select: { slug: true, isActive: true, category: { select: { isActive: true } } } },
        },
      });
      if (old?.product.isActive && old.product.category.isActive) return { redirect: old.product.slug };
      throw ApiError.notFound('Product not found');
    }

    const {
      regions,
      packageGroups,
      imagePath,
      bannerPath,
      cardImagePath,
      screenshotPaths,
      noteEn,
      noteAr,
      noteEndsAt,
      category: cat,
      ...rest
    } = row;
    const productImage = uploadUrl(cardImagePath ?? imagePath);
    const groupImage = new Map(packageGroups.map((g) => [g.id, g.imagePath]));
    const noteShown = !noteEndsAt || noteEndsAt > new Date();

    const storeRegions = nearestFirst(regions)
      .map((link) => {
        const packs = link.packages.map((p) => ({ p, canSell: sellable(p.offers, rates) }));
        const bestValue = bestValueByZone(
          packs.map(({ p, canSell }) => ({
            id: p.id,
            groupId: p.groupId,
            isActive: true,
            units: p.units === null ? null : Number(p.units) * p.deliverTimes,
            canSell,
            prices: p.prices.map((x) => ({ zoneId: x.zoneId, price: Number(x.price) })),
          })),
        );
        return {
          id: link.id,
          region: link.region,
          packages: packs.map(({ p, canSell }) => {
            const price = p.prices[0]!;
            const image = p.imagePath ?? (p.groupId ? groupImage.get(p.groupId) : null) ?? link.imagePath;
            return {
              id: p.id,
              nameEn: p.nameEn,
              nameAr: p.nameAr,
              groupId: p.groupId,
              // No package picture: the game's square cover, which suits a small square tile
              imageUrl: uploadUrl(image ?? imagePath),
              units: p.units?.toString() ?? null,
              bonusUnits: p.bonusUnits?.toString() ?? null,
              bonusEn: p.bonusEn,
              bonusAr: p.bonusAr,
              badge: p.badge,
              /** 2 = a double: tops the account up twice, units each time */
              deliverTimes: p.deliverTimes,
              bestValue: bestValue.has(p.id),
              price: price.price.toString(),
              compareAtPrice:
                price.compareAtPrice && price.compareAtPrice.gt(price.price)
                  ? price.compareAtPrice.toString()
                  : null,
              /** Shown as it was set: a percentage or an amount off. null = an old price with no rule */
              discountType: price.discountType,
              inStock: canSell,
            };
          }),
        };
      })
      .filter((r) => r.packages.length > 0);

    const usedGroups = new Set(storeRegions.flatMap((r) => r.packages.map((p) => p.groupId)));
    const [related, reviews] = await Promise.all([
      cards({ categoryId: cat.id, id: { not: row.id } }, zone, 8),
      publicReviews(row.id, { page: 1, limit: FIRST_REVIEWS }),
    ]);

    return {
      zone,
      product: {
        ...rest,
        category: { slug: cat.slug, nameEn: cat.nameEn, nameAr: cat.nameAr },
        imageUrl: uploadUrl(imagePath),
        cardImageUrl: productImage,
        bannerUrl: uploadUrl(bannerPath),
        /** Steam games: pictures from inside the game (its facts are in gameInfo) */
        screenshots: screenshotPaths.map((path) => uploadUrl(path)!),
        noteEn: noteShown ? noteEn : null,
        noteAr: noteShown ? noteAr : null,
        groups: packageGroups
          .filter((g) => usedGroups.has(g.id))
          .map((g) => ({ id: g.id, nameEn: g.nameEn, nameAr: g.nameAr })),
        regions: storeRegions,
        playerCheck: hasPlayerCheck(row.slug),
        /** Approved reviews by real buyers: {count, average, data: the newest, meta} */
        reviews,
      },
      related,
    };
  });
}
