import { Prisma, type ProductKind } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { availableTopup, searchWhere, toUsd } from '../catalog/catalog.compare';
import { g2bulkComparisonRegion, regionOf, searchMatcher } from '../catalog/catalog.match';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { removeUpload, uploadUrl } from '../uploads/uploads.service';
import { amountOff } from '../discounts/discounts.pricing';
import { getAdapter, supportedProviderSlugs } from '../providers/adapters';
import { STEAM_SKU_PREFIX } from '../providers/adapters/galaxylink-steam';
import type {
  CreatePackageBody,
  OfferSearchQuery,
  SaveGroupsBody,
  UpdatePackageBody,
  UpdateRegionBody,
} from './packages.schema';

/**
 * Phase two of a product: its regions (from our Region list) and, under each, the packages customers buy.
 * A package is priced by hand per zone, in the zone's currency, and fulfilled by the cheapest of its
 * linked provider items that is in stock; the others are backups. Reads our database only, never a provider.
 */

const OFFER_SEARCH_LIMIT = 60;

const providerSelect = { select: { id: true, name: true, slug: true, isActive: true } } as const;

export const topupSelect = {
  id: true,
  name: true,
  imageUrl: true,
  providerSku: true,
  providerPrice: true,
  providerCurrency: true,
  inStock: true,
  stockQuantity: true,
  regionCode: true,
  regionName: true,
  priceEndsAt: true,
  lastSyncedAt: true,
  provider: providerSelect,
  parent: { select: { name: true, imageUrl: true } },
} satisfies Prisma.TopupSelect;

export const giftCardSelect = {
  id: true,
  name: true,
  imageUrl: true,
  providerSku: true,
  providerPrice: true,
  providerCurrency: true,
  inStock: true,
  stockQuantity: true,
  regionCode: true,
  regionName: true,
  platform: true,
  tags: true,
  lastSyncedAt: true,
  provider: providerSelect,
} satisfies Prisma.GiftCardSelect;

type TopupRow = Prisma.TopupGetPayload<{ select: typeof topupSelect }>;
type GiftCardRow = Prisma.GiftCardGetPayload<{ select: typeof giftCardSelect }>;

/** A provider item as the dashboard shows it */
export type OfferView = {
  /** The top-up or gift card id */
  id: string;
  kind: 'TOPUP' | 'GIFT_CARD';
  provider: { id: string; name: string; slug: string; isActive: boolean };
  name: string;
  /** The game or brand the provider files it under */
  family: string | null;
  imageUrl: string | null;
  sku: string;
  price: string | null;
  currency: string | null;
  priceUsd: number | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  /** Where it works, read from its name and region (GLB, US, MY/SG…) */
  region: string;
  regionName: string | null;
  /** When the supplier's sale price ends (Steam games) */
  priceEndsAt: Date | null;
  lastSyncedAt: Date | null;
};

export function fromTopup(r: TopupRow, rates: ExchangeRates | null): OfferView {
  const family = r.parent?.name ?? null;
  return {
    id: r.id,
    kind: 'TOPUP',
    provider: r.provider!,
    name: r.name,
    family,
    imageUrl: r.imageUrl ?? r.parent?.imageUrl ?? null,
    sku: r.providerSku ?? '',
    price: r.providerPrice?.toString() ?? null,
    currency: r.providerCurrency,
    priceUsd: toUsd(r.providerPrice, r.providerCurrency, rates),
    inStock: r.inStock,
    stockQuantity: r.stockQuantity,
    region:
      r.provider?.slug === 'g2bulk'
        ? g2bulkComparisonRegion(r.name, family, r.providerSku ?? undefined)
        : regionOf({ name: r.name, family, regionCode: r.regionCode, regionName: r.regionName }),
    regionName: r.regionName,
    priceEndsAt: r.priceEndsAt,
    lastSyncedAt: r.lastSyncedAt,
  };
}

