import type { OrderAttempt, OrderAttemptStatus } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { toUsd } from '../catalog/catalog.compare';
import { getRates } from '../exchange-rates/exchange-rates.service';
import { getAdapter } from '../providers/adapters';
import type { OrderResult } from '../providers/adapters/types';
import { getSettings } from '../settings/settings.service';
import { adapterFields, providerConfigs, sellOffers } from './orders.offers';

/**
 * Buys paid orders from the providers. Runs in one process only (the cluster primary, see server.ts),
 * and one order is never worked on twice at once, so nothing is bought twice.
 *
 * Each unit of an order is bought on its own, cheapest provider first. A provider that refuses
 * (out of stock, price up, bad player ID) or fails is skipped for the next one. A provider order with no clear
 * answer (UNKNOWN) may have gone through, so nothing more is bought for the order until it is checked.
 * Provider orders still running are checked every 30 s at first, then less often.
 */
const TICK_MS = 3_000;
const PAY_WINDOW_MS = 24 * 60 * 60 * 1000;
const FIRST_CHECK_AFTER_MS = 10_000;
const BATCH = 25;

const IN_FLIGHT: OrderAttemptStatus[] = ['PROCESSING', 'UNKNOWN'];
const working = new Set<string>();
let wake: (() => void) | null = null;

/** Starts the next round now instead of in a few seconds. Does nothing outside the process running fulfilment. */
export function wakeFulfillment() {
  wake?.();
}

export function startFulfillment() {
  let running = false;
  let again = false;
  const run = async () => {
    if (running) {
      again = true;
      return;
    }
    running = true;
    try {
      do {
        again = false;
        await tick();
      } while (again);
    } catch (err) {
      logger.error({ err }, 'Order fulfilment round failed');
    } finally {
      running = false;
    }
  };
  wake = () => void run();
  setInterval(() => void run(), TICK_MS);
  logger.info('Order fulfilment started');
}

async function tick() {
  // Unpaid for a day: the payment link has expired
  await prisma.order.updateMany({
    where: { status: 'PENDING_PAYMENT', createdAt: { lt: new Date(Date.now() - PAY_WINDOW_MS) } },
    data: { status: 'CANCELED', failureReason: 'Not paid in time' },
  });

  const settings = await getSettings();
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        // Auto fulfil off: paid orders wait for "Fulfil now" in the dashboard (test orders always go)
        { status: 'PAID', ...(!settings.autoFulfill && { isTest: true }) },
        { status: 'PROCESSING' },
      ],
    },
    orderBy: { paidAt: 'asc' },
    select: { id: true },
    take: BATCH,
  });
  for (const { id } of orders) await advance(id);
}

/** How long to wait before asking the provider again about one of its orders; null = stop asking (support checks it) */
function checkEvery(a: OrderAttempt): number | null {
  const age = Date.now() - a.createdAt.getTime();
  if (age < 10 * 60 * 1000) return 30_000;
  if (age < 24 * 60 * 60 * 1000) return 5 * 60 * 1000;
  return null;
}

function isDue(a: OrderAttempt) {
  if (!a.checkedAt) return Date.now() - a.createdAt.getTime() >= FIRST_CHECK_AFTER_MS;
  const every = checkEvery(a);
  return every !== null && Date.now() - a.checkedAt.getTime() >= every;
}

async function saveResult(attempt: OrderAttempt, res: OrderResult): Promise<OrderAttempt> {
  const updated = await prisma.orderAttempt.update({
    where: { id: attempt.id },
    data: {
      status: res.state,
      providerOrderId: res.providerOrderId ?? attempt.providerOrderId,
      price: res.price ?? attempt.price,
      currency: res.currency ?? attempt.currency,
      error: res.error,
      checkedAt: new Date(),
    },
  });
  // Only gift cards deliver codes. A top-up is credited to the player; in test mode GamesDrop answers every
  // order with the key of its test gift card, which means nothing for a top-up
  if (
    res.state === 'COMPLETED' &&
    attempt.status !== 'COMPLETED' &&
    attempt.giftCardId !== null &&
    res.codes.length > 0
  ) {
    await prisma.order.update({
      where: { id: attempt.orderId },
      data: { deliveredCodes: { push: res.codes } },
    });
  }
  return updated;
}

async function checkAttempt(attempt: OrderAttempt, isTest: boolean): Promise<OrderAttempt> {
  const provider = (await providerConfigs([attempt.providerId])).get(attempt.providerId);
  const adapter = provider && getAdapter(provider.slug);
  if (!provider || !adapter?.checkOrder) {
    return prisma.orderAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
  }
  try {
    const res = await adapter.checkOrder(provider.config, {
      kind: attempt.topupId ? 'topup' : 'giftCard',
      transactionId: attempt.transactionId,
      providerOrderId: attempt.providerOrderId,
      testMode: isTest,
    });
    // Still unknown after a check: keep it unknown, not "processing"
    if (attempt.status === 'UNKNOWN' && res.state === 'UNKNOWN') {
      return prisma.orderAttempt.update({
        where: { id: attempt.id },
        data: { checkedAt: new Date(), error: res.error },
      });
    }
    return await saveResult(attempt, res);
  } catch (err) {
    logger.warn({ attemptId: attempt.id, err: (err as Error).message }, 'Provider order check failed');
    return prisma.orderAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
  }
}

async function advance(orderId: string) {
  if (working.has(orderId)) return;
  working.add(orderId);
  try {
    await work(orderId);
  } catch (err) {
    logger.error({ err, orderId }, 'Order fulfilment failed');
  } finally {
    working.delete(orderId);
  }
}

