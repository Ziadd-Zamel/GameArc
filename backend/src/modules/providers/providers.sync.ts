import { recordActivity } from '../../lib/activity';
import { linkG2BulkOffers } from './providers.links';
import { createHash } from 'node:crypto';
import { Prisma, SyncStatus } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { getAdapter } from './adapters';
import type { GiftCardItem, TopupItem } from './adapters/types';
import { ProviderError } from './adapters/utils';

/** A RUNNING sync older than this is treated as crashed, so the next one may start. */
const STALE_AFTER_MS = 30 * 60 * 1000;
const CHUNK = 500;
// Prisma stores DateTime as UTC in timestamp columns; the DB session may run in another zone, so raw SQL pins UTC

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';

/** Unique and stable per (provider, key): the readable part can collide, the hash can't. */
const uniqueSlug = (providerSlug: string, readable: string, key: string) =>
  `${providerSlug}-${slugify(readable)}-${createHash('sha1').update(key).digest('hex').slice(0, 8)}`;

/**
 * Marks the provider RUNNING if no other sync holds it. Returns false when one is already running.
 * The claim is a single conditional UPDATE, so two clicks (or two server workers) can't both win.
 *
 * `manual`: started from the dashboard. A background (scheduled) sync is silent: the dashboard keeps
 * showing the previous status while it runs, and its failure is only logged (see toPublic and runSync).
 */
export async function claimSync(providerId: string, manual: boolean): Promise<boolean> {
  const now = new Date();
  const { count } = await prisma.provider.updateMany({
    where: {
      id: providerId,
      OR: [
        { syncStatus: { not: SyncStatus.RUNNING } },
        { syncStartedAt: null },
        { syncStartedAt: { lt: new Date(now.getTime() - STALE_AFTER_MS) } },
      ],
    },
    data: {
      syncStatus: SyncStatus.RUNNING,
      syncStartedAt: now,
      syncManual: manual,
      // A background run keeps the last error on show until it succeeds
      ...(manual ? { lastSyncError: null } : {}),
    },
  });
  return count === 1;
}

/**
 * "Sync now" clicked while a background sync runs: that sync becomes the admin's (shown and reported)
 * instead of failing with "already running". False when no background sync is running.
 */
export async function adoptBackgroundSync(providerId: string): Promise<boolean> {
  const { count } = await prisma.provider.updateMany({
    where: { id: providerId, syncStatus: SyncStatus.RUNNING, syncManual: false },
    data: { syncManual: true, lastSyncError: null },
  });
  return count === 1;
}