export function fromGiftCard(r: GiftCardRow, rates: ExchangeRates | null): OfferView {
  return {
    id: r.id,
    kind: 'GIFT_CARD',
    provider: r.provider,
    name: r.name,
    family: r.platform,
    imageUrl: r.imageUrl,
    sku: r.providerSku,
    price: r.providerPrice?.toString() ?? null,
    currency: r.providerCurrency,
    priceUsd: toUsd(r.providerPrice, r.providerCurrency, rates),
    inStock: r.inStock,
    stockQuantity: r.stockQuantity,
    region:
      r.provider.slug === 'g2bulk'
        ? g2bulkComparisonRegion(r.name, r.tags[0] ?? r.platform)
        : regionOf({
            name: r.name,
            family: r.platform,
            regionCode: r.regionCode,
            regionName: r.regionName,
          }),
    regionName: r.regionName,
    priceEndsAt: null,
    lastSyncedAt: r.lastSyncedAt,
  };
}

/** Can fulfil an order now: in stock, at an active provider, with a price we can compare */
export const usable = (o: OfferView) =>
  o.provider.isActive &&
  o.priceUsd !== null &&
  Boolean(getAdapter(o.provider.slug)?.placeOrder) &&
  (o.inStock === true || (o.inStock === null && o.kind === 'TOPUP' && o.provider.slug === 'g2bulk'));

/** The item an order would go to: the cheapest usable one */
export function bestOf(offers: OfferView[]) {
  return offers.filter(usable).sort((a, b) => a.priceUsd! - b.priceUsd!)[0] ?? null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The price that leaves marginPct of itself as profit, as a whole number rounded up */
export const priceWithMargin = (cost: number, marginPct: number) =>
  Math.ceil(round2(cost / (1 - marginPct / 100)));

/**
 * Works out every automatic price again (or one package's) from today's supplier cost and exchange rate. A discount
 * keeps its rule. With no cost or no rate the price stays: the order's own live price check protects it.
 */
export async function applyAutoPrices(packageId?: string) {
  const [rates, rows] = await Promise.all([
    getRates().catch(() => null),
    prisma.packagePrice.findMany({
      where: { autoMarginPct: { not: null }, ...(packageId && { packageId }) },
      select: {
        id: true,
        price: true,
        compareAtPrice: true,
        autoMarginPct: true,
        discountType: true,
        discountValue: true,
        zone: { select: { currencyCode: true } },
        package: { select: { offers: { select: { topup: { select: topupSelect } } } } },
      },
    }),
  ]);
  const updates = rows.flatMap((row) => {
    const best = bestOf(row.package.offers.flatMap((o) => (o.topup ? [fromTopup(o.topup, rates)] : [])));
    const rate = rates?.rates[row.zone.currencyCode.toUpperCase()];
    if (!best?.priceUsd || !rate) return [];
    const full = new Prisma.Decimal(priceWithMargin(best.priceUsd * rate, Number(row.autoMarginPct)));
    const off =
      row.discountType && row.discountValue
        ? amountOff({ type: row.discountType, value: row.discountValue, maxDiscount: null }, full)
        : null;
    // A discount set while the game was dear never takes it below what it costs us now
    const floor = new Prisma.Decimal(best.priceUsd * rate).ceil();
    const price = off ? Prisma.Decimal.min(full, Prisma.Decimal.max(off.total, floor)) : full;
    const compareAtPrice = price.lt(full) ? full : null;
    const same =
      price.eq(row.price) &&
      (compareAtPrice && row.compareAtPrice
        ? compareAtPrice.eq(row.compareAtPrice)
        : compareAtPrice === row.compareAtPrice);
    return same
      ? []
      : [
          // updateMany: a price saved again meanwhile has a new row, and no longer stops the others
          prisma.packagePrice.updateMany({
            where: { id: row.id, autoMarginPct: row.autoMarginPct },
            data: { price, compareAtPrice },
          }),
        ];
  });
  if (updates.length) await prisma.$transaction(updates);
  return updates.length;
}

type ValueCandidate = {
  id: string;
  /** Packages only compete inside their own group: UC with UC, months with months */
  groupId: string | null;
  isActive: boolean;
  units: number | null;
  canSell: boolean;
  prices: { zoneId: string; price: number }[];
};

/**
 * "Best value" in each zone and group: the package with the lowest price per unit among a region's packages
 * that are on, can be sold and say how many units they give. Units only compare inside one group (UC with UC,
 * months with months). Only when at least two compete, or the label means nothing.
 */
export function bestValueByZone(packages: ValueCandidate[]) {
  const best = new Map<string, { id: string; perUnit: number; count: number }>();
  for (const pack of packages) {
    if (!pack.isActive || !pack.canSell || !pack.units) continue;
    for (const { zoneId, price } of pack.prices) {
      const key = `${pack.groupId ?? ''}|${zoneId}`;
      const perUnit = price / pack.units;
      const current = best.get(key);
      const count = (current?.count ?? 0) + 1;
      best.set(
        key,
        !current || perUnit < current.perUnit ? { id: pack.id, perUnit, count } : { ...current, count },
      );
    }
  }
  const zonesOf = new Map<string, string[]>();
  for (const [key, { id, count }] of best) {
    if (count < 2) continue;
    const zoneId = key.slice(key.indexOf('|') + 1);
    zonesOf.set(id, [...(zonesOf.get(id) ?? []), zoneId]);
  }
  return zonesOf;
}

/** Deletes the pictures of packages that are about to be deleted */
export async function removePackageImages(where: Prisma.ProductPackageWhereInput) {
  const rows = await prisma.productPackage.findMany({
    where: { ...where, imagePath: { not: null } },
    select: { imagePath: true },
  });
  for (const row of rows) await removeUpload(row.imagePath, 'products');
}

/** Deletes a product's region and group pictures, before the product is deleted */
export async function removeRegionAndGroupImages(productId: string) {
  const [links, groups] = await Promise.all([
    prisma.productRegion.findMany({
      where: { productId, imagePath: { not: null } },
      select: { imagePath: true },
    }),
    prisma.productPackageGroup.findMany({
      where: { productId, imagePath: { not: null } },
      select: { imagePath: true },
    }),
  ]);
  for (const row of [...links, ...groups]) await removeUpload(row.imagePath, 'products');
}

async function productOrThrow(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true, kind: true } });
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

