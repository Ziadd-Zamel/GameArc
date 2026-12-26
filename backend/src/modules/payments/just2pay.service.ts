import { randomBytes, randomUUID } from 'node:crypto';
import type {
  Order,
  PaymentAttempt,
  PaymentAttemptStatus,
  PaymentEvent,
  PaymentProvider,
  Prisma,
} from '@prisma/client';
import { env } from '../../config/env';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { getSettings } from '../settings/settings.service';
import {
  Just2PayError,
  type Just2PayEvent,
  type Just2PayPayment,
  type Just2PaySession,
  type PayWith,
  MAX_PIASTERS,
  MIN_PIASTERS,
  createSession,
  expireSession,
  getPayment,
  getSession,
  just2payConfigured,
  listPayments,
  payableWith,
  sessionBody,
} from './just2pay';
import { assertPayable, noteIssue, notePaidTwice, settleOrder } from './payments.service';

/**
 * Payments through Just2Pay's hosted page (cards, and wallets or InstaPay once it takes them). Each page is a PaymentAttempt, saved before Just2Pay is asked, so a
 * lost answer is asked again with the same idempotency key and body. A webhook or the customer coming back is only a
 * reason to look: an order is paid when Just2Pay's own API says so and everything matches the attempt.
 */

const PROVIDER = 'JUST2PAY' as const;
const ACTIVE: PaymentAttemptStatus[] = ['CREATING', 'OPEN', 'PROCESSING'];
/** How long a page can be paid, as in their reference's example */
const PAGE_LASTS_S = 1800;
/** A page about to end is replaced instead of shown */
const ENDS_SOON_MS = 2 * 60 * 1000;

type Source = 'webhook' | 'check';

const totalPiasters = (order: Pick<Order, 'totalPrice'>) => order.totalPrice.mul(100).round().toNumber();

// ── Offered or not ──────────────────────────────────────────────────────

const PAYABLE_FOR_MS = 5 * 60 * 1000;
/** Until it answers, and when its answer is unclear: cards, the one method its reference promises */
const ASSUMED: PayWith[] = ['CARD'];
let payable: { value: PayWith[]; at: number } | null = null;

/**
 * Just2Pay's own word on what its page takes now. Only a clear no (or a refused key) takes the choice away. Asked in
 * the background every few minutes: no page or order ever waits for it.
 */
function takesNow() {
  const last = payable?.value ?? ASSUMED;
  if (!payable || Date.now() - payable.at > PAYABLE_FOR_MS) void askWhatWorks(last);
  return last;
}

async function askWhatWorks(last: PayWith[]) {
  // Others go by the last answer meanwhile
  payable = { value: last, at: Date.now() };
  let value = last;
  try {
    value = (await payableWith()) ?? ASSUMED;
  } catch (err) {
    if (err instanceof Just2PayError && [401, 403].includes(err.status)) value = [];
  }
  payable = { value, at: Date.now() };
}

/** Staff test the connection: the answer also decides what the store offers from now on */
export async function testMethods() {
  const answer = await payableWith();
  payable = { value: answer ?? ASSUMED, at: Date.now() };
  return answer;
}
export const forgetWhatWorks = () => {
  payable = null;
};

/**
 * The one provider new payments go through, never two (the owner's rule). Cashly unless the dashboard picked Just2Pay
 * and this server can use it.
 */
export async function activeProvider(): Promise<PaymentProvider> {
  const s = await getSettings();
  return s.just2payEnabled && !s.cashlyEnabled && just2payConfigured() ? 'JUST2PAY' : 'CASHLY';
}

/** What customers may pay with through Just2Pay now. Empty: not the active provider, or it takes nothing */
export async function just2payTakes(): Promise<PayWith[]> {
  return (await activeProvider()) === 'JUST2PAY' ? takesNow() : [];
}
export const just2payOn = async () => (await just2payTakes()).length > 0;

