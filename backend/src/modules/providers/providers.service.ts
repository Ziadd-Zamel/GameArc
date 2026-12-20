import { saveBalance } from './providers.balance';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { getAdapter, supportedProviderSlugs } from './adapters';
import { ProviderError, isObject } from './adapters/utils';
import type { UpdateProviderBody } from './providers.schema';
import { adoptBackgroundSync, claimSync, runSync } from './providers.sync';

// settings is left out on purpose: it is the provider's options, not something the dashboard needs
const providerSelect = {
  id: true,
  slug: true,
  name: true,
  apiBaseUrl: true,
  isActive: true,
  syncStatus: true,
  syncStartedAt: true,
  syncManual: true,
  lastSyncedAt: true,
  lastSyncError: true,
  lowBalanceAlert: true,
  // Games (parent rows, no SKU) aren't counted: only what can be sold
  _count: { select: { giftCards: true, topups: { where: { providerSku: { not: null } } } } },
} satisfies Prisma.ProviderSelect;

type ProviderRow = Prisma.ProviderGetPayload<{ select: typeof providerSelect }>;

/**
 * How many of our packages are linked to each provider: packages with at least one offer
 * (a top-up or gift card) from it. A package linked to several of its items counts once.
 */
async function linkedPackageCounts(providerIds: string[]): Promise<Map<string, number>> {
  if (providerIds.length === 0) return new Map();
  const rows = await prisma.$queryRaw<{ providerId: string; count: number }[]>`
    SELECT COALESCE(t."providerId", g."providerId") AS "providerId", COUNT(DISTINCT po."packageId")::int AS "count"
    FROM "package_offers" po
    LEFT JOIN "topups" t ON t."id" = po."topupId"
    LEFT JOIN "gift_cards" g ON g."id" = po."giftCardId"
    WHERE COALESCE(t."providerId", g."providerId") IN (${Prisma.join(providerIds)})
    GROUP BY 1`;
  return new Map(rows.map((r) => [r.providerId, r.count]));
}

/** `isConfigured` says whether the provider's secrets are set in env; the secrets themselves never leave the server. */
function toPublic({ _count, syncManual, ...p }: ProviderRow, packagesCount = 0) {
  const adapter = getAdapter(p.slug);
  // A background sync is invisible here: the dashboard sees the status from before it started
  const hidden = p.syncStatus === 'RUNNING' && !syncManual;
  return {
    ...p,
    syncStatus: hidden ? (p.lastSyncError ? 'FAILED' : 'IDLE') : p.syncStatus,
    isConfigured: adapter?.isConfigured() ?? false,
    /** The provider's API reports our balance */
    supportsBalance: Boolean(adapter?.fetchBalance),
    supportsTags: Boolean(adapter?.hasTags),
    topupsCount: _count.topups,
    giftCardsCount: _count.giftCards,
    /** Our packages linked to at least one of its items */
    packagesCount,
  };
}

export async function list() {
  // Only the small fixed adapter registry supplies providers for this dashboard.
  const providers = await prisma.provider.findMany({
    where: { slug: { in: supportedProviderSlugs } },
    take: 100,
    select: providerSelect,
    orderBy: { name: 'asc' },
  });
  const packages = await linkedPackageCounts(providers.map((p) => p.id));
  return { data: providers.map((p) => toPublic(p, packages.get(p.id) ?? 0)) };
}

export async function getById(id: string) {
  const provider = await prisma.provider.findUnique({ where: { id }, select: providerSelect });
  if (!provider || !getAdapter(provider.slug)) throw ApiError.notFound('Provider not found');
  const packages = await linkedPackageCounts([provider.id]);
  return toPublic(provider, packages.get(provider.id) ?? 0);
}

export async function update(id: string, body: UpdateProviderBody) {
  const exists = await prisma.provider.findUnique({ where: { id }, select: { slug: true } });
  if (!exists || !getAdapter(exists.slug)) throw ApiError.notFound('Provider not found');
  const provider = await prisma.provider.update({
    where: { id },
    data: { lowBalanceAlert: body.lowBalanceAlert, isActive: body.isActive },
    select: providerSelect,
  });
  const packages = await linkedPackageCounts([provider.id]);
  return toPublic(provider, packages.get(provider.id) ?? 0);
}

/** Our live balance at the provider, read straight from its API (and kept as the last known balance). */
export async function getBalance(id: string) {
  const provider = await prisma.provider.findUnique({
    where: { id },
    select: { slug: true, apiBaseUrl: true, settings: true },
  });
  if (!provider || !getAdapter(provider.slug)) throw ApiError.notFound('Provider not found');
  const adapter = getAdapter(provider.slug);
  if (!adapter?.fetchBalance) throw ApiError.badRequest("This provider's API doesn't report a balance");
  if (!adapter.isConfigured()) throw ApiError.badRequest("This provider's API keys aren't set on the server");

  const settings = isObject(provider.settings) ? provider.settings : {};
  try {
    const result = await adapter.fetchBalance({ apiBaseUrl: provider.apiBaseUrl, settings });
    // Kept for the low-balance guard (orders skip a provider that can't pay)
    await saveBalance(id, result);
    return { ...result, checkedAt: new Date().toISOString() };
  } catch (err) {
    // The provider's own message (never contains our key) tells the admin what went wrong
    if (err instanceof ProviderError) throw new ApiError(502, err.message);
    throw err;
  }
}

/** Starts a catalog sync in the background; the dashboard follows syncStatus. */
export async function startSync(id: string) {
  const provider = await prisma.provider.findUnique({
    where: { id },
    select: { slug: true, isActive: true },
  });
  if (!provider || !getAdapter(provider.slug)) throw ApiError.notFound('Provider not found');
  if (!provider.isActive && provider.slug !== 'g2bulk')
    throw ApiError.badRequest('This provider is turned off');
  const adapter = getAdapter(provider.slug);
  if (!adapter || (provider.slug !== 'g2bulk' && !adapter.isConfigured())) {
    throw ApiError.badRequest("This provider's API keys aren't set on the server");
  }
  // A background sync already running is taken over (shown from now on) rather than started twice
  if (await claimSync(id, true)) void runSync(id);
  else if (!(await adoptBackgroundSync(id))) {
    throw ApiError.conflict('A sync is already running for this provider');
  }
  return getById(id);
}