async function regionLinkOrThrow(productId: string, linkId: string) {
  const link = await prisma.productRegion.findFirst({
    where: { id: linkId, productId },
    select: { id: true, imagePath: true },
  });
  if (!link) throw ApiError.notFound('This region is not on the product');
  return link;
}

async function packageOrThrow(productId: string, packageId: string) {
  const pack = await prisma.productPackage.findFirst({
    where: { id: packageId, productRegion: { productId } },
    select: { id: true, imagePath: true },
  });
  if (!pack) throw ApiError.notFound('Package not found');
  return pack;
}

// ── Read ────────────────────────────────────────────────────────────────

/** Everything the "Regions and packages" tab shows: regions, packages, prices, linked items, cost and profit */
export async function getTree(productId: string) {
  const product = await productOrThrow(productId);
  const rates = await getRates().catch(() => null);

  const [links, zones, regions, groups] = await Promise.all([
    prisma.productRegion.findMany({
      where: { productId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        isActive: true,
        imagePath: true,
        region: { select: { id: true, code: true, nameEn: true, nameAr: true, isActive: true } },
        packages: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          select: {
            id: true,
            nameEn: true,
            nameAr: true,
            isActive: true,
            groupId: true,
            imagePath: true,
            units: true,
            bonusUnits: true,
            bonusEn: true,
            bonusAr: true,
            badge: true,
            deliverTimes: true,
            prices: {
              select: {
                zoneId: true,
                price: true,
                compareAtPrice: true,
                discountType: true,
                discountValue: true,
                autoMarginPct: true,
              },
            },
            offers: {
              orderBy: { createdAt: 'asc' },
              select: { topup: { select: topupSelect }, giftCard: { select: giftCardSelect } },
            },
          },
        },
      },
    }),
    prisma.zone.findMany({
      orderBy: [{ isActive: 'desc' }, { nameEn: 'asc' }],
      select: { id: true, code: true, nameEn: true, nameAr: true, currencyCode: true, isActive: true },
    }),
    prisma.region.findMany({
      orderBy: { nameEn: 'asc' },
      select: { id: true, code: true, nameEn: true, nameAr: true, isActive: true },
    }),
    prisma.productPackageGroup.findMany({
      where: { productId },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        nameEn: true,
        nameAr: true,
        imagePath: true,
        _count: { select: { packages: true } },
      },
    }),
  ]);

  const zoneById = new Map(zones.map((z) => [z.id, z]));

  return {
    kind: product.kind,
    ratesUpdatedAt: rates?.updatedAt ?? null,
    // rate: units of the zone's currency per 1 USD, to work out cost and profit while typing a price
    zones: zones.map((z) => ({ ...z, rate: rates?.rates[z.currencyCode.toUpperCase()] ?? null })),
    /** Our region list, to add a region from */
    regions,
    /** The headings packages are grouped under, top first */
    groups: groups.map(({ _count, ...g }) => ({
      ...g,
      imageUrl: uploadUrl(g.imagePath),
      packageCount: _count.packages,
    })),
    productRegions: links.map((link) => {
      const packs = link.packages.map((pack) => {
        const offers = pack.offers.map((o) =>
          o.topup ? fromTopup(o.topup, rates) : fromGiftCard(o.giftCard!, rates),
        );
        return { pack, offers, best: bestOf(offers) };
      });
      const bestValue = bestValueByZone(
        packs.map(({ pack, best }) => ({
          id: pack.id,
          groupId: pack.groupId,
          isActive: pack.isActive,
          units: pack.units === null ? null : Number(pack.units) * pack.deliverTimes,
          canSell: best !== null,
          prices: pack.prices.map((p) => ({ zoneId: p.zoneId, price: Number(p.price) })),
        })),
      );

      return {
        id: link.id,
        isActive: link.isActive,
        imagePath: link.imagePath,
        imageUrl: uploadUrl(link.imagePath),
        region: link.region,
        packages: packs.map(({ pack, offers, best }) => {
          return {
            id: pack.id,
            nameEn: pack.nameEn,
            nameAr: pack.nameAr,
            isActive: pack.isActive,
            groupId: pack.groupId,
            imagePath: pack.imagePath,
            imageUrl: uploadUrl(pack.imagePath),
            units: pack.units?.toString() ?? null,
            bonusUnits: pack.bonusUnits?.toString() ?? null,
            bonusEn: pack.bonusEn,
            bonusAr: pack.bonusAr,
            badge: pack.badge,
            deliverTimes: pack.deliverTimes,
            /** Zones where it is the cheapest per unit in its region: the store shows "Best value" there */
            bestValueZoneIds: bestValue.get(pack.id) ?? [],
            offers,
            /** The item an order goes to now; null = nothing in stock, the package can't be sold */
            bestOfferId: best?.id ?? null,
            // A double costs the supplier's price twice
            costUsd: best ? round2(best.priceUsd! * pack.deliverTimes) : null,
            prices: pack.prices.map((p) => {
              const zone = zoneById.get(p.zoneId);
              const rate = zone ? rates?.rates[zone.currencyCode.toUpperCase()] : undefined;
              const price = Number(p.price);
              // Cost and profit in the zone's currency, when we have its exchange rate
              const cost = best && rate ? round2(best.priceUsd! * pack.deliverTimes * rate) : null;
              const profit = cost !== null ? round2(price - cost) : null;
              return {
                zoneId: p.zoneId,
                price: p.price.toString(),
                compareAtPrice: p.compareAtPrice?.toString() ?? null,
                discountType: p.discountType,
                discountValue: p.discountValue?.toString() ?? null,
                autoMarginPct: p.autoMarginPct === null ? null : Number(p.autoMarginPct),
                cost,
                profit,
                marginPct: profit !== null && price > 0 ? Math.round((profit / price) * 1000) / 10 : null,
              };
            }),
          };
        }),
      };
    }),
  };
}