/** Runs a claimed sync to the end and records the result. Never throws (it runs detached from the request). */
export async function runSync(providerId: string): Promise<void> {
  const startedAt = new Date();
  try {
    const provider = await prisma.provider.findUniqueOrThrow({ where: { id: providerId } });
    const adapter = getAdapter(provider.slug);
    if (!adapter) throw new ProviderError(provider.name, 'no integration for this provider');

    const settings =
      typeof provider.settings === 'object' && provider.settings !== null && !Array.isArray(provider.settings)
        ? (provider.settings as Record<string, unknown>)
        : {};

    const seenTopups = new Set<string>();
    const seenGiftCards = new Set<string>();
    const gameIds = new Map<string, string>();
    let topups = 0;
    let giftCards = 0;

    for await (const batch of adapter.fetchCatalog({ apiBaseUrl: provider.apiBaseUrl, settings })) {
      const newTopups = batch.topups.filter((t) => !seenTopups.has(t.sku) && seenTopups.add(t.sku));
      const newGiftCards = batch.giftCards.filter(
        (g) => !seenGiftCards.has(g.sku) && seenGiftCards.add(g.sku),
      );

      for (let i = 0; i < newTopups.length; i += CHUNK) {
        const chunk = newTopups.slice(i, i + CHUNK);
        await ensureGames(provider.id, provider.slug, chunk, gameIds);
        await upsertTopups(provider.id, provider.slug, chunk, gameIds, startedAt);
      }
      for (let i = 0; i < newGiftCards.length; i += CHUNK) {
        await upsertGiftCards(provider.id, provider.slug, newGiftCards.slice(i, i + CHUNK), startedAt);
      }
      topups += newTopups.length;
      giftCards += newGiftCards.length;
    }

    // Whatever the provider no longer lists can't be bought from it. Rows are only written when they
    // change, so "not seen in this sync" comes from the SKUs seen, not from lastSyncedAt
    await prisma.$transaction([
      prisma.$executeRaw`
        UPDATE "topups" SET "inStock" = false, "updatedAt" = (now() AT TIME ZONE 'UTC')
        WHERE "providerId" = ${providerId} AND "providerSku" IS NOT NULL AND "inStock" IS DISTINCT FROM false
          AND "providerSku" NOT LIKE 'steam:%' -- not in this catalogue: steam-games.service keeps them fresh
          AND NOT ("providerSku" = ANY(${[...seenTopups]}::text[]))`,
      prisma.$executeRaw`
        UPDATE "gift_cards" SET "inStock" = false, "updatedAt" = (now() AT TIME ZONE 'UTC')
        WHERE "providerId" = ${providerId} AND "inStock"
          AND NOT ("providerSku" = ANY(${[...seenGiftCards]}::text[]))`,
      // Games left without packages (e.g. renamed by the provider) are dropped
      prisma.topup.deleteMany({ where: { providerId, providerSku: null, packages: { none: {} } } }),
    ]);
    if (provider.slug === 'g2bulk') {
      // Linking is a follow-up: a failure there must not undo a good catalogue sync
      await linkG2BulkOffers(providerId).catch((err: unknown) =>
        logger.error({ err, providerId }, 'G2Bulk package linking failed'),
      );
    } else {
      await fillMissingImages();
    }

    await prisma.provider.update({
      where: { id: providerId },
      data: { syncStatus: SyncStatus.IDLE, lastSyncedAt: new Date(), lastSyncError: null },
    });
    logger.info({ provider: provider.slug, topups, giftCards }, 'Provider sync finished');
    recordActivity({
      area: 'PROVIDER',
      action: 'provider.synced',
      message: `${provider.name} synced: ${topups} top-ups, ${giftCards} gift cards`,
      target: { type: 'provider', id: providerId, label: provider.name },
      actorId: null,
    });
  } catch (err) {
    // ProviderError messages are ours and secret-free; anything else gets a generic message
    const message = err instanceof ProviderError ? err.message : 'Sync failed, see the server logs';
    logger.error({ err, providerId }, 'Provider sync failed');
    const failed = await prisma.provider
      .findUnique({ where: { id: providerId }, select: { name: true } })
      .catch(() => null);
    recordActivity({
      area: 'PROVIDER',
      action: 'provider.sync_failed',
      level: 'ERROR',
      message: `${failed?.name ?? 'A provider'} sync failed: ${message}`,
      target: { type: 'provider', id: providerId, label: failed?.name },
      actorId: null,
    });
    await recordFailure(providerId, message).catch((e: unknown) =>
      logger.error({ err: e, providerId }, 'Could not record the sync failure'),
    );
  }
}

/** A dashboard sync shows its failure; a background one is only logged and leaves the status as it was. */
async function recordFailure(providerId: string, message: string) {
  const { syncManual, lastSyncError } = await prisma.provider.findUniqueOrThrow({
    where: { id: providerId },
    select: { syncManual: true, lastSyncError: true },
  });
  await prisma.provider.update({
    where: { id: providerId },
    data: syncManual
      ? { syncStatus: SyncStatus.FAILED, lastSyncError: message.slice(0, 500) }
      : { syncStatus: lastSyncError ? SyncStatus.FAILED : SyncStatus.IDLE },
  });
}

/** Letters and digits only, lowercased: "PUBG Mobile" and "Pubg-Mobile" are the same name */
const NORMALIZE = (column: Prisma.Sql) => Prisma.sql`regexp_replace(lower(${column}), '[^a-z0-9]', '', 'g')`;

