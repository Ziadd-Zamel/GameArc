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
import { getPage as settingsPage, type StorePage } from '../settings/settings.service';
import { uploadUrl } from '../uploads/uploads.service';

/**
 * What the store front reads, without signing in. Only what a customer may see: no providers,
 * costs or stock levels, only whether a package can be bought now. Prices are in the zone's currency.
 * Reads are cached for a few seconds, so a busy home page does not hit the database on every visit.
 */

const CACHE_MS = 15_000;
const cache = new Map<string, { at: number; value: unknown }>();

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value as T;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 500) cache.delete(cache.keys().next().value as string);
  return value;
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
    prisma.zone.findMany({ where: { isActive: true }, orderBy: { nameEn: 'asc' }, select: zoneSelect }),
  );
}

/** The zone asked for, or the first one when it is unknown or off */
async function zoneOf(code?: string): Promise<StoreZone> {
  const all = await zones();
  const zone = all.find((z) => z.code === code?.toUpperCase()) ?? all[0];
  if (!zone) throw new ApiError(503, 'The store has no country to sell in yet');
  return zone;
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
    imageAltEn: true,
    imageAltAr: true,
    category: { select: { slug: true, nameEn: true, nameAr: true } },
    tags: { orderBy: { sortOrder: 'asc' }, take: 2, select: { labelEn: true, labelAr: true } },
    regions: {
      where: { isActive: true },
      select: {
        region: { select: { code: true } },
        packages: {
          where: { isActive: true, prices: { some: { zoneId } } },
          select: {
            prices: { where: { zoneId }, select: { price: true, compareAtPrice: true } },
            offers: offerSelect,
          },
        },
      },
    },
  }) satisfies Prisma.ProductSelect;
type CardRow = Prisma.ProductGetPayload<{ select: ReturnType<typeof cardSelect> }>;

/** A product in a list: its picture, and the lowest price of what can be bought now */
function toCard(p: CardRow, zone: StoreZone, rates: ExchangeRates | null) {
  let from: { price: Prisma.Decimal; compareAtPrice: Prisma.Decimal | null } | null = null;
  for (const link of p.regions) {
    for (const pack of link.packages) {
      const price = pack.prices[0];
      if (!price || !sellable(pack.offers, rates)) continue;
      if (!from || price.price.lt(from.price)) from = price;
    }
  }
  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    imageUrl: uploadUrl(p.cardImagePath ?? p.imagePath),
    imageAltEn: p.imageAltEn,
    imageAltAr: p.imageAltAr,
    category: p.category,
    tags: p.tags,
    regionCodes: [...new Set(p.regions.filter((r) => r.packages.length > 0).map((r) => r.region.code))],
    /** null = nothing can be bought in this country right now */
    fromPrice: from?.price.toString() ?? null,
    compareAtPrice:
      from?.compareAtPrice && from.compareAtPrice.gt(from.price) ? from.compareAtPrice.toString() : null,
    currency: zone.currencyCode,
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
  showOnHome: true,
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

export async function category(slug: string, zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  return cached(`category:${slug}:${zone.code}`, async () => {
    const row = await prisma.category.findFirst({ where: { slug, isActive: true }, select: categorySelect });
    if (!row) {
      const old = await prisma.categorySlugRedirect.findUnique({
        where: { slug },
        select: { category: { select: { slug: true, isActive: true } } },
      });
      if (old?.category.isActive) return { redirect: old.category.slug };
      throw ApiError.notFound('Category not found');
    }
    return { category: toCategory(row), products: await cards({ categoryId: row.id }, zone) };
  });
}

// ── Home, search ────────────────────────────────────────────────────────

export async function home(zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  return cached(`home:${zone.code}`, async () => {
    const [slides, allCategories, featured] = await Promise.all([
      activeSlides(),
      activeCategories(),
      cards({ showOnHome: true }, zone, 24),
    ]);
    const homeCategories = allCategories.filter((c) => c.showOnHome);
    const sections = await Promise.all(
      homeCategories.map(async (c) => ({
        category: c,
        products: await cards({ category: { slug: c.slug } }, zone, 12),
      })),
    );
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
      categories: allCategories,
      featured,
      sections: sections.filter((s) => s.products.length > 0),
    };
  });
}