/** Provider items of the product's kind to link to a package; ones in the region come first */
export async function searchOffers(productId: string, query: OfferSearchQuery) {
  const product = await productOrThrow(productId);
  const rates = await getRates().catch(() => null);
  const orderBy = [
    { providerPrice: { sort: 'asc' as const, nulls: 'last' as const } },
    { name: 'asc' as const },
  ];

  const offers =
    product.kind !== 'GIFT_CARD'
      ? (
          await prisma.topup.findMany({
            where: {
              providerSku: skuOf(product.kind),
              providerId: { not: null },
              provider: { slug: { in: supportedProviderSlugs } },
              AND: [
                ...(query.inStock ? [availableTopup] : []),
                searchWhere(query.search, (w) => ({
                  parent: { name: { contains: w, mode: 'insensitive' } },
                })),
              ],
            },
            select: topupSelect,
            orderBy,
            take: 400,
          })
        ).map((r) => fromTopup(r, rates))
      : (
          await prisma.giftCard.findMany({
            where: {
              provider: { slug: { in: supportedProviderSlugs } },
              ...(query.inStock && { inStock: true }),
              ...searchWhere(query.search, (w) => ({ platform: { contains: w, mode: 'insensitive' } })),
            },
            select: giftCardSelect,
            orderBy,
            take: 400,
          })
        ).map((r) => fromGiftCard(r, rates));

  const inRegion = (o: OfferView) =>
    query.regionCode ? o.region.split('/').includes(query.regionCode) : false;
  // The database matched parts of words; keep whole-word matches ("ml" is not "Html5 Games"), or the SKU typed
  const textOf = (o: OfferView) => `${o.name} ${o.family ?? ''}`;
  const matches = searchMatcher(query.search, offers.map(textOf));
  const sku = query.search.trim().toLowerCase();
  const items = offers
    .filter((o) => !sku || o.sku.toLowerCase() === sku || matches(textOf(o)))
    .map((o) => ({ ...o, inRegion: inRegion(o) }))
    .sort(
      (a, b) =>
        Number(b.inRegion) - Number(a.inRegion) ||
        Number(usable(b)) - Number(usable(a)) ||
        (a.priceUsd ?? Infinity) - (b.priceUsd ?? Infinity),
    );

  return { items: items.slice(0, OFFER_SEARCH_LIMIT), total: items.length };
}

