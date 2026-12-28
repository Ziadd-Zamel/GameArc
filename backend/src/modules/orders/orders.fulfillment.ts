import { createHash } from 'node:crypto';
import { recordActivity } from '../../lib/activity';
import { logOrder } from './orders.activity';
import { canAfford, isNoFunds, markEmpty, spend } from '../providers/providers.balance';
import { NOT_PAID_IN_TIME, checkUnpaidInvoices } from '../payments/payments.service';
import { checkCardPayments } from '../payments/just2pay.service';
import type { Order, OrderAttempt, OrderAttemptStatus, OrderWait } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { toUsd } from '../catalog/catalog.compare';
import { getRates } from '../exchange-rates/exchange-rates.service';
import { getAdapter } from '../providers/adapters';
import type { OrderResult } from '../providers/adapters/types';
import { getSettings } from '../settings/settings.service';
import {
  LOGIN_MISSING,
  adapterFields,
  costsMoreThanPaid,
  eligibleOffers,
  forgetOldPasswords,
  forgetPasswords,
  hidePassword,
  loginMissing,
  providerConfigs,
  sellOffers,
} from './orders.offers';
import { cleanupCheckouts } from '../checkout/checkout.service';
import { pruneOldEvents } from '../analytics/events.service';
import { forgetOldTracking, reportPaidOrders } from '../analytics/purchases.service';
import { sealCode } from '../../lib/code-vault';
import { env } from '../../config/env';
import { sendMailInBackground } from '../../lib/mailer';
import { steamGiftEmail } from '../../lib/emails/steam-gift';

/**
 * Buys paid orders from the providers. Runs in one process only (the cluster primary, see server.ts),
 * and one order is never worked on twice at once, so nothing is bought twice.
 *
 * Each unit of an order is bought on its own, cheapest provider first. A double (deliverTimes 2) is one provider order
 * of 2 where the provider takes a quantity, else two orders, the second only after the first arrived. A provider that refuses
 * (out of stock, price up, bad player ID) or fails is skipped for the next one. A provider order with no clear
 * answer (UNKNOWN) may have gone through, so nothing more is bought for the order until it is checked.
 * Provider orders still running are checked every 30 s at first, then less often.
 * An order only its customer can move on (waitingFor) stays out of the way: a sent Steam gift is asked about on its
 * own slow list until they accept it, and a refused invite link waits for a new one.
 */
const TICK_MS = 3_000;
const PAY_WINDOW_MS = 24 * 60 * 60 * 1000;
let lastCheckoutCleanup = 0;
let lastPurchaseReport = 0;
const FIRST_CHECK_AFTER_MS = 10_000;
const BATCH = 25;

const IN_FLIGHT: OrderAttemptStatus[] = ['PROCESSING', 'UNKNOWN'];
const working = new Set<string>();
let wake: (() => void) | null = null;

/** Starts the next round now instead of in a few seconds. Does nothing outside the process running fulfilment. */
export function wakeFulfillment() {
  wake?.();
}

/** Provider orders a webhook said changed: asked about in the next round, whatever their schedule */
const checkSoon = new Set<string>();