export async function canPayByCard(order: Pick<Order, 'currency' | 'totalPrice'>) {
  const amount = totalPiasters(order);
  return order.currency === 'EGP' && amount >= MIN_PIASTERS && amount <= MAX_PIASTERS && (await just2payOn());
}

// ── Opening a page ──────────────────────────────────────────────────────

const usable = (a: PaymentAttempt) =>
  a.checkoutUrl !== null &&
  (a.status === 'OPEN' || a.status === 'PROCESSING') &&
  a.expiresAt.getTime() - Date.now() > ENDS_SOON_MS;

/**
 * The order's card page: the open one, or a new one. Two requests at once get the same page: the first saves the
 * attempt under a lock, both then ask with its idempotency key.
 */
export async function openCardPage(order: Order, { justQuoted = false } = {}): Promise<PaymentAttempt> {
  const open = await latestActive(order.id);
  if (open?.sessionId) {
    // Paid, refused or ended since: ask before showing it again
    const now = await refreshAttempt(open, 'check').catch(() => open);
    if (now.status === 'PAID') throw ApiError.conflict('This order is not waiting for payment');
    if (usable(now)) return payHere(order.id, now);
    if (ACTIVE.includes(now.status)) await closeAttempt(now, 'check');
  }
  if (!justQuoted) await assertPayable(order);

  const attempt = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`pay-order:${order.id}`}))`;
    const fresh = await tx.order.findUniqueOrThrow({ where: { id: order.id }, select: { status: true } });
    if (fresh.status !== 'PENDING_PAYMENT') throw ApiError.conflict('This order is not waiting for payment');
    const parallel = await tx.paymentAttempt.findFirst({
      where: {
        orderId: order.id,
        provider: PROVIDER,
        status: { in: ACTIVE },
        expiresAt: { gt: new Date(Date.now() + ENDS_SOON_MS) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (parallel) return parallel;
    const merchantReference = `GA${order.number}-${randomBytes(8).toString('hex')}`;
    const amountPiasters = totalPiasters(order);
    return tx.paymentAttempt.create({
      data: {
        orderId: order.id,
        provider: PROVIDER,
        merchantReference,
        idempotencyKey: `GA-${randomUUID()}`,
        requestBody: sessionBody({
          amountPiasters,
          merchantReference,
          description: `GameArc order #${order.number}`,
          returnUrl: `${env.APP_URL}/orders/${order.id}`,
          expiresInS: PAGE_LASTS_S,
        }),
        amountPiasters,
        currency: order.currency,
        expiresAt: new Date(Date.now() + PAGE_LASTS_S * 1000),
      },
    });
  });
  return payHere(order.id, usable(attempt) ? attempt : await askForPage(attempt));
}

/** The order now waits on this page. Cancelled or paid another way meanwhile: the page must not be paid */
async function payHere(orderId: string, page: PaymentAttempt) {
  const { count } = await prisma.order.updateMany({
    where: { id: orderId, status: 'PENDING_PAYMENT' },
    data: { paymentProvider: PROVIDER },
  });
  if (count === 0) {
    await closeAttempt(page, 'check').catch(() => undefined);
    throw ApiError.conflict('This order is not waiting for payment');
  }
  return page;
}

const latestActive = (orderId: string) =>
  prisma.paymentAttempt.findFirst({
    where: { orderId, provider: PROVIDER, status: { in: ACTIVE } },
    orderBy: { createdAt: 'desc' },
  });

/** Asks Just2Pay for the attempt's page. Safe to repeat: the saved key and body always get the same one */
async function askForPage(attempt: PaymentAttempt): Promise<PaymentAttempt> {
  let session: Just2PaySession;
  try {
    session = await createSession(attempt.idempotencyKey, attempt.requestBody);
  } catch (err) {
    // Refused for good: the next try starts afresh. Anything else keeps its key, for it may have gone through
    if (err instanceof Just2PayError && err.final) await endAttempt(attempt.id, 'FAILED', err.code);
    throw err;
  }
  const wrong =
    !session.id || !session.checkoutUrl
      ? 'Just2Pay answered without a payment page'
      : (notSimulated(session) ?? differs(attempt, session, false));
  if (wrong) {
    await endAttempt(attempt.id, 'FAILED', 'bad_answer', wrong);
    throw new Just2PayError('bad_answer', 0, wrong);
  }
  await prisma.paymentAttempt.updateMany({
    where: { id: attempt.id, status: 'CREATING' },
    data: { status: 'OPEN', sessionId: session.id, checkoutUrl: session.checkoutUrl },
  });
  return prisma.paymentAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
}

