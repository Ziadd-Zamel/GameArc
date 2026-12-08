import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { getAdapter } from './adapters';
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

/** `isConfigured` says whether the provider's secrets are set in env; the secrets themselves never leave the server. */
function toPublic({ _count, syncManual, ...p }: ProviderRow) {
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
  };
}

export async function list() {
  const providers = await prisma.provider.findMany({ select: providerSelect, orderBy: { name: 'asc' } });
  return { data: providers.map(toPublic) };
}

export async function getById(id: string) {
  const provider = await prisma.provider.findUnique({ where: { id }, select: providerSelect });
  if (!provider) throw ApiError.notFound('Provider not found');
  return toPublic(provider);
}

export async function update(id: string, body: UpdateProviderBody) {
  const exists = await prisma.provider.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw ApiError.notFound('Provider not found');
  const provider = await prisma.provider.update({
    where: { id },
    data: { lowBalanceAlert: body.lowBalanceAlert },
    select: providerSelect,
  });
  return toPublic(provider);
}

/** Our live balance at the provider, read straight from its API (not stored). */
export async function getBalance(id: string) {
  const provider = await prisma.provider.findUnique({
    where: { id },
    select: { slug: true, apiBaseUrl: true, settings: true },
  });
  if (!provider) throw ApiError.notFound('Provider not found');
  const adapter = getAdapter(provider.slug);
  if (!adapter?.fetchBalance) throw ApiError.badRequest("This provider's API doesn't report a balance");
  if (!adapter.isConfigured()) throw ApiError.badRequest("This provider's API keys aren't set on the server");

  const settings = isObject(provider.settings) ? provider.settings : {};
  try {
    const result = await adapter.fetchBalance({ apiBaseUrl: provider.apiBaseUrl, settings });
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
  if (!provider) throw ApiError.notFound('Provider not found');
  if (!provider.isActive) throw ApiError.badRequest('This provider is turned off');
  if (!getAdapter(provider.slug)?.isConfigured()) {
    throw ApiError.badRequest("This provider's API keys aren't set on the server");
  }
  // A background sync already running is taken over (shown from now on) rather than started twice
  if (await claimSync(id, true)) void runSync(id);
  else if (!(await adoptBackgroundSync(id))) {
    throw ApiError.conflict('A sync is already running for this provider');
  }
  return getById(id);
}