/** A provider told us one of its orders changed: ask it now instead of waiting for the next scheduled check */
export function checkProviderOrderNow(attemptId: string) {
  checkSoon.add(attemptId);
  wakeFulfillment();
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
        await tickAlone();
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

const GIFT_BATCH = 5;

/** Any fixed number: the Postgres advisory lock only one fulfilment round at a time may hold */
const ROUND_LOCK = 7_314_001;
/** A round never takes this long; past it the lock is let go so a stuck round can't block fulfilment for good */
const ROUND_LOCK_TIMEOUT_MS = 15 * 60 * 1000;
let lastSkipWarning = 0;

/**
 * One round, only while holding a database-wide lock. Normally one process runs fulfilment, but during a deploy
 * or by mistake two API containers can share the database: without the lock both could buy the same order.
 * The lock is tied to the round's transaction, so it is released when the round ends or the process dies.
 */
async function tickAlone() {
  await prisma.$transaction(
    async (tx) => {
      const [row] = await tx.$queryRaw<{ locked: boolean }[]>`
        SELECT pg_try_advisory_xact_lock(${ROUND_LOCK}::bigint) AS locked`;
      if (!row?.locked) {
        if (Date.now() - lastSkipWarning > 60_000) {
          lastSkipWarning = Date.now();
          logger.warn('Another process is running order fulfilment: rounds skipped here');
        }
        return;
      }
      await tick();
    },
    { maxWait: 10_000, timeout: ROUND_LOCK_TIMEOUT_MS },
  );
}

async function tick() {
  const startedAt = Date.now();
  // Unpaid for a day: cancelled. A Cashly payment that still arrives later revives it (payments.service)
  const expired = await prisma.order.updateMany({
    where: { status: 'PENDING_PAYMENT', createdAt: { lt: new Date(Date.now() - PAY_WINDOW_MS) } },
    data: { status: 'CANCELED', failureReason: NOT_PAID_IN_TIME },
  });
  if (expired.count > 0) {
    await forgetPasswords();
    recordActivity({
      area: 'ORDER',
      action: 'order.expired',
      message: `${expired.count} unpaid order${expired.count > 1 ? 's' : ''} cancelled: not paid in time`,
    });
  }
  // Guest checkouts past their day: deleted (hourly is plenty)
  if (Date.now() - lastCheckoutCleanup > 60 * 60 * 1000) {
    lastCheckoutCleanup = Date.now();
    await cleanupCheckouts().catch((err: unknown) => logger.error({ err }, 'Checkout cleanup failed'));
    await forgetOldPasswords().catch((err: unknown) => logger.error({ err }, 'Password cleanup failed'));
    await pruneOldEvents().catch((err: unknown) => logger.error({ err }, 'Visitor events cleanup failed'));
    await forgetOldTracking().catch((err: unknown) => logger.error({ err }, 'Order tracking cleanup failed'));
  }
  // Paid orders to the visitor analytics and the ad platforms (paced: twice a minute is plenty). Not awaited: a slow
  // ad platform never holds up deliveries
  if (Date.now() - lastPurchaseReport > 30 * 1000) {
    lastPurchaseReport = Date.now();
    void reportPaidOrders().catch((err: unknown) => logger.error({ err }, 'Purchase report failed'));
  }
  // Backup to Cashly's webhook: ask about open payment pages (paced inside). Not awaited: a slow or unreachable
  // Cashly never holds up the deliveries of orders already paid
  void checkUnpaidInvoices().catch((err: unknown) => logger.error({ err }, 'Cashly payment check failed'));
  void checkCardPayments().catch((err: unknown) => logger.error({ err }, 'Just2Pay payment check failed'));

  const settings = await getSettings();
  // Two batches: orders waiting for a supplier's answer never keep new paid ones from being bought
  const next = (where: Prisma.OrderWhereInput, take = BATCH) =>
    prisma.order.findMany({ where, orderBy: { paidAt: 'asc' }, select: { id: true }, take });
  const [paid, processing, gifts] = await Promise.all([
    // Auto fulfil off: paid orders wait for "Fulfil now" in the dashboard (test orders always go)
    next({ status: 'PAID', ...(!settings.autoFulfill && { isTest: true }) }),
    next({
      status: 'PROCESSING',
      waitingFor: null,
      OR: [{ attempts: { none: { status: { in: IN_FLIGHT } } } }, { attempts: { some: dueAttempts(false) } }],
    }),
    // Few at a time: they wait for the customer, new paid orders should not wait for them
    next(
      { status: 'PROCESSING', waitingFor: 'ACCEPT_GIFT', attempts: { some: dueAttempts(true) } },
      GIFT_BATCH,
    ),
  ]);
  for (const { id } of [...paid, ...processing, ...gifts]) {
    // Well before the lock's time is up: the rest go in the next round, under a fresh lock
    if (Date.now() - startedAt > ROUND_LOCK_TIMEOUT_MS / 2) break;
    await advance(id);
  }
}

/**
 * Our id for the order's nth purchase. Always the same for the same purchase, and unique in the database: were two
 * rounds ever to run at once, the second could not record it, so it never buys. Test orders have ids of their own:
 * Development and Production may use the same supplier account, where a repeated id answers with the first order made.
 */
function transactionId(order: { id: string; number: number; isTest: boolean }, slug: string, n: number) {
  if (slug !== 'g2bulk') return `${order.isTest ? 'GAT' : 'GA'}${order.number}-${n}`;
  // G2Bulk takes a UUID
  const h = createHash('sha256').update(`${order.id}:${n}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** How often the provider is asked again about one of its orders, by the order's age. Older ones: support checks them */
const CHECKS = [
  { until: 10 * MINUTE_MS, every: 30_000 },
  { until: DAY_MS, every: 5 * MINUTE_MS },
  { until: 7 * DAY_MS, every: 60 * MINUTE_MS },
];
/** A sent gift waits for its customer: Steam takes it back after 30 days */
const GIFT_CHECKS = [
  { until: 60 * MINUTE_MS, every: 2 * MINUTE_MS },
  { until: DAY_MS, every: 15 * MINUTE_MS },
  { until: 40 * DAY_MS, every: 60 * MINUTE_MS },
];

function isDue(a: OrderAttempt, gift: boolean) {
  if (checkSoon.delete(a.id)) return true;
  const age = Date.now() - a.createdAt.getTime();
  if (!a.checkedAt) return age >= FIRST_CHECK_AFTER_MS;
  const step = (gift ? GIFT_CHECKS : CHECKS).find((s) => age < s.until);
  return step !== undefined && Date.now() - a.checkedAt.getTime() >= step.every;
}

/** The same rule in the database: orders that are not due never fill the batch and keep others from being checked */
function dueAttempts(gift: boolean): Prisma.OrderAttemptWhereInput {
  const ago = (ms: number) => new Date(Date.now() - ms);
  return {
    status: { in: IN_FLIGHT },
    OR: [
      { id: { in: [...checkSoon] } },
      { checkedAt: null },
      ...(gift ? GIFT_CHECKS : CHECKS).map(({ until, every }, i, all) => ({
        createdAt: { gt: ago(until), ...(i > 0 && { lte: ago(all[i - 1]!.until) }) },
        checkedAt: { lte: ago(every) },
      })),
    ],
  };
}

async function saveResult(attempt: OrderAttempt, res: OrderResult): Promise<OrderAttempt> {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.orderAttempt.updateMany({
      where: { id: attempt.id, status: { in: IN_FLIGHT } },
      data: {
        status: res.state,
        providerOrderId: res.providerOrderId ?? attempt.providerOrderId,
        price: res.price ?? attempt.price,
        currency: res.currency ?? attempt.currency,
        error: res.error,
        ...(res.delivered !== undefined && { quantity: res.delivered }),
        checkedAt: new Date(),
      },
    });
    // Only gift cards deliver codes. A top-up is credited to the player; in test mode GamesDrop answers every
    // order with the key of its test gift card, which means nothing for a top-up
    if (updated.count === 1) {
      const waitingFor = res.waitingFor ?? null;
      // A sent gift stays sent until it is accepted or refunded: an unclear answer in between changes nothing
      const unclear = waitingFor === null && IN_FLIGHT.includes(res.state);
      if (!unclear)
        await tx.order.updateMany({
          where: { id: attempt.orderId, ...(waitingFor === null && { waitingFor: { not: null } }) },
          data: { waitingFor },
        });
    }
    if (
      updated.count === 1 &&
      res.state === 'COMPLETED' &&
      attempt.giftCardId !== null &&
      res.codes.length > 0
    ) {
      await tx.order.update({
        where: { id: attempt.orderId },
        data: { deliveredCodes: { push: res.codes.map(sealCode) } },
      });
    }
    return tx.orderAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
  });
}

/** A purchase that got no answer may reach the supplier's books late: "no such order" counts only after this */
const NOT_FOUND_TRUSTED_AFTER_MS = 10 * 60 * 1000;

async function checkAttempt(
  attempt: OrderAttempt,
  isTest: boolean,
  password: string | undefined,
): Promise<OrderAttempt> {
  const provider = (await providerConfigs([attempt.providerId])).get(attempt.providerId);
  const adapter = provider && getAdapter(provider.slug);
  if (!provider || !adapter?.checkOrder) {
    return prisma.orderAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
  }
  try {
    const res = await adapter.checkOrder(provider.config, {
      kind: attempt.topupId ? 'topup' : 'giftCard',
      transactionId: attempt.transactionId,
      sku: attempt.providerSku,
      providerOrderId: attempt.providerOrderId,
      quantity: attempt.quantity,
      testMode: isTest,
    });
    const tooSoon =
      res.state === 'REJECTED' &&
      attempt.status === 'UNKNOWN' &&
      Date.now() - attempt.createdAt.getTime() < NOT_FOUND_TRUSTED_AFTER_MS;
    return await saveResult(attempt, {
      ...res,
      ...(tooSoon && { state: 'UNKNOWN' as const }),
      error: hidePassword(res.error, password),
    });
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
  if (order.waitingFor === 'NEW_INVITE') return;
  if (order.status === 'PAID') {
    const { count } = await prisma.order.updateMany({
      where: { id: order.id, status: 'PAID' },
      data: { status: 'PROCESSING' },
    });
    if (count === 0) return;
  }

  // 1. What happened to the provider orders still running
  const attempts: OrderAttempt[] = [];
  const data = (order.checkoutData ?? {}) as Record<string, unknown>;
  const { password } = adapterFields(data);
  for (const a of order.attempts) {
    attempts.push(
      IN_FLIGHT.includes(a.status) && isDue(a, order.waitingFor === 'ACCEPT_GIFT')
        ? await checkAttempt(a, order.isTest, password)
        : a,
    );
  }

  let newInvite = false;
  let waitingFor = await waitingNow(order);
  if (waitingFor === 'NEW_INVITE') return;

  const units = order.quantity * order.deliverTimes;
  const isDouble = order.deliverTimes > 1;
  /** Units, not provider orders: one order may buy two */
  const count = (s: OrderAttemptStatus[]) =>
    attempts.reduce((sum, a) => (s.includes(a.status) ? sum + a.quantity : sum), 0);
  let completed = count(['COMPLETED']);
  let inFlight = count(IN_FLIGHT);
  let lastError: string | null = null;

  // 2. Buy what is still missing (never while a provider order has no clear answer)
  let need = units - completed - inFlight;
  // A double tops the same account up again: only after the provider order before it is settled
  if (isDouble && inFlight > 0) need = 0;
  // A provider delivered part of a double: support looks before any more is bought (a retry goes on)
  const partly = attempts.find(
    (a) =>
      isDouble &&
      a.status === 'COMPLETED' &&
      a.error &&
      a.createdAt.getTime() >= (order.retriedAt?.getTime() ?? 0),
  );
  if (need > 0 && partly) {
    need = 0;
    lastError = partly.error;
  }
  // A login order without its password is held for support: never sent with incomplete login details
  if (need > 0 && loginMissing(data)) {
    need = 0;
    lastError = LOGIN_MISSING;
  }
  if (need > 0 && count(['UNKNOWN']) === 0) {
    const settings = await getSettings();
    const fields = adapterFields(data);
    const serverProviderId = typeof data.serverProviderId === 'string' ? data.serverProviderId : null;
    const since = order.retriedAt?.getTime() ?? 0;
    const key = (providerId: string, sku: string, quantity: number) => `${providerId}:${sku}:${quantity}`;
    /** A refused order of 2 may still go as two orders of 1 (some games take one at a time); a failed one may not */
    const failed = new Set(
      attempts
        .filter((a) => (a.status === 'REJECTED' || a.status === 'FAILED') && a.createdAt.getTime() >= since)
        .flatMap((a) =>
          (a.status === 'FAILED' ? [1, a.quantity] : [a.quantity]).map((q) =>
            key(a.providerId, a.providerSku, q),
          ),
        ),
    );
    lastError = [...attempts].reverse().find((a) => a.error)?.error ?? null;

    const offers = order.packageId
      ? eligibleOffers(await sellOffers(order.packageId), order.isTest, serverProviderId)
      : [];

    let stop = false;
    while (need > 0 && !stop) {
      let placed = 0;
      const tried = new Set<string>();
      const together = Math.min(order.deliverTimes, need);
      const tries = offers.flatMap((offer) =>
        together > 1 && offer.adapter.topupQuantity
          ? [
              { offer, quantity: together },
              { offer, quantity: 1 },
            ]
          : [{ offer, quantity: 1 }],
      );
      for (const { offer, quantity } of tries) {
        if (failed.has(key(offer.provider.id, offer.sku, quantity))) continue;
        if (tried.size > 0 && !tried.has(offer.id) && !settings.tryNextProvider) break;
        tried.add(offer.id);

        if (
          order.kind === 'STEAM_GAME' &&
          (await costsMoreThanPaid(
            offer,
            order.unitPrice,
            order.currency,
            Number(settings.maxCostIncreasePct),
          ))
        ) {
          lastError = `${offer.provider.name}: the game now costs more than the customer paid. Refund the order`;
          continue;
        }

        // Low-balance guard: a provider that can't pay for it is skipped, the next cheapest is tried
        // (a double is bought from a provider that can pay for all of it)
        const cost = offer.price && String(Number(offer.price) * (isDouble ? need : quantity));
        if (!order.isTest && !(await canAfford(offer.provider.id, cost, offer.currency))) {
          lastError = `${offer.provider.name}: balance too low`;
          logger.warn(
            { orderId: order.id, provider: offer.provider.slug },
            'Provider skipped: balance too low',
          );
          logOrder(
            order,
            'order.provider_skipped',
            `${offer.provider.name} skipped for order #${order.number}: balance too low`,
            'WARNING',
          );
          tried.delete(offer.id);
          continue;
        }

        // Recorded before the call: if we crash mid-call, the poller finds it and asks the provider
        const attempt = await prisma.orderAttempt.create({
          data: {
            orderId: order.id,
            providerId: offer.provider.id,
            topupId: offer.kind === 'TOPUP' ? offer.id : null,
            giftCardId: offer.kind === 'GIFT_CARD' ? offer.id : null,
            providerSku: offer.sku.slice(0, 120),
            itemName: offer.name.slice(0, 255),
            transactionId: transactionId(order, offer.provider.slug, attempts.length + 1),
            status: 'UNKNOWN',
            quantity,
          },
        });
        let res: OrderResult;
        try {
          res = await offer.adapter.placeOrder!(offer.config, {
            kind: offer.kind === 'TOPUP' ? 'topup' : 'giftCard',
            sku: offer.sku,
            transactionId: attempt.transactionId,
            fields,
            quantity,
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
        res = { ...res, error: hidePassword(res.error, fields.password) };
        const saved = await saveResult(attempt, res);
        attempts.push(saved);
        logOrder(
          order,
          'order.sent',
          `Order #${order.number} sent to ${offer.provider.name}${quantity > 1 ? ` (× ${quantity})` : ''}: ${res.state.toLowerCase()}${res.error ? ` – ${res.error}` : ''}`,
          res.state === 'REJECTED' || res.state === 'UNKNOWN' || res.state === 'FAILED' ? 'WARNING' : 'INFO',
          {
            provider: offer.provider.slug,
            item: offer.name,
            price: res.price ?? offer.price,
            currency: res.currency ?? offer.currency,
          },
        );
        logger.info(
          { orderId: order.id, attemptId: saved.id, provider: offer.provider.slug, state: res.state },
          'Provider order placed',
        );

        if (!order.isTest && (res.state === 'COMPLETED' || res.state === 'PROCESSING')) {
          const unit = res.price ?? offer.price;
          await spend(
            offer.provider.id,
            unit && String(Number(unit) * quantity),
            res.currency ?? offer.currency,
          );
        }
        if (res.state === 'REJECTED' && isNoFunds(res.error)) await markEmpty(offer.provider.id);
        if (res.state === 'COMPLETED' || res.state === 'PROCESSING' || res.state === 'UNKNOWN') {
          placed = quantity;
          // No clear answer, a double still on its way, or only part of it: nothing more now
          if (res.state === 'UNKNOWN' || (isDouble && res.state === 'PROCESSING')) stop = true;
          if (isDouble && res.state === 'COMPLETED' && res.error) {
            stop = true;
            lastError = res.error;
          }
          break;
        }
        // No other supplier can use a link that doesn't work
        if (res.waitingFor === 'NEW_INVITE') {
          newInvite = true;
          stop = true;
          break;
        }
        failed.add(key(offer.provider.id, offer.sku, quantity));
        if (res.state === 'FAILED') failed.add(key(offer.provider.id, offer.sku, 1));
        lastError = res.error;
      }
      if (!placed) break;
      need -= placed;
    }
  }

  waitingFor = await waitingNow(order, waitingFor);
  // newInvite: the customer may have sent the new link already, the next round buys with it
  if (newInvite || waitingFor === 'NEW_INVITE') return;

  // 3. Done, failed, or still waiting on providers
  completed = count(['COMPLETED']);
  inFlight = count(IN_FLIGHT);
  if (completed >= units) {
    await complete(order.id, attempts);
  } else if (inFlight === 0) {
    const reason =
      completed > 0
        ? `Only ${completed} of ${units} delivered. ${lastError ?? ''}`
        : (lastError ?? 'No provider can deliver this package right now');
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'FAILED', failureReason: reason.trim().slice(0, 500), costUsd: await costOf(attempts) },
    });
    logger.warn({ orderId: order.id }, 'Order failed');
    logOrder(order, 'order.failed', `Order #${order.number} failed: ${reason.trim()}`, 'ERROR');
  }
}