// ── Regions ─────────────────────────────────────────────────────────────

export async function addRegion(productId: string, regionId: string) {
  await productOrThrow(productId);
  const region = await prisma.region.findUnique({ where: { id: regionId }, select: { isActive: true } });
  if (!region) throw ApiError.badRequest('That region no longer exists');
  if (!region.isActive) throw ApiError.badRequest('That region is turned off. Turn it on in Regions first');

  const last = await prisma.productRegion.aggregate({ where: { productId }, _max: { sortOrder: true } });
  try {
    return await prisma.productRegion.create({
      data: { productId, regionId, sortOrder: (last._max.sortOrder ?? 0) + 1 },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw ApiError.conflict('The product already has this region');
    }
    throw error;
  }
}

export async function updateRegion(productId: string, linkId: string, data: UpdateRegionBody) {
  const current = await regionLinkOrThrow(productId, linkId);
  await prisma.productRegion.update({ where: { id: linkId }, data });
  // A replaced or removed picture is no longer used
  if (data.imagePath !== undefined && data.imagePath !== current.imagePath)
    await removeUpload(current.imagePath, 'products');
}

/** Removes the region with its packages, prices and provider links */
export async function removeRegion(productId: string, linkId: string) {
  await regionLinkOrThrow(productId, linkId);
  await removePackageImages({ productRegionId: linkId });
  const link = await prisma.productRegion.delete({ where: { id: linkId }, select: { imagePath: true } });
  await removeUpload(link.imagePath, 'products');
}

export async function sortRegions(productId: string, ids: string[]) {
  await productOrThrow(productId);
  const count = await prisma.productRegion.count({ where: { productId, id: { in: ids } } });
  if (count !== ids.length) throw ApiError.badRequest('Some regions are not on this product');
  await prisma.$transaction(
    ids.map((id, index) => prisma.productRegion.update({ where: { id }, data: { sortOrder: index + 1 } })),
  );
}

/** Steam games are saved with the top-ups, under SKUs of their own: neither product type may link the other's */
const skuOf = (kind: ProductKind) =>
  kind === 'STEAM_GAME' ? { startsWith: STEAM_SKU_PREFIX } : { not: { startsWith: STEAM_SKU_PREFIX } };

// ── Packages ────────────────────────────────────────────────────────────

/** Zones must exist; provider items must exist and be of the product's kind */
async function assertLinks(kind: ProductKind, prices?: { zoneId: string }[], offerIds?: string[]) {
  if (prices?.length) {
    const zoneIds = prices.map((p) => p.zoneId);
    const found = await prisma.zone.count({ where: { id: { in: zoneIds } } });
    if (found !== zoneIds.length) throw ApiError.badRequest('Some zones no longer exist');
  }
  if (offerIds?.length) {
    const provider = { slug: { in: supportedProviderSlugs.filter((slug) => getAdapter(slug)?.placeOrder) } };
    const found =
      kind !== 'GIFT_CARD'
        ? await prisma.topup.count({ where: { id: { in: offerIds }, providerSku: skuOf(kind), provider } })
        : await prisma.giftCard.count({ where: { id: { in: offerIds }, provider } });
    if (found !== offerIds.length) {
      throw ApiError.badRequest(
        kind !== 'GIFT_CARD'
          ? 'Only top-up packages from supported ordering providers can be linked'
          : 'Only gift cards from supported ordering providers can be linked',
      );
    }
  }
}

/** Codes are never sent to an account: only a top-up can be delivered twice to one */
function assertDouble(kind: ProductKind, deliverTimes?: number) {
  if (kind !== 'TOPUP' && (deliverTimes ?? 1) > 1)
    throw ApiError.badRequest('Only top-up packages can be delivered twice');
}

/** The price saved must be what the discount gives: the store shows both */
function assertDiscounts(prices?: CreatePackageBody['prices']) {
  for (const p of prices ?? []) {
    if (p.discountType === null || p.discountValue === null || p.compareAtPrice === null) continue;
    const rule = { type: p.discountType, value: new Prisma.Decimal(p.discountValue), maxDiscount: null };
    const off = amountOff(rule, new Prisma.Decimal(p.compareAtPrice));
    if (!off?.total.eq(p.price)) throw ApiError.badRequest('The price does not match the discount');
  }
}

/** Only a Steam game's price follows its supplier */
function assertAuto(kind: ProductKind, prices?: CreatePackageBody['prices']) {
  if (kind !== 'STEAM_GAME' && prices?.some((p) => p.autoMarginPct !== null))
    throw ApiError.badRequest('Only Steam games can have an automatic price');
}

/** A group must be one of the product's own */
async function assertGroup(productId: string, groupId: string | null | undefined) {
  if (!groupId) return;
  const group = await prisma.productPackageGroup.findFirst({
    where: { id: groupId, productId },
    select: { id: true },
  });
  if (!group) throw ApiError.badRequest('That group is not on this product');
}

const offerRows = (kind: ProductKind, offerIds: string[]) =>
  offerIds.map((id) => (kind !== 'GIFT_CARD' ? { topupId: id } : { giftCardId: id }));

export async function createPackage(productId: string, linkId: string, data: CreatePackageBody) {
  const product = await productOrThrow(productId);
  assertDouble(product.kind, data.deliverTimes);
  assertDiscounts(data.prices);
  assertAuto(product.kind, data.prices);
  await regionLinkOrThrow(productId, linkId);
  await Promise.all([
    assertLinks(product.kind, data.prices, data.offerIds),
    assertGroup(productId, data.groupId),
  ]);

  const last = await prisma.productPackage.aggregate({
    where: { productRegionId: linkId },
    _max: { sortOrder: true },
  });
  const created = await prisma.productPackage.create({
    data: {
      productRegionId: linkId,
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      isActive: data.isActive,
      deliverTimes: data.deliverTimes,
      groupId: data.groupId,
      imagePath: data.imagePath,
      units: data.units,
      bonusUnits: data.bonusUnits,
      bonusEn: data.bonusEn,
      bonusAr: data.bonusAr,
      badge: data.badge,
      sortOrder: (last._max.sortOrder ?? 0) + 1,
      prices: { create: data.prices },
      offers: { create: offerRows(product.kind, data.offerIds) },
    },
    select: { id: true },
  });
  if (product.kind === 'STEAM_GAME') await applyAutoPrices(created.id);
  return created;
}

/** prices and offerIds, when sent, replace the package's whole list */
export async function updatePackage(productId: string, packageId: string, data: UpdatePackageBody) {
  const product = await productOrThrow(productId);
  assertDouble(product.kind, data.deliverTimes);
  assertDiscounts(data.prices);
  assertAuto(product.kind, data.prices);
  const current = await packageOrThrow(productId, packageId);
  await Promise.all([
    assertLinks(product.kind, data.prices, data.offerIds),
    assertGroup(productId, data.groupId),
  ]);

  const { prices, offerIds, ...fields } = data;
  await prisma.$transaction(async (tx) => {
    if (Object.keys(fields).length)
      await tx.productPackage.update({ where: { id: packageId }, data: fields });
    if (prices) {
      await tx.packagePrice.deleteMany({ where: { packageId } });
      if (prices.length) await tx.packagePrice.createMany({ data: prices.map((p) => ({ ...p, packageId })) });
    }
    if (offerIds) {
      await tx.packageOffer.deleteMany({ where: { packageId } });
      if (offerIds.length) {
        await tx.packageOffer.createMany({
          data: offerRows(product.kind, offerIds).map((o) => ({ ...o, packageId })),
        });
      }
    }
  });
  if (product.kind === 'STEAM_GAME') await applyAutoPrices(packageId);
  // A replaced or removed picture is no longer used
  if (data.imagePath !== undefined && data.imagePath !== current.imagePath)
    await removeUpload(current.imagePath, 'products');
}

export async function removePackage(productId: string, packageId: string) {
  const pack = await packageOrThrow(productId, packageId);
  await prisma.productPackage.delete({ where: { id: packageId } });
  await removeUpload(pack.imagePath, 'products');
}

// ── Package groups ──────────────────────────────────────────────────────

/** Saves the product's whole group list in one go (see saveGroupsBody) */
export async function saveGroups(productId: string, { groups }: SaveGroupsBody) {
  await productOrThrow(productId);
  const kept = groups.flatMap((g) => (g.id ? [g.id] : []));
  if (kept.length) {
    const found = await prisma.productPackageGroup.count({ where: { productId, id: { in: kept } } });
    if (found !== kept.length) throw ApiError.badRequest('Some groups are not on this product');
  }
  const before = await prisma.productPackageGroup.findMany({
    where: { productId, imagePath: { not: null } },
    select: { imagePath: true },
  });
  await prisma.$transaction(async (tx) => {
    // Their packages move to "no group" (the link is set to null)
    await tx.productPackageGroup.deleteMany({ where: { productId, id: { notIn: kept } } });
    for (const [index, { id, nameEn, nameAr, imagePath }] of groups.entries()) {
      const data = { nameEn, nameAr, imagePath, sortOrder: index + 1 };
      if (id) await tx.productPackageGroup.update({ where: { id }, data });
      else await tx.productPackageGroup.create({ data: { ...data, productId } });
    }
  });
  // Pictures of deleted groups, and replaced ones, are no longer used
  const used = new Set(groups.map((g) => g.imagePath));
  for (const { imagePath } of before) if (!used.has(imagePath)) await removeUpload(imagePath, 'products');
}

export async function sortPackages(productId: string, linkId: string, ids: string[]) {
  await regionLinkOrThrow(productId, linkId);
  const count = await prisma.productPackage.count({ where: { productRegionId: linkId, id: { in: ids } } });
  if (count !== ids.length) throw ApiError.badRequest('Some packages are not in this region');
  await prisma.$transaction(
    ids.map((id, index) => prisma.productPackage.update({ where: { id }, data: { sortOrder: index + 1 } })),
  );
}

// ── Health, for the products list ───────────────────────────────────────

export type ProductHealth = {
  /** Packages customers can see: on, in a region that is on */
  packages: number;
  /** Of those, how many have no provider item in stock: they can't be sold */
  noStock: number;
  /** Of those, how many sell below the provider's cost in at least one zone */
  atLoss: number;
};

/** Stock and profit of each product's shown packages, from today's provider prices and exchange rates */
export async function healthOf(productIds: string[]) {
  const health = new Map<string, ProductHealth>(
    productIds.map((id) => [id, { packages: 0, noStock: 0, atLoss: 0 }]),
  );
  if (!productIds.length) return health;

  const [rates, packs] = await Promise.all([
    getRates().catch(() => null),
    prisma.productPackage.findMany({
      where: { isActive: true, productRegion: { isActive: true, productId: { in: productIds } } },
      select: {
        deliverTimes: true,
        productRegion: { select: { productId: true } },
        prices: { select: { price: true, zone: { select: { currencyCode: true } } } },
        offers: { select: { topup: { select: topupSelect }, giftCard: { select: giftCardSelect } } },
      },
    }),
  ]);

  for (const pack of packs) {
    const row = health.get(pack.productRegion.productId)!;
    row.packages += 1;
    const best = bestOf(
      pack.offers.map((o) => (o.topup ? fromTopup(o.topup, rates) : fromGiftCard(o.giftCard!, rates))),
    );
    if (!best) {
      row.noStock += 1;
      continue;
    }
    const losing = pack.prices.some((p) => {
      const rate = rates?.rates[p.zone.currencyCode.toUpperCase()];
      return rate !== undefined && Number(p.price) < round2(best.priceUsd! * pack.deliverTimes * rate);
    });
    if (losing) row.atLoss += 1;
  }
  return health;
}