/**
 * Some providers send no pictures (GamesDrop). Games and gift cards without one borrow it from another
 * provider's game / brand of the same name: exactly the same, else the longest brand name ours starts with
 * ("PlayStation Network Card" → "Playstation"). Only rows still without a picture are touched.
 */
export async function fillMissingImages() {
  const gameName = NORMALIZE(Prisma.sql`g."name"`);
  const otherGameName = NORMALIZE(Prisma.sql`o."name"`);
  await prisma.$executeRaw`
    UPDATE "topups" g SET "imageUrl" = m."imageUrl", "updatedAt" = (now() AT TIME ZONE 'UTC')
    FROM (
      SELECT DISTINCT ON (${otherGameName}) ${otherGameName} AS "key", o."providerId", o."imageUrl"
      FROM "topups" o
      WHERE o."providerSku" IS NULL AND o."imageUrl" IS NOT NULL
    ) m
    WHERE g."providerSku" IS NULL AND g."imageUrl" IS NULL
      AND m."providerId" <> g."providerId" AND m."key" = ${gameName}`;

  // Brands: one picture per (provider, brand), then matched brand to brand and written to every card of it
  await prisma.$executeRaw`
    WITH brands AS (
      SELECT DISTINCT ON ("providerId", "platform") "providerId", "platform",
        regexp_replace(lower("platform"), '[^a-z0-9]', '', 'g') AS "key", "imageUrl"
      FROM "gift_cards"
      WHERE "platform" IS NOT NULL AND "imageUrl" IS NOT NULL
      ORDER BY "providerId", "platform", "inStock" DESC
    ),
    missing AS (
      SELECT DISTINCT "providerId", "platform", regexp_replace(lower("platform"), '[^a-z0-9]', '', 'g') AS "key"
      FROM "gift_cards"
      WHERE "platform" IS NOT NULL AND "imageUrl" IS NULL
    ),
    matched AS (
      SELECT DISTINCT ON (m."providerId", m."platform") m."providerId", m."platform", b."imageUrl"
      FROM missing m
      JOIN brands b ON b."providerId" <> m."providerId" AND length(b."key") >= 4
        AND (m."key" = b."key" OR m."key" LIKE b."key" || '%')
      ORDER BY m."providerId", m."platform", (m."key" = b."key") DESC, length(b."key") DESC
    )
    UPDATE "gift_cards" c SET "imageUrl" = matched."imageUrl", "updatedAt" = (now() AT TIME ZONE 'UTC')
    FROM matched
    WHERE c."providerId" = matched."providerId" AND c."platform" = matched."platform" AND c."imageUrl" IS NULL`;
}

/** Game (parent) rows hold no SKU; packages point at them. Created hidden, like every synced row. */
async function ensureGames(
  providerId: string,
  providerSlug: string,
  items: TopupItem[],
  gameIds: Map<string, string>,
) {
  for (const item of items) {
    const gameKey = item.gameKey ?? item.gameName;
    if (gameIds.has(gameKey)) continue;
    const slug = uniqueSlug(providerSlug, item.gameKey ?? item.gameName, `game:${gameKey}`);
    const existing = await prisma.topup.findUnique({
      where: { slug },
      select: { id: true, name: true, imageUrl: true, tags: true },
    });
    if (!existing) {
      const game = await prisma.topup.create({
        data: {
          slug,
          name: item.gameName.slice(0, 255),
          imageUrl: item.gameImageUrl,
          tags: item.gameTags,
          providerId,
          lastSyncedAt: new Date(),
        },
        select: { id: true },
      });
      gameIds.set(gameKey, game.id);
      continue;
    }
    // Written only when the provider changed something (a picture it sends wins over a borrowed one)
    const imageChanged = item.gameImageUrl !== null && item.gameImageUrl !== existing.imageUrl;
    const tagsChanged = item.gameTags.join('\u0000') !== existing.tags.join('\u0000');
    const nameChanged = item.gameKey !== undefined && item.gameName.slice(0, 255) !== existing.name;
    if (imageChanged || tagsChanged || nameChanged) {
      await prisma.topup.update({
        where: { id: existing.id },
        data: {
          name: nameChanged ? item.gameName.slice(0, 255) : undefined,
          imageUrl: item.gameImageUrl ?? undefined,
          tags: item.gameTags,
          lastSyncedAt: new Date(),
        },
      });
    }
    gameIds.set(gameKey, existing.id);
  }
}