/** What the order waits for after its provider orders were saved. The customer is told by email when it changes */
async function waitingNow(order: Order, before = order.waitingFor) {
  const { waitingFor } = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    select: { waitingFor: true },
  });
  if (waitingFor && waitingFor !== before) {
    logOrder(
      order,
      waitingFor === 'NEW_INVITE' ? 'order.needs_invite' : 'order.gift_sent',
      waitingFor === 'NEW_INVITE'
        ? `Order #${order.number}: the Steam invite link or the account country does not work, waiting for the customer to correct it`
        : `Order #${order.number}: Steam gift sent, waiting for the customer to accept it`,
      waitingFor === 'NEW_INVITE' ? 'WARNING' : 'INFO',
    );
    await mailWaiting(order, waitingFor).catch((err: unknown) =>
      logger.error({ err, orderId: order.id }, 'Steam gift email failed'),
    );
  }
  return waitingFor;
}

async function mailWaiting(order: Order, waitingFor: OrderWait) {
  const { email } = await prisma.user.findUniqueOrThrow({
    where: { id: order.userId },
    select: { email: true },
  });
  sendMailInBackground(
    steamGiftEmail({
      to: email,
      waitingFor,
      orderNumber: order.number,
      game: order.productNameEn,
      orderUrl: `${env.APP_URL}/ar/orders/${order.id}`,
    }),
  );
}

