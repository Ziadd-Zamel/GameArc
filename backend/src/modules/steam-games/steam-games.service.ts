import { Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { toUsd } from '../catalog/catalog.compare';
import { type ExchangeRates, getRates } from '../exchange-rates/exchange-rates.service';
import { paginated, toSkipTake } from '../../utils/pagination';
import { applyAutoPrices, bestOf, fromTopup, topupSelect } from '../products/packages.service';
import {
  STEAM_BATCH,
  STEAM_SKU_PREFIX,
  type SteamEdition,
  type SteamGame,
  gamesByIds,
  parseSteamSku,
  searchGames,
  steamSku,
} from '../providers/adapters/galaxylink-steam';
import { getAdapter } from '../providers/adapters';
import { autoPrice, priceBeforeDiscount } from '../products/auto-price';
import { assertSlugFree } from '../products/products.service';
import { uploadUrl } from '../uploads/uploads.service';
import type {
  AddEditionsBody,
  AddGameBody,
  DraftGameBody,
  ListAddedQuery,
  SaveEditionsBody,
  SearchGamesQuery,
} from './steam-games.schema';
import { readGameInfo, readStoreItem } from './steam-games.facts';
import { removePictures, saveGamePictures } from './steam-games.pictures';
import { READY_GAMES } from './ready-games';
import { STEAM_CATEGORY, editionName, gameTexts } from './steam-games.texts';

/**
 * Steam games sold as gifts through GalaxyLink. Thousands exist there, so staff search them live and add the ones to
 * sell: the game becomes a hidden product with its pictures, texts and editions, ready to check and turn on. Only
 * added games are saved and refreshed.
 */

const PAGE_SIZE = 20;
/**
 * The gifts' Steam region. Egyptian accounts are in Steam's Middle East zone, which GalaxyLink sells as TR.
 * providers.settings.steamRegion changes it for games added from then on.
 */
const DEFAULT_REGION = 'TR';
/** Sold in Egypt, for Steam accounts in Egypt */
const ZONE = 'EG';
const CATEGORY = 'steam-games';

async function supplier() {
  const row = await prisma.provider.findUnique({
    where: { slug: 'galaxylink' },
    select: { id: true, apiBaseUrl: true, settings: true, isActive: true },
  });
  if (!row?.isActive || !getAdapter('galaxylink')?.isConfigured()) return null;
  const region = (row.settings as { steamRegion?: unknown } | null)?.steamRegion;
  return {
    id: row.id,
    base: row.apiBaseUrl.replace(/\/+$/, ''),
    region: typeof region === 'string' && /^[A-Z]{2,5}$/.test(region) ? region : DEFAULT_REGION,
  };
}

async function supplierOrThrow() {
  const found = await supplier();
  if (!found) throw ApiError.conflict('GalaxyLink is turned off or not set up');
  return found;
}

/** GalaxyLink's errors carry no secrets: staff see why it failed */
const live = <T>(call: Promise<T>) =>
  call.catch((err: unknown) => {
    throw new ApiError(502, `GalaxyLink did not answer: ${(err as Error).message}`);
  });

async function gameViews(games: SteamGame[]) {
  const [products, rates] = await Promise.all([
    prisma.product.findMany({
      where: { steamAppId: { in: games.map((g) => g.appId) } },
      select: { id: true, steamAppId: true, isActive: true },
    }),
    getRates().catch(() => null),
  ]);
  const byApp = new Map(products.map((p) => [p.steamAppId, p]));
  const rate = rates?.rates.EGP;
  const costOf = (e: SteamEdition) => {
    const usd = e.price && toUsd(new Prisma.Decimal(e.price), e.currency, rates);
    return usd && rate ? Math.round(usd * rate * 100) / 100 : null;
  };
  return games.map(({ appId, name, imageUrl, editions }) => ({
    appId,
    name,
    imageUrl,
    /** Its Arabic and English texts are already written */
    ready: READY_GAMES.some((g) => g.appId === appId),
    product: byApp.has(appId) ? { id: byApp.get(appId)!.id, isActive: byApp.get(appId)!.isActive } : null,
    editions: editions.map((e) => {
      const costEgp = costOf(e);
      return { ...e, costEgp, sellsFor: costEgp === null ? null : autoPrice(costEgp) };
    }),
  }));
}

/** The supplier's games by name or AppID, with what each edition costs us now */
export async function search({ search, page }: SearchGamesQuery) {
  const { base, region } = await supplierOrThrow();
  const { total, games } = await live(
    searchGames(base, { search, region, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  );
  return { data: await gameViews(games), meta: { page, limit: PAGE_SIZE, total } };
}

/** The next games whose texts are written and that are not added yet, to add with one click */
export async function readyGames() {
  const [{ base, region }, added] = await Promise.all([
    supplierOrThrow(),
    prisma.product.findMany({ where: { steamAppId: { not: null } }, select: { steamAppId: true } }),
  ]);
  const have = new Set(added.map((p) => p.steamAppId));
  const next = READY_GAMES.filter((g) => !have.has(g.appId)).slice(0, PAGE_SIZE);
  const games = await live(
    gamesOf(
      base,
      region,
      next.map((g) => g.appId),
    ),
  );
  return { data: await gameViews(games.map((game) => ({ ...game, editions: writtenEditions(game) }))) };
}

/** Without the add-ons and bundles the supplier lists among some games' editions */
function writtenEditions({ appId, editions }: SteamGame) {
  const chosen = READY_GAMES.find((g) => g.appId === appId)?.editions;
  return chosen ? editions.filter((e) => chosen.includes(e.packageId)) : editions;
}

async function gamesOf(base: string, region: string, appIds: number[]) {
  const out: SteamGame[] = [];
  for (let i = 0; i < appIds.length; i += STEAM_BATCH) {
    out.push(...(await gamesByIds(base, appIds.slice(i, i + STEAM_BATCH), region)));
  }
  return out;
}

const slugify = (name: string) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/['’™®©]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100) || 'steam-game';

async function freeSlug(name: string, appId: number) {
  const slug = slugify(name);
  const [product, old] = await Promise.all([
    prisma.product.findUnique({ where: { slug }, select: { id: true } }),
    prisma.productSlugRedirect.findUnique({ where: { slug }, select: { slug: true } }),
  ]);
  return product || old ? `${slug}-${appId}` : slug;
}

/** The game's editions where the other supplier items are, so linking, stock, cost and buying work the same */
async function saveEditions(
  tx: Prisma.TransactionClient,
  providerId: string,
  region: string,
  game: SteamGame,
  editions: SteamEdition[],
) {
  const parent = await tx.topup.upsert({
    where: { slug: `galaxylink-steam-${game.appId}` },
    create: {
      slug: `galaxylink-steam-${game.appId}`,
      name: game.name.slice(0, 255),
      imageUrl: game.imageUrl?.slice(0, 500),
      providerId,
    },
    update: { name: game.name.slice(0, 255), imageUrl: game.imageUrl?.slice(0, 500) },
    select: { id: true },
  });
  const ids: string[] = [];
  for (const e of editions) {
    const providerSku = steamSku(region, game.appId, e.packageId);
    const data = { ...editionData(e), parentId: parent.id, name: e.name.slice(0, 255), regionCode: region };
    const row = await tx.topup.upsert({
      where: { providerId_providerSku: { providerId, providerSku } },
      create: { ...data, providerId, providerSku, slug: providerSku.replaceAll(':', '-').toLowerCase() },
      update: data,
      select: { id: true },
    });
    ids.push(row.id);
  }
  return ids;
}

const editionData = (e: SteamEdition) => ({
  providerPrice: e.price,
  providerCurrency: e.currency,
  inStock: e.inStock,
  priceEndsAt: e.discountEndsAt,
  discountPercent: e.discountPercent,
  lastSyncedAt: new Date(),
});

/** The chosen editions, cheapest first, with what each costs us now in the zone's currency */
function priceEditions(
  game: SteamGame,
  packageIds: number[] | undefined,
  rates: ExchangeRates | null,
  currency: string,
) {
  const editions = (packageIds ? game.editions : writtenEditions(game)).filter(
    (e) => e.price !== null && (!packageIds || packageIds.includes(e.packageId)),
  );
  if (!editions.length || (packageIds && editions.length !== packageIds.length))
    throw ApiError.badRequest('Some of these editions are not sold in our region');
  const rate = rates?.rates[currency];
  return editions
    .map((e) => {
      const usd = toUsd(new Prisma.Decimal(e.price!), e.currency, rates);
      if (!rate || usd === null) throw ApiError.conflict('No exchange rate right now, try again in a minute');
      return { e, cost: usd * rate };
    })
    .sort((a, b) => a.cost - b.cost);
}

async function assertNew(appId: number) {
  const exists = await prisma.product.findUnique({ where: { steamAppId: appId }, select: { id: true } });
  if (exists) throw ApiError.conflict('This game is already in the products');
}

/** The game's page filled in: its written texts (or general ones), and Steam's pictures saved as ours */
async function pageOf(game: SteamGame) {
  // The supplier's own id of the game it confirmed, never the number typed in the request
  const item = await readStoreItem(game.appId);
  const [{ cover, banner, screenshots }, info] = await Promise.all([
    saveGamePictures(game.appId, item),
    readGameInfo(game.appId, item),
  ]);
  if (!cover) {
    await removePictures([banner, ...screenshots]);
    throw new ApiError(502, "Steam's picture of this game could not be saved. Try again");
  }
  const { product, ...lists } = gameTexts(
    game,
    READY_GAMES.find((g) => g.appId === game.appId),
    info,
    item?.tags?.map((t) => t.tagid),
  );
  return {
    info,
    page: {
      ...product,
      ...lists,
      slug: await freeSlug(product.nameEn, game.appId),
      imagePath: cover,
      bannerPath: banner,
      screenshotPaths: screenshots,
      isActive: false,
    },
  };
}

/** What the Add page shows before anything is added */
export async function draft({ appId }: DraftGameBody) {
  await assertNew(appId);
  const { base, region } = await supplierOrThrow();
  const [game] = await live(gamesByIds(base, [appId], region));
  if (!game) throw ApiError.notFound('GalaxyLink does not sell this game in our region');
  const { info, page } = await pageOf(game);
  const { screenshotPaths, ...fields } = page;
  return {
    ...fields,
    imageUrl: uploadUrl(page.imagePath),
    bannerUrl: uploadUrl(page.bannerPath),
    screenshots: screenshotPaths.map((path) => ({ path, url: uploadUrl(path)! })),
    gameInfo: info,
  };
}

/** Adds a game with its editions and prices: the page staff edited, or a filled-in hidden one */
export async function add({ appId, packageIds, page: edited }: AddGameBody) {
  await Promise.all([assertNew(appId), edited && assertSlugFree(edited.slug)]);
  const { id: providerId, base, region } = await supplierOrThrow();
  const [[game], zone, regionRow, rates] = await Promise.all([
    live(gamesByIds(base, [appId], region)),
    prisma.zone.findUnique({ where: { code: ZONE }, select: { id: true, currencyCode: true } }),
    prisma.region.findUnique({ where: { code: ZONE }, select: { id: true } }),
    getRates().catch(() => null),
  ]);
  if (!game) throw ApiError.notFound('GalaxyLink does not sell this game in our region');
  if (!zone || !regionRow) throw ApiError.badRequest('Add Egypt to the zones and the regions first');
  const priced = priceEditions(game, packageIds, rates, zone.currencyCode);

  // The facts are always read here from Steam, never taken from the request
  const { info, page: filled } = edited
    ? { info: await readGameInfo(appId, await readStoreItem(appId)), page: edited }
    : await pageOf(game);
  const { tags, faqs, steps, ...page } = filled;
  let added: { id: string; nameEn: string; slug: string };
  try {
    added = await prisma.$transaction(async (tx) => {
      const topupIds = await saveEditions(
        tx,
        providerId,
        region,
        game,
        priced.map((p) => p.e),
      );
      const [category, last] = await Promise.all([
        tx.category.upsert({
          where: { slug: CATEGORY },
          create: { slug: CATEGORY, ...STEAM_CATEGORY },
          update: {},
          select: { id: true },
        }),
        tx.product.aggregate({ _max: { sortOrder: true } }),
      ]);
      return tx.product.create({
        data: {
          ...page,
          kind: 'STEAM_GAME',
          steamAppId: appId,
          gameInfo: info ?? undefined,
          categoryId: category.id,
          sortOrder: (last._max.sortOrder ?? 0) + 1,
          tags: { create: tags.map((t, sortOrder) => ({ ...t, sortOrder })) },
          faqs: { create: faqs.map((t, sortOrder) => ({ ...t, sortOrder })) },
          steps: { create: steps.map((t, sortOrder) => ({ ...t, sortOrder })) },
          checkoutFields: { create: { kind: 'STEAM_INVITE', required: true } },
          regions: {
            create: {
              regionId: regionRow.id,
              packages: {
                create: priced.map(({ e, cost }, i) => ({
                  ...editionName(game.name, e.name),
                  sortOrder: i + 1,
                  prices: {
                    create: {
                      zoneId: zone.id,
                      price: autoPrice(cost),
                      autoPrice: true,
                    },
                  },
                  offers: { create: { topupId: topupIds[i]! } },
                })),
              },
            },
          },
        },
        select: { id: true, nameEn: true, slug: true },
      });
    });
  } catch (err) {
    // The edited page's pictures stay: staff can press Save again
    if (!edited) await removePictures([page.imagePath, page.bannerPath, ...page.screenshotPaths]);
    // Two people added it at once
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
      throw ApiError.conflict('This game is already in the products');
    throw err;
  }
  // The price before Steam's sale
  await applyAutoPrices();
  return added;
}

const addedSelect = {
  id: true,
  nameEn: true,
  nameAr: true,
  slug: true,
  steamAppId: true,
  imagePath: true,
  isActive: true,
  regions: {
    select: {
      packages: {
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true,
          nameEn: true,
          nameAr: true,
          isActive: true,
          prices: {
            where: { zone: { code: ZONE } },
            select: {
              price: true,
              compareAtPrice: true,
              autoPrice: true,
              discountType: true,
              discountValue: true,
              zone: { select: { currencyCode: true } },
            },
          },
          offers: { select: { topup: { select: topupSelect } } },
        },
      },
    },
  },
} satisfies Prisma.ProductSelect;

type AddedRow = Prisma.ProductGetPayload<{ select: typeof addedSelect }>;

const round2 = (n: number) => Math.round(n * 100) / 100;

function toAdded({ regions, imagePath, ...game }: AddedRow, rates: ExchangeRates | null) {
  return {
    ...game,
    imageUrl: uploadUrl(imagePath),
    editions: regions.flatMap((r) =>
      r.packages.map(({ prices: [p], offers, ...pack }) => {
        const items = offers.flatMap((o) => (o.topup ? [fromTopup(o.topup, rates)] : []));
        const best = bestOf(items);
        // Out of stock: the last known cost still tells what it earns
        const usd = (best ?? items[0])?.priceUsd ?? null;
        const rate = rates?.rates[p?.zone.currencyCode ?? 'EGP'];
        const cost = usd !== null && rate ? round2(usd * rate) : null;
        const price = p ? Number(p.price) : null;
        return {
          ...pack,
          inStock: best !== null,
          saleEndsAt: (best ?? items[0])?.priceEndsAt ?? null,
          cost,
          price,
          /** The price before our own discount */
          fullPrice: p ? priceBeforeDiscount(p, cost) : null,
          /** The crossed-out price customers see: before our discount or Steam's sale */
          compareAtPrice: p?.compareAtPrice ? Number(p.compareAtPrice) : null,
          profit: cost !== null && price !== null ? round2(price - cost) : null,
          discount:
            p?.discountType && p.discountValue
              ? { type: p.discountType, value: Number(p.discountValue) }
              : null,
        };
      }),
    ),
  };
}

/** The games in the store, newest first */
export async function listAdded(query: ListAddedQuery) {
  const appId = /^\d{1,9}$/.test(query.search ?? '') ? Number(query.search) : undefined;
  const where: Prisma.ProductWhereInput = {
    kind: 'STEAM_GAME',
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.search && {
      OR: [
        { nameEn: { contains: query.search, mode: 'insensitive' as const } },
        { nameAr: { contains: query.search } },
        ...(appId ? [{ steamAppId: appId }] : []),
      ],
    }),
  };
  const [[rows, total], rates] = await Promise.all([
    prisma.$transaction([
      prisma.product.findMany({
        where,
        select: addedSelect,
        orderBy: { createdAt: 'desc' },
        ...toSkipTake(query),
      }),
      prisma.product.count({ where }),
    ]),
    getRates().catch(() => null),
  ]);
  return paginated(
    rows.map((r) => toAdded(r, rates)),
    total,
    query,
  );
}

async function addedOrThrow(id: string) {
  const row = await prisma.product.findFirst({ where: { id, kind: 'STEAM_GAME' }, select: addedSelect });
  if (!row?.steamAppId) throw ApiError.notFound('Steam game not found');
  return { ...row, steamAppId: row.steamAppId };
}

/** The Steam packages a game already sells */
const soldPackageIds = (row: AddedRow) =>
  new Set(
    row.regions.flatMap((r) =>
      r.packages.flatMap((p) =>
        p.offers.flatMap((o) => parseSteamSku(o.topup?.providerSku ?? '')?.packageId ?? []),
      ),
    ),
  );

/** An added game's editions, and the supplier's other ones (none while the supplier does not answer) */
export async function editionsOf(id: string) {
  const row = await addedOrThrow(id);
  const [rates, more] = await Promise.all([getRates().catch(() => null), otherEditions(row).catch(() => [])]);
  return { ...toAdded(row, rates), more };
}

async function otherEditions(row: AddedRow & { steamAppId: number }) {
  const from = await supplier();
  if (!from) return [];
  const sold = soldPackageIds(row);
  const [game] = await gameViews(await gamesByIds(from.base, [row.steamAppId], from.region));
  return game?.editions.filter((e) => e.price !== null && !sold.has(e.packageId)) ?? [];
}

export async function updateEditions(id: string, { editions }: SaveEditionsBody) {
  const [row, zone, rates] = await Promise.all([
    addedOrThrow(id),
    prisma.zone.findUnique({ where: { code: ZONE }, select: { id: true } }),
    getRates().catch(() => null),
  ]);
  if (!zone) throw ApiError.badRequest('Add Egypt to the zones first');
  const saved = new Map(toAdded(row, rates).editions.map((e) => [e.id, e]));
  const writes = editions.flatMap(({ id: packageId, isActive, discount }) => {
    const edition = saved.get(packageId);
    if (!edition) throw ApiError.badRequest('Some editions are not on this game');
    if (edition.price === null && edition.cost === null)
      throw ApiError.conflict('No cost for this edition right now, try again in a minute');
    const rule = {
      autoPrice: true,
      discountType: discount?.type ?? null,
      discountValue: discount?.value ?? null,
    };
    return [
      prisma.productPackage.update({ where: { id: packageId }, data: { isActive } }),
      prisma.packagePrice.upsert({
        where: { packageId_zoneId: { packageId, zoneId: zone.id } },
        create: { ...rule, packageId, zoneId: zone.id, price: edition.price ?? autoPrice(edition.cost!) },
        update: rule,
      }),
    ];
  });
  await prisma.$transaction(writes);
  await applyAutoPrices();
  return toAdded(await addedOrThrow(id), rates);
}

/** Sells more of the supplier's editions, after the ones already there */
export async function addEditions(id: string, { packageIds }: AddEditionsBody) {
  const [row, { id: providerId, base, region }, zone, link, rates] = await Promise.all([
    addedOrThrow(id),
    supplierOrThrow(),
    prisma.zone.findUnique({ where: { code: ZONE }, select: { id: true, currencyCode: true } }),
    prisma.productRegion.findFirst({
      where: { productId: id },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, packages: { select: { sortOrder: true } } },
    }),
    getRates().catch(() => null),
  ]);
  if (!zone || !link) throw ApiError.badRequest('Add Egypt to the zones and the regions first');
  const sold = soldPackageIds(row);
  if (packageIds.some((p) => sold.has(p))) throw ApiError.conflict('This edition is already on the game');
  const [game] = await live(gamesByIds(base, [row.steamAppId], region));
  if (!game) throw ApiError.notFound('GalaxyLink does not sell this game in our region');
  const priced = priceEditions(game, packageIds, rates, zone.currencyCode);
  const last = Math.max(0, ...link.packages.map((p) => p.sortOrder));
  await prisma.$transaction(async (tx) => {
    const topupIds = await saveEditions(
      tx,
      providerId,
      region,
      game,
      priced.map((p) => p.e),
    );
    await tx.productRegion.update({
      where: { id: link.id },
      data: {
        packages: {
          create: priced.map(({ e, cost }, i) => ({
            ...editionName(game.name, e.name),
            sortOrder: last + i + 1,
            prices: {
              create: {
                zoneId: zone.id,
                price: autoPrice(cost),
                autoPrice: true,
              },
            },
            offers: { create: { topupId: topupIds[i]! } },
          })),
        },
      },
    });
  });
  await applyAutoPrices();
  return toAdded(await addedOrThrow(id), rates);
}

let refreshing: Promise<{ games: number; prices: number }> | null = null;

/** Today's cost and stock of every added game, then the prices that follow them. One at a time */
export function refresh() {
  refreshing ??= readAll().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function readAll() {
  const from = await supplier();
  if (!from) return { games: 0, prices: 0 };
  const rows = await prisma.topup.findMany({
    where: { providerId: from.id, providerSku: { startsWith: STEAM_SKU_PREFIX } },
    select: { id: true, providerSku: true },
  });
  // Each game stays in the region it was added with
  const regions = new Map<string, Map<number, { id: string; packageId: number }[]>>();
  for (const row of rows) {
    const sku = parseSteamSku(row.providerSku!);
    if (!sku) continue;
    const games = regions.get(sku.region) ?? new Map<number, { id: string; packageId: number }[]>();
    games.set(sku.appId, [...(games.get(sku.appId) ?? []), { id: row.id, packageId: sku.packageId }]);
    regions.set(sku.region, games);
  }

  let count = 0;
  for (const [region, games] of regions) {
    const appIds = [...games.keys()];
    for (let i = 0; i < appIds.length; i += STEAM_BATCH) {
      const asked = appIds.slice(i, i + STEAM_BATCH);
      try {
        const found = await gamesByIds(from.base, asked, region);
        await prisma.$transaction(
          asked.flatMap((appId) =>
            games.get(appId)!.map(({ id, packageId }) => {
              const edition = found
                .find((g) => g.appId === appId)
                ?.editions.find((e) => e.packageId === packageId);
              return prisma.topup.update({
                where: { id },
                data: edition?.price ? editionData(edition) : { inStock: false, lastSyncedAt: new Date() },
              });
            }),
          ),
        );
        count += asked.length;
      } catch (err) {
        // The last known prices stay: an order asks for the live one anyway
        logger.warn({ err: (err as Error).message }, 'Steam games refresh: a batch failed');
      }
    }
  }
  return { games: count, prices: await applyAutoPrices() };
}

const REFRESH_EVERY_MS = 30 * 60 * 1000;

/** Keeps the added games fresh. Call it once per server (the cluster primary) */
export function startSteamRefresh() {
  const run = () =>
    void refresh().catch((err: unknown) => logger.error({ err }, 'Steam games refresh failed'));
  setTimeout(run, 90_000).unref();
  setInterval(run, REFRESH_EVERY_MS).unref();
}