/** Bulk upsert on (providerId, providerSku): the provider's own view of each package. */
async function upsertTopups(
  providerId: string,
  providerSlug: string,
  items: TopupItem[],
  gameIds: Map<string, string>,
  syncedAt: Date,
) {
  if (items.length === 0) return;
  const rows = items.map(
    (t) => Prisma.sql`(
      gen_random_uuid()::text, ${gameIds.get(t.gameKey ?? t.gameName) ?? null}, ${uniqueSlug(providerSlug, t.name, t.sku)},
      ${t.name.slice(0, 255)}, ${providerId}, ${t.sku.slice(0, 120)}, ${t.price}::decimal, ${t.currency},
      ${t.inStock}, ${t.stockQuantity}, ${t.needsPlayerId}, ${t.needsServerId},
      ${t.regionName}, ${t.regionCode},
      ${syncedAt.toISOString()}::timestamptz AT TIME ZONE 'UTC', (now() AT TIME ZONE 'UTC'), (now() AT TIME ZONE 'UTC')
    )`,
  );
  await prisma.$executeRaw`
    INSERT INTO "topups" (
      "id", "parentId", "slug", "name", "providerId", "providerSku", "providerPrice", "providerCurrency",
      "inStock", "stockQuantity", "needsPlayerId", "needsServerId",
      "regionName", "regionCode",
      "lastSyncedAt", "createdAt", "updatedAt"
    ) VALUES ${Prisma.join(rows)}
    ON CONFLICT ("providerId", "providerSku") DO UPDATE SET
      "parentId" = EXCLUDED."parentId",
      "regionName" = EXCLUDED."regionName",
      "regionCode" = EXCLUDED."regionCode",
      "name" = EXCLUDED."name",
      "providerPrice" = EXCLUDED."providerPrice",
      "providerCurrency" = EXCLUDED."providerCurrency",
      "inStock" = EXCLUDED."inStock",
      "stockQuantity" = EXCLUDED."stockQuantity",
      "needsPlayerId" = EXCLUDED."needsPlayerId",
      "needsServerId" = EXCLUDED."needsServerId",
      "lastSyncedAt" = EXCLUDED."lastSyncedAt",
      "updatedAt" = (now() AT TIME ZONE 'UTC')
    WHERE (
      "topups"."parentId", "topups"."regionName", "topups"."regionCode", "topups"."name",
      "topups"."providerPrice", "topups"."providerCurrency", "topups"."inStock", "topups"."stockQuantity",
      "topups"."needsPlayerId", "topups"."needsServerId"
    ) IS DISTINCT FROM (
      EXCLUDED."parentId", EXCLUDED."regionName", EXCLUDED."regionCode", EXCLUDED."name",
      EXCLUDED."providerPrice", EXCLUDED."providerCurrency", EXCLUDED."inStock", EXCLUDED."stockQuantity",
      EXCLUDED."needsPlayerId", EXCLUDED."needsServerId"
    )`;
}