async function costOf(attempts: OrderAttempt[]) {
  const rates = await getRates().catch(() => null);
  let total = 0;
  for (const a of attempts) {
    if (a.status !== 'COMPLETED') continue;
    const usd = toUsd(a.price, a.currency, rates);
    if (usd !== null) total += usd * a.quantity;
  }
  return new Prisma.Decimal(total.toFixed(4));
}

async function complete(orderId: string, attempts: OrderAttempt[]) {
  const { count } = await prisma.order.updateMany({
    where: { id: orderId, status: 'PROCESSING' },
    data: { status: 'COMPLETED', completedAt: new Date(), costUsd: await costOf(attempts) },
  });
  logger.info({ orderId }, 'Order completed');
  if (count > 0) await forgetPasswords(orderId);
  const done = count > 0 ? await prisma.order.findUnique({ where: { id: orderId } }) : null;
  if (done) {
    logOrder(
      done,
      'order.completed',
      `Order #${done.number} delivered (cost ${done.costUsd ?? '?'} USD, sold ${done.totalPrice} ${done.currency})`,
    );
    // Paid and "done", but there is nothing to show the customer: staff get the code from the provider
    if (done.kind === 'GIFT_CARD' && done.deliveredCodes.length === 0) {
      logOrder(done, 'order.no_codes', `Order #${done.number}: the provider sent no code`, 'ERROR');
    }
  }
}

/** One fulfilment round, as the background loop runs it (under the database lock). For tests only */
export const runFulfillmentRound = tickAlone;