export async function search(q: string | undefined, zoneCode?: string) {
  const zone = await zoneOf(zoneCode);
  const term = q?.trim();
  if (!term) return { zone, products: await cards({}, zone, 48) };
  const contains = { contains: term, mode: 'insensitive' as const };
  return {
    zone,
    products: await cards(
      {
        OR: [
          { nameEn: contains },
          { nameAr: contains },
          { slug: contains },
          { category: { OR: [{ nameEn: contains }, { nameAr: contains }] } },
        ],
      },
      zone,
      48,
    ),
  };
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
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        imagePath: true,
        region: { select: { code: true, nameEn: true, nameAr: true } },
        packages: {
          where: { isActive: true, prices: { some: { zoneId } } },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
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
            prices: { where: { zoneId }, select: { zoneId: true, price: true, compareAtPrice: true } },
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
        select: { product: { select: { slug: true, isActive: true } } },
      });
      if (old?.product.isActive) return { redirect: old.product.slug };
      throw ApiError.notFound('Product not found');
    }

    const {
      regions,
      packageGroups,
      imagePath,
      bannerPath,
      cardImagePath,
      noteEn,
      noteAr,
      noteEndsAt,
      category: cat,
      ...rest
    } = row;
    const productImage = uploadUrl(cardImagePath ?? imagePath);
    const groupImage = new Map(packageGroups.map((g) => [g.id, g.imagePath]));
    const noteShown = !noteEndsAt || noteEndsAt > new Date();

    const storeRegions = regions
      .map((link) => {
        const packs = link.packages.map((p) => ({ p, canSell: sellable(p.offers, rates) }));
        const bestValue = bestValueByZone(
          packs.map(({ p, canSell }) => ({
            id: p.id,
            groupId: p.groupId,
            isActive: true,
            units: p.units === null ? null : Number(p.units),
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
              imageUrl: image ? uploadUrl(image) : productImage,
              units: p.units?.toString() ?? null,
              bonusUnits: p.bonusUnits?.toString() ?? null,
              bonusEn: p.bonusEn,
              bonusAr: p.bonusAr,
              badge: p.badge,
              bestValue: bestValue.has(p.id),
              price: price.price.toString(),
              compareAtPrice:
                price.compareAtPrice && price.compareAtPrice.gt(price.price)
                  ? price.compareAtPrice.toString()
                  : null,
              inStock: canSell,
            };
          }),
        };
      })
      .filter((r) => r.packages.length > 0);

    const usedGroups = new Set(storeRegions.flatMap((r) => r.packages.map((p) => p.groupId)));
    const related = await cards({ categoryId: cat.id, id: { not: row.id } }, zone, 8);

    return {
      zone,
      product: {
        ...rest,
        category: { slug: cat.slug, nameEn: cat.nameEn, nameAr: cat.nameAr },
        imageUrl: uploadUrl(imagePath),
        cardImageUrl: productImage,
        bannerUrl: uploadUrl(bannerPath),
        noteEn: noteShown ? noteEn : null,
        noteAr: noteShown ? noteAr : null,
        groups: packageGroups
          .filter((g) => usedGroups.has(g.id))
          .map((g) => ({ id: g.id, nameEn: g.nameEn, nameAr: g.nameAr })),
        regions: storeRegions,
      },
      related,
    };
  });
}

// ── Pages ───────────────────────────────────────────────────────────────

export async function page(key: StorePage) {
  const found = await settingsPage(key);
  if (!found) throw ApiError.notFound('Page not found');
  return found;
}
