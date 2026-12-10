import { Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { getAdapter } from './adapters';
import { isObject } from './adapters/utils';
import type { ProviderBalances } from './adapters/types';

/**
 * The low-balance guard. Each provider keeps its last known balance (saved on every balance check, lowered by
 * every purchase), so an order can skip a provider that can't pay without asking it each time.
 * Only when the known balance says "too low" is the provider asked again, at most every 2 minutes.
 */

/** A live check that just said "too low" is trusted this long before asking again */
const RECHECK_AFTER_MS = 2 * 60 * 1000;

const same = (a: string | null | undefined, b: string | null | undefined) =>
  !!a && !!b && a.trim().toUpperCase() === b.trim().toUpperCase();

/** Keeps the balance a check returned: the one in the provider's order currency */
export async function saveBalance(providerId: string, result: ProviderBalances) {
  const main = result.balances.find((b) => same(b.currency, result.currency)) ?? result.balances[0] ?? null;
  if (!main) return;
  const available = Number(main.available);
  if (!Number.isFinite(available)) return;
  await prisma.provider.update({
    where: { id: providerId },
    data: { balance: available, balanceCurrency: main.currency.toUpperCase(), balanceCheckedAt: new Date() },
  });
}

/** Asks the provider for its balance now and keeps it. Null when it can't say. */
async function checkNow(providerId: string) {
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: { slug: true, apiBaseUrl: true, settings: true },
  });
  const adapter = provider && getAdapter(provider.slug);
  if (!provider || !adapter?.fetchBalance || !adapter.isConfigured()) return null;
  try {
    const result = await adapter.fetchBalance({
      apiBaseUrl: provider.apiBaseUrl,
      settings: isObject(provider.settings) ? provider.settings : {},
    });
    await saveBalance(providerId, result);
    return prisma.provider.findUnique({ where: { id: providerId } });
  } catch (err) {
    logger.warn({ providerId, err: (err as Error).message }, 'Balance check failed');
    return null;
  }
}

/**
 * Can this provider pay for an item at `price` (in `currency`)? Unknown (never checked, another currency)
 * counts as yes: the provider itself refuses if it can't, and the order moves on.
 */
export async function canAfford(providerId: string, price: string | null, currency: string | null) {
  const cost = Number(price);
  if (!price || !Number.isFinite(cost) || cost <= 0) return true;
  let provider = await prisma.provider.findUnique({ where: { id: providerId } });
  if (!provider || provider.balance === null || !same(provider.balanceCurrency, currency)) return true;
  if (Number(provider.balance) >= cost) return true;

  // Known to be too low: maybe it was topped up since, so ask once (not on every order)
  const checkedAgo = Date.now() - (provider.balanceCheckedAt?.getTime() ?? 0);
  if (checkedAgo > RECHECK_AFTER_MS) provider = (await checkNow(providerId)) ?? provider;
  return provider.balance === null || Number(provider.balance) >= cost;
}

/** A purchase went through: what it cost comes off the known balance */
export async function spend(
  providerId: string,
  price: Prisma.Decimal | string | null,
  currency: string | null,
) {
  const cost = Number(price);
  if (!price || !Number.isFinite(cost) || cost <= 0) return;
  await prisma.provider.updateMany({
    where: { id: providerId, balance: { not: null }, balanceCurrency: (currency ?? '').toUpperCase() },
    data: { balance: { decrement: cost } },
  });
}

/** The provider refused for lack of funds: skip it until a check says otherwise */
export async function markEmpty(providerId: string) {
  await prisma.provider.update({
    where: { id: providerId },
    data: { balance: 0, balanceCheckedAt: new Date() },
  });
}

/** A refusal that means "your balance is too low", in the words providers use */
export const isNoFunds = (error: string | null | undefined) =>
  !!error &&
  /insufficient|not enough|low balance|balance (is )?(too )?low|no (enough )?(funds|balance)|رصيد/i.test(
    error,
  );