const endAttempt = (id: string, status: 'FAILED' | 'EXPIRED', reason: string | null, issue?: string) =>
  prisma.paymentAttempt.updateMany({
    where: { id, status: { in: ACTIVE } },
    data: {
      status,
      reason: reason?.slice(0, 100) ?? null,
      checkedAt: new Date(),
      ...(issue && { issue: issue.slice(0, 255) }),
    },
  });

// ── Checking a payment ──────────────────────────────────────────────────

/** Only a payment that says it is a test is taken, and just2payConfigured() keeps those away from Production */
const notSimulated = (s: { livemode: boolean | null; simulated: boolean | null }) =>
  s.livemode === false && s.simulated === true ? null : 'Not a simulated Just2Pay test payment: refused';

/** What a payment must match. `strict`: a missing value counts as wrong (always, when money is accepted) */
function differs(attempt: PaymentAttempt, s: Just2PaySession, strict = true): string | null {
  const off = <T>(value: T | null, expected: T) => (value === null ? strict : value !== expected);
  if (off(s.merchantReference, attempt.merchantReference))
    return 'The Just2Pay session does not belong to this order';
  if (off(s.currency, attempt.currency)) return `Just2Pay reports another currency (${s.currency ?? 'none'})`;
  if (off(s.amountPiasters, attempt.amountPiasters))
    return `Just2Pay reports ${s.amountPiasters === null ? 'no amount' : (s.amountPiasters / 100).toFixed(2)}, the page asked ${(attempt.amountPiasters / 100).toFixed(2)}`;
  return null;
}

/** `fallback` when Just2Pay refuses for good (a key without that permission): asking again would never help */
const orNothing = <T>(ask: Promise<T>, fallback: T) =>
  ask.catch((err: unknown) => {
    if (err instanceof Just2PayError && err.final) return fallback;
    throw err;
  });

/**
 * The payment inside a paid session. Just2Pay's list must not say otherwise: rows that are there have to hold one
 * successful payment for the same money. A list that is empty or refused to us leaves the session's own word; one that
 * can't be reached is asked again later.
 */
async function paymentInside(attempt: PaymentAttempt, sessionId: string, background: boolean) {
  const rows = (await orNothing(listPayments(sessionId, background), [])).filter(
    (p) => p.sessionId === null || p.sessionId === sessionId,
  );
  if (rows.length === 0) return { id: null, wrong: null };
  const matches = (p: Just2PayPayment) =>
    p.status === 'paid' &&
    p.amountPiasters === attempt.amountPiasters &&
    p.currency === attempt.currency &&
    p.livemode !== true &&
    p.simulated !== false;
  const good = rows.find(matches);
  // The payment itself has the last word
  const confirmed = good && matches(good.id ? await orNothing(getPayment(good.id, background), good) : good);
  return good && confirmed
    ? { id: good.id?.slice(0, 100) ?? null, wrong: null }
    : { id: null, wrong: "Just2Pay's payment list does not confirm this session's payment" };
}

/**
 * Asks Just2Pay what became of a page and acts on the answer. A provider error is thrown (asked again later). Safe to
 * repeat and to run in parallel; the order events arrive in doesn't matter, since only today's answer counts.
 */