async function work(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { attempts: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order || (order.status !== 'PAID' && order.status !== 'PROCESSING')) return;
  if (order.status === 'PAID') {
    const { count } = await prisma.order.updateMany({
      where: { id: order.id, status: 'PAID' },
      data: { status: 'PROCESSING' },
    });
    if (count === 0) return;
  }

  // 1. What happened to the provider orders still running
  const attempts: OrderAttempt[] = [];
  for (const a of order.attempts) {
    attempts.push(IN_FLIGHT.includes(a.status) && isDue(a) ? await checkAttempt(a, order.isTest) : a);
  }

  const count = (s: OrderAttemptStatus[]) => attempts.filter((a) => s.includes(a.status)).length;
  let completed = count(['COMPLETED']);
  let inFlight = count(IN_FLIGHT);
  let lastError: string | null = null;

  // 2. Buy what is still missing (never while a provider order has no clear answer)
  let need = order.quantity - completed - inFlight;
  if (need > 0 && count(['UNKNOWN']) === 0) {
    const settings = await getSettings();
    const data = (order.checkoutData ?? {}) as Record<string, unknown>;
    const serverProviderId = typeof data.serverProviderId === 'string' ? data.serverProviderId : null;
    const since = order.retriedAt?.getTime() ?? 0;
    const key = (providerId: string, sku: string) => `${providerId}:${sku}`;
    const failed = new Set(
      attempts
        .filter((a) => (a.status === 'REJECTED' || a.status === 'FAILED') && a.createdAt.getTime() >= since)
        .map((a) => key(a.providerId, a.providerSku)),
    );
    lastError = [...attempts].reverse().find((a) => a.error)?.error ?? null;

    const offers = order.packageId
      ? (await sellOffers(order.packageId)).filter(
          (o) =>
            (!serverProviderId || o.provider.id === serverProviderId) &&
            // GalaxyLink has no test mode
            !(order.isTest && o.provider.slug === 'galaxylink'),
        )
      : [];

    let stop = false;
    for (; need > 0 && !stop; need--) {
      let placed = false;
      let tried = 0;
      for (const offer of offers) {
        if (failed.has(key(offer.provider.id, offer.sku))) continue;
        if (tried > 0 && !settings.tryNextProvider) break;
        tried++;

        // Recorded before the call: if we crash mid-call, the poller finds it and asks the provider
        const attempt = await prisma.orderAttempt.create({
          data: {
            orderId: order.id,
            providerId: offer.provider.id,
            topupId: offer.kind === 'TOPUP' ? offer.id : null,
            giftCardId: offer.kind === 'GIFT_CARD' ? offer.id : null,
            providerSku: offer.sku.slice(0, 120),
            itemName: offer.name.slice(0, 255),
            transactionId: `GA${order.number}-${attempts.length + 1}`,
            status: 'UNKNOWN',
          },
        });
        let res: OrderResult;
        try {
          res = await offer.adapter.placeOrder!(offer.config, {
            kind: offer.kind === 'TOPUP' ? 'topup' : 'giftCard',
            sku: offer.sku,
            transactionId: attempt.transactionId,
            fields: adapterFields(data),
            expectedPrice: offer.price,
            maxIncreasePct: Number(settings.maxCostIncreasePct),
            testMode: order.isTest,
          });
        } catch (err) {
          res = {
            state: 'UNKNOWN',
            providerOrderId: null,
            codes: [],
            price: null,
            currency: null,
            error: (err as Error).message.slice(0, 500),
          };
        }
        const saved = await saveResult(attempt, res);
        attempts.push(saved);
        logger.info(
          { orderId: order.id, attemptId: saved.id, provider: offer.provider.slug, state: res.state },
          'Provider order placed',
        );

        if (res.state === 'COMPLETED') completed++;
        if (res.state === 'PROCESSING') inFlight++;
        if (res.state === 'COMPLETED' || res.state === 'PROCESSING') {
          placed = true;
          break;
        }
        if (res.state === 'UNKNOWN') {
          inFlight++;
          stop = true;
          placed = true;
          break;
        }
        failed.add(key(offer.provider.id, offer.sku));
        lastError = res.error;
      }
      if (!placed) break;
    }
  }

  // 3. Done, failed, or still waiting on providers
  completed = count(['COMPLETED']);
  inFlight = count(IN_FLIGHT);
  if (completed >= order.quantity) {
    await complete(order.id, attempts);
  } else if (inFlight === 0) {
    const reason =
      completed > 0
        ? `Only ${completed} of ${order.quantity} delivered. ${lastError ?? ''}`
        : (lastError ?? 'No provider can deliver this package right now');
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'FAILED', failureReason: reason.trim().slice(0, 500), costUsd: await costOf(attempts) },
    });
    logger.warn({ orderId: order.id }, 'Order failed');
  }
}

async function costOf(attempts: OrderAttempt[]) {
  const rates = await getRates().catch(() => null);
  let total = 0;
  for (const a of attempts) {
    if (a.status !== 'COMPLETED') continue;
    const usd = toUsd(a.price, a.currency, rates);
    if (usd !== null) total += usd;
  }
  return new Prisma.Decimal(total.toFixed(4));
}

async function complete(orderId: string, attempts: OrderAttempt[]) {
  await prisma.order.updateMany({
    where: { id: orderId, status: 'PROCESSING' },
    data: { status: 'COMPLETED', completedAt: new Date(), costUsd: await costOf(attempts) },
  });
  logger.info({ orderId }, 'Order completed');
}