async function upsertGiftCards(
  providerId: string,
  providerSlug: string,
  items: GiftCardItem[],
  syncedAt: Date,
) {
  if (items.length === 0) return;
  const rows = items.map(
    (g) => Prisma.sql`(
      gen_random_uuid()::text, ${providerId}, ${g.sku.slice(0, 120)}, ${uniqueSlug(providerSlug, g.name, g.sku)},
      ${g.name.slice(0, 255)}, ${g.imageUrl}, ${g.platform}, ${g.tags}::text[], ${g.regionCode}, ${g.regionName},
      ${g.denomination}::decimal, ${g.denominationCurrency}, ${g.price}::decimal, ${g.currency},
      ${g.inStock}, ${g.stockQuantity}, ${syncedAt.toISOString()}::timestamptz AT TIME ZONE 'UTC', (now() AT TIME ZONE 'UTC'), (now() AT TIME ZONE 'UTC')
    )`,
  );
  await prisma.$executeRaw`
    INSERT INTO "gift_cards" (
      "id", "providerId", "providerSku", "slug", "name", "imageUrl", "platform", "tags", "regionCode", "regionName",
      "denomination", "denominationCurrency", "providerPrice", "providerCurrency",
      "inStock", "stockQuantity", "lastSyncedAt", "createdAt", "updatedAt"
    ) VALUES ${Prisma.join(rows)}
    ON CONFLICT ("providerId", "providerSku") DO UPDATE SET
      "name" = EXCLUDED."name",
      "imageUrl" = COALESCE(EXCLUDED."imageUrl", "gift_cards"."imageUrl"),
      "platform" = EXCLUDED."platform",
      "tags" = EXCLUDED."tags",
      "regionCode" = EXCLUDED."regionCode",
      "regionName" = EXCLUDED."regionName",
      "denomination" = EXCLUDED."denomination",
      "denominationCurrency" = EXCLUDED."denominationCurrency",
      "providerPrice" = EXCLUDED."providerPrice",
      "providerCurrency" = EXCLUDED."providerCurrency",
      "inStock" = EXCLUDED."inStock",
      "stockQuantity" = EXCLUDED."stockQuantity",
      "lastSyncedAt" = EXCLUDED."lastSyncedAt",
      "updatedAt" = (now() AT TIME ZONE 'UTC')
    WHERE (
      "gift_cards"."name", "gift_cards"."platform", "gift_cards"."tags", "gift_cards"."regionCode",
      "gift_cards"."regionName", "gift_cards"."denomination", "gift_cards"."denominationCurrency",
      "gift_cards"."providerPrice", "gift_cards"."providerCurrency", "gift_cards"."inStock",
      "gift_cards"."stockQuantity"
    ) IS DISTINCT FROM (
      EXCLUDED."name", EXCLUDED."platform", EXCLUDED."tags", EXCLUDED."regionCode",
      EXCLUDED."regionName", EXCLUDED."denomination", EXCLUDED."denominationCurrency",
      EXCLUDED."providerPrice", EXCLUDED."providerCurrency", EXCLUDED."inStock",
      EXCLUDED."stockQuantity"
    ) OR (EXCLUDED."imageUrl" IS NOT NULL AND EXCLUDED."imageUrl" IS DISTINCT FROM "gift_cards"."imageUrl")`;
}

/**
 * A sync runs inside the server process, so a restart kills it mid-way and leaves it RUNNING.
 * Called once at startup (by the primary process only): those syncs are marked failed so they can run again.
 */
export async function recoverInterruptedSyncs() {
  try {
    const [manual, background, backgroundFailedBefore] = await prisma.$transaction([
      prisma.provider.updateMany({
        where: { syncStatus: SyncStatus.RUNNING, syncManual: true },
        data: {
          syncStatus: SyncStatus.FAILED,
          lastSyncError: 'Interrupted by a server restart. Sync again.',
        },
      }),
      // Background syncs were never shown: back to the status from before (the schedule runs them again)
      prisma.provider.updateMany({
        where: { syncStatus: SyncStatus.RUNNING, syncManual: false, lastSyncError: null },
        data: { syncStatus: SyncStatus.IDLE },
      }),
      prisma.provider.updateMany({
        where: { syncStatus: SyncStatus.RUNNING, syncManual: false },
        data: { syncStatus: SyncStatus.FAILED },
      }),
    ]);
    const count = manual.count + background.count + backgroundFailedBefore.count;
    if (count > 0) logger.warn({ count }, 'Cleared provider syncs interrupted by a restart');
  } catch (err) {
    logger.error({ err }, 'Could not check for interrupted provider syncs');
  }
}