export async function refreshAttempt(
  attempt: PaymentAttempt,
  source: Source,
  background = false,
): Promise<PaymentAttempt> {
  const { sessionId } = attempt;
  if (!sessionId || !just2payConfigured()) return attempt;
  let session: Just2PaySession;
  try {
    session = await getSession(sessionId, background);
  } finally {
    await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
  }

  if (session.id !== sessionId) {
    await flagAttempt(attempt, 'Just2Pay answered about another session', source);
  } else if (session.status === 'paid') {
    await acceptPayment(attempt, session, source, background);
  } else if (session.status === 'failed') {
    await endAttempt(attempt.id, 'FAILED', session.reason);
  } else if (session.status === 'expired') {
    await endAttempt(attempt.id, 'EXPIRED', session.reason);
  } else if (session.status === 'processing') {
    await prisma.paymentAttempt.updateMany({
      where: { id: attempt.id, status: { in: ['CREATING', 'OPEN'] } },
      data: { status: 'PROCESSING' },
    });
  } else if (session.status === 'unknown') {
    await flagAttempt(attempt, "Just2Pay's answer was not understood: see the server log", source);
  }
  return prisma.paymentAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
}

async function acceptPayment(
  attempt: PaymentAttempt,
  session: Just2PaySession,
  source: Source,
  background: boolean,
) {
  if (attempt.status === 'PAID') return;
  const wrong = notSimulated(session) ?? differs(attempt, session);
  if (wrong) return flagAttempt(attempt, wrong, source);
  const inside = await paymentInside(attempt, session.id!, background).catch(async (err: unknown) => {
    // Seen in the dashboard while it lasts; gone once the payment is accepted
    await prisma.paymentAttempt.update({
      where: { id: attempt.id },
      data: { issue: 'Paid at Just2Pay, but its payment list could not be read yet' },
    });
    throw err;
  });
  if (inside.wrong) return flagAttempt(attempt, inside.wrong, source);

  const order = await prisma.order.findUniqueOrThrow({ where: { id: attempt.orderId } });
  // The order first: were the server to stop in between, the next check finds the attempt open and ends here again
  if (!order.paidAt) {
    await settleOrder(order, {
      provider: PROVIDER,
      ref: session.id!,
      amountPiasters: attempt.amountPiasters,
      sandbox: true,
      source,
    });
  } else if (order.paymentRef !== session.id) {
    await notePaidTwice(order, PROVIDER, session.id!, attempt.amountPiasters);
  }
  await prisma.paymentAttempt.updateMany({
    where: { id: attempt.id, status: { not: 'PAID' } },
    data: { status: 'PAID', paymentId: inside.id, reason: null, issue: null },
  });
}

/** A payment that can't be accepted: kept on the attempt and the order for support, told once */
async function flagAttempt(attempt: PaymentAttempt, issue: string, source: Source) {
  await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { issue: issue.slice(0, 255) } });
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: attempt.orderId },
    select: { id: true, number: true },
  });
  await noteIssue(order, issue, source, PROVIDER);
}

/** Ends a page so it can't be paid any more. What Just2Pay then says counts: it may have been paid just before */
export async function closeAttempt(attempt: PaymentAttempt, source: Source, background = false) {
  if (!attempt.sessionId) {
    await endAttempt(attempt.id, 'EXPIRED', 'never_opened');
    return prisma.paymentAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
  }
  await expireSession(attempt.sessionId, background).catch((err: unknown) => {
    // Already ended: the refresh below reads how
    if (!(err instanceof Just2PayError) || !(err.final || err.status === 409)) throw err;
  });
  return refreshAttempt(attempt, source, background);
}

/** The customer pays another way: their open card page goes first. True when it turns out to be paid already */
export async function closeOpenCardPage(orderId: string) {
  const open = await latestActive(orderId);
  if (!open) return false;
  const now = await closeAttempt(open, 'check').catch((err: unknown) => {
    // It ends by itself; paid as well, the order says so (paid twice)
    logger.warn({ orderId, err: (err as Error).message }, 'Card page could not be closed');
    return open;
  });
  return now.status === 'PAID';
}

