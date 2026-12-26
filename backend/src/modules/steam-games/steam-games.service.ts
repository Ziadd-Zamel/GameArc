import { Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { toUsd } from '../catalog/catalog.compare';
import { getRates } from '../exchange-rates/exchange-rates.service';
import { applyAutoPrices, priceWithMargin } from '../products/packages.service';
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
import { removeUpload } from '../uploads/uploads.service';
import type { AddGameBody, SearchGamesQuery } from './steam-games.schema';
import { saveGamePictures } from './steam-games.pictures';
import { READY_GAMES } from './ready-games';
import { type GameTexts, editionName, gameTexts } from './steam-games.texts';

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
    editions: editions.map((e) => ({ ...e, costEgp: costOf(e) })),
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

/** The games whose texts are written, to add with one click */
export async function readyGames() {
  const { base, region } = await supplierOrThrow();
  const games = await live(
    gamesOf(
      base,
      region,
      READY_GAMES.map((g) => g.appId),
    ),
  );
  return { data: await gameViews(games) };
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
  lastSyncedAt: new Date(),
});

/** Adds a game as a hidden product: pictures, texts, editions and prices filled in */
export async function add({ appId, packageIds, marginPct }: AddGameBody) {
  const exists = await prisma.product.findUnique({ where: { steamAppId: appId }, select: { id: true } });
  if (exists) throw ApiError.conflict('This game is already in the products');
  const { id: providerId, base, region } = await supplierOrThrow();
  const [[game], zone, regionRow, rates] = await Promise.all([
    live(gamesByIds(base, [appId], region)),
    prisma.zone.findUnique({ where: { code: ZONE }, select: { id: true, currencyCode: true } }),
    prisma.region.findUnique({ where: { code: ZONE }, select: { id: true } }),
    getRates().catch(() => null),
  ]);
  if (!game) throw ApiError.notFound('GalaxyLink does not sell this game in our region');
  if (!zone || !regionRow) throw ApiError.badRequest('Add Egypt to the zones and the regions first');
  const editions = game.editions.filter(
    (e) => e.price !== null && (!packageIds || packageIds.includes(e.packageId)),
  );
  if (!editions.length || (packageIds && editions.length !== packageIds.length))
    throw ApiError.badRequest('Some of these editions are not sold in our region');
  const rate = rates?.rates[zone.currencyCode];
  const priced = editions
    .map((e) => ({ e, usd: toUsd(new Prisma.Decimal(e.price!), e.currency, rates) }))
    .sort((a, b) => (a.usd ?? 0) - (b.usd ?? 0));
  if (!rate || priced.some((p) => p.usd === null))
    throw ApiError.conflict('No exchange rate right now, try again in a minute');

  const { cover, banner } = await saveGamePictures(appId);
  if (!cover) {
    await removeUpload(banner, 'products');
    throw new ApiError(502, "Steam's picture of this game could not be saved. Try again");
  }

  const texts: GameTexts = gameTexts(
    game,
    READY_GAMES.find((g) => g.appId === appId),
  );
  const slug = await freeSlug(texts.product.nameEn, appId);
  try {
    return await prisma.$transaction(async (tx) => {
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
          create: { slug: CATEGORY, ...texts.category },
          update: {},
          select: { id: true },
        }),
        tx.product.aggregate({ _max: { sortOrder: true } }),
      ]);
      return tx.product.create({
        data: {
          ...texts.product,
          kind: 'STEAM_GAME',
          steamAppId: appId,
          slug,
          categoryId: category.id,
          imagePath: cover,
          bannerPath: banner,
          isActive: false,
          sortOrder: (last._max.sortOrder ?? 0) + 1,
          tags: { create: texts.tags.map((t, sortOrder) => ({ ...t, sortOrder })) },
          faqs: { create: texts.faqs.map((t, sortOrder) => ({ ...t, sortOrder })) },
          steps: { create: texts.steps.map((t, sortOrder) => ({ ...t, sortOrder })) },
          checkoutFields: { create: { kind: 'STEAM_INVITE', required: true } },
          regions: {
            create: {
              regionId: regionRow.id,
              packages: {
                create: priced.map(({ e, usd }, i) => ({
                  ...editionName(game.name, e.name),
                  sortOrder: i + 1,
                  prices: {
                    create: {
                      zoneId: zone.id,
                      price: priceWithMargin(usd! * rate, marginPct),
                      autoMarginPct: marginPct,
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
    await Promise.all([removeUpload(cover, 'products'), removeUpload(banner, 'products')]);
    // Two people added it at once
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
      throw ApiError.conflict('This game is already in the products');
    throw err;
  }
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