// ── Webhooks ────────────────────────────────────────────────────────────

const PAYMENT_EVENTS = ['payment.succeeded', 'payment.failed', 'payment.expired'];

/** Keeps a verified event. False when it was already here: a repeat changes nothing */
export async function saveEvent(event: Just2PayEvent): Promise<PaymentEvent | null> {
  const note = !PAYMENT_EVENTS.includes(event.type)
    ? event.type === 'test.ping'
      ? 'Test event'
      : 'Event not used'
    : event.livemode || !event.simulated
      ? 'Refused: not a simulated test payment'
      : !event.sessionId && !event.merchantReference
        ? 'Names no payment'
        : null;
  // One statement: of two copies arriving together, one is saved
  const saved = await prisma.paymentEvent.createManyAndReturn({
    data: [
      {
        provider: PROVIDER,
        eventId: event.eventId,
        type: event.type,
        sessionId: event.sessionId,
        merchantReference: event.merchantReference,
        note,
        processedAt: note ? new Date() : null,
      },
    ],
    skipDuplicates: true,
  });
  const row = saved[0] ?? null;
  if (row?.note?.startsWith('Refused'))
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.wrong_mode',
      level: 'WARNING',
      message:
        'Refused a Just2Pay webhook that is not a simulated test payment: this server takes tests only',
    });
  return row;
}

const attemptOf = async (event: Pick<PaymentEvent, 'sessionId' | 'merchantReference'>) => {
  const or: Prisma.PaymentAttemptWhereInput[] = [];
  if (event.sessionId) or.push({ sessionId: event.sessionId });
  if (event.merchantReference) or.push({ merchantReference: event.merchantReference });
  const found = await prisma.paymentAttempt.findMany({ where: { provider: PROVIDER, OR: or }, take: 2 });
  // The session of one order with the reference of another: neither
  return found.length === 1 ? found[0]! : null;
};

/** Follows a saved event: asks Just2Pay about its payment. Left unprocessed when that fails: the check retries it */
export async function followEvent(event: PaymentEvent, background = false) {
  if (event.processedAt) return;
  let attempt = await attemptOf(event);
  // Its page's answer was lost on the way: asking again with the same key brings the session id
  if (attempt?.status === 'CREATING') attempt = await askForPage(attempt);
  if (attempt) await refreshAttempt(attempt, 'webhook', background);
  else {
    logger.warn({ event: event.type }, 'Just2Pay webhook for no payment of ours');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.unmatched',
      level: 'WARNING',
      message: `Just2Pay reported a payment that matches no order. Check it in Just2Pay's dashboard`,
    });
  }
  await prisma.paymentEvent.update({
    where: { id: event.id },
    data: { processedAt: new Date(), ...(!attempt && { note: 'Matches no order' }) },
  });
}

// ── The check (webhooks may be off or lost) ─────────────────────────────

const ROUND_MS = 30_000;
const CHECK_EVERY_MS = 2 * 60 * 1000;
/** A page that ended with a problem: asking often won't change the answer */
const CHECK_PROBLEM_EVERY_MS = 30 * 60 * 1000;
/** After this support looks at it: its page ended long ago */
export const CHECK_FOR_MS = 24 * 60 * 60 * 1000;
const EVENTS_KEPT_MS = 90 * 24 * 60 * 60 * 1000;
const BATCH = 10;
let lastRound = 0;
let lastCleanup = 0;
let checking = false;

/** Started by the fulfilment loop, which doesn't wait for it; does its own pacing, one round at a time */
export async function checkCardPayments({ now = false } = {}) {
  if (checking || !just2payConfigured() || (!now && Date.now() - lastRound < ROUND_MS)) return;
  checking = true;
  lastRound = Date.now();
  try {
    await followWaitingEvents();
    await checkOpenPages();
    if (Date.now() - lastCleanup > 60 * 60 * 1000) {
      lastCleanup = Date.now();
      await prisma.paymentEvent.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - EVENTS_KEPT_MS) } },
      });
    }
  } finally {
    checking = false;
  }
}

const rateLimited = (err: unknown) => err instanceof Just2PayError && err.code === 'rate_limited';

async function followWaitingEvents() {
  const waiting = await prisma.paymentEvent.findMany({
    where: { provider: PROVIDER, processedAt: null, createdAt: { gt: new Date(Date.now() - CHECK_FOR_MS) } },
    // Those tried longest ago first, so one that keeps failing never holds up the others
    orderBy: { updatedAt: 'asc' },
    take: BATCH,
  });
  for (const event of waiting) {
    try {
      await followEvent(event, true);
    } catch (err) {
      if (rateLimited(err)) return;
      await prisma.paymentEvent.update({ where: { id: event.id }, data: { note: 'Waiting to be checked' } });
      logger.warn({ err: (err as Error).message }, 'Just2Pay event could not be followed yet');
    }
  }
}

async function checkOpenPages() {
  const now = Date.now();
  const due = await prisma.paymentAttempt.findMany({
    where: {
      provider: PROVIDER,
      status: { in: ACTIVE },
      createdAt: { gt: new Date(now - CHECK_FOR_MS) },
      NOT: {
        issue: { not: null },
        expiresAt: { lt: new Date(now) },
        checkedAt: { gt: new Date(now - CHECK_PROBLEM_EVERY_MS) },
      },
      OR: [
        { checkedAt: null, createdAt: { lt: new Date(now - ROUND_MS) } },
        { checkedAt: { lt: new Date(now - CHECK_EVERY_MS) } },
        // Cancelled or paid another way: its page goes at once
        { order: { status: { not: 'PENDING_PAYMENT' } }, checkedAt: { lt: new Date(now - ROUND_MS) } },
      ],
    },
    include: { order: { select: { status: true } } },
    orderBy: { checkedAt: { sort: 'asc', nulls: 'first' } },
    take: BATCH,
  });
  for (const { order, ...attempt } of due) {
    const over = attempt.expiresAt.getTime() < now;
    try {
      if (!attempt.sessionId) {
        // The customer never got its page. Kept while its time runs: they may ask again with the same key
        if (over) await endAttempt(attempt.id, 'EXPIRED', 'never_opened');
        else
          await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
      } else if (over || order.status !== 'PENDING_PAYMENT') await closeAttempt(attempt, 'check', true);
      else await refreshAttempt(attempt, 'check', true);
    } catch (err) {
      if (rateLimited(err)) return;
      // Back of the queue, so one that keeps failing never holds up the others
      await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { checkedAt: new Date() } });
      logger.warn({ attemptId: attempt.id, err: (err as Error).message }, 'Just2Pay status check failed');
    }
  }
}

const LOOK_EVERY_MS = 10_000;
/** A page left open for long is asked about less, to stay within Just2Pay's limit */
const LOOK_OFTEN_FOR_MS = 5 * 60 * 1000;
const LOOK_LATER_EVERY_MS = 30_000;

/**
 * The customer looks at their unpaid order (back from the card page): ask now instead of at the next round, at most
 * every 10 seconds (30 once the page is 5 minutes old). Not awaited: the page reads the order again by itself.
 */
export async function lookSoon(orderId: string) {
  if (!just2payConfigured()) return;
  const now = Date.now();
  const [attempt] = await prisma.paymentAttempt.updateManyAndReturn({
    where: {
      orderId,
      provider: PROVIDER,
      status: { in: ['OPEN', 'PROCESSING'] },
      OR: [
        { checkedAt: null },
        { checkedAt: { lt: new Date(now - LOOK_LATER_EVERY_MS) } },
        {
          checkedAt: { lt: new Date(now - LOOK_EVERY_MS) },
          createdAt: { gt: new Date(now - LOOK_OFTEN_FOR_MS) },
        },
      ],
    },
    data: { checkedAt: new Date() },
  });
  if (attempt) await refreshAttempt(attempt, 'check', true);
}
