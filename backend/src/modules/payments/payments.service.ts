import { recordActivity } from '../../lib/activity';
import { Prisma, type CheckoutSession, type Order, type PaymentProvider } from '@prisma/client';
import { env, publicUrl } from '../../config/env';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { wakeFulfillment } from '../orders/orders.fulfillment';
import { eligibleOffers, hasPayableOffer, sellOffers } from '../orders/orders.offers';
import { getSettings } from '../settings/settings.service';
import {
  cashlyConfigured,
  cashlyMode,
  cashlySandbox,
  createPaymentPage,
  getPayment,
  merchantOrderId,
  type PaymentFor,
  type ProviderPayment,
  type WebhookEvent,
} from './cashly';
import { confirmCheckoutPayment } from '../checkout/checkout.service';

export const PAYMENT_METHOD = 'CASHLY';
/** Set by the fulfilment loop on orders left unpaid: a payment arriving later still counts */
export const NOT_PAID_IN_TIME = 'Not paid in time';

/** How often an open payment page is checked with Cashly, in case its webhook was missed */
const CHECK_EVERY_MS = 2 * 60 * 1000;
/** Pages checked per round, so a backlog never floods Cashly */
const CHECK_BATCH = 20;
/** Open pages are no longer checked after this (Cashly's pages expire after 30 minutes) */
const CHECK_FOR_MS = 3 * 24 * 60 * 60 * 1000;

/** Where Cashly sends its webhooks: only a public https address (it refuses others, e.g. localhost) */
export const notificationUrl = () =>
  /^https:\/\//.test(publicUrl) && !/localhost|127\.0\.0\.1/.test(publicUrl)
    ? `${publicUrl}/api/v1/payments/cashly/webhook`
    : null;
const appUrl = () => env.APP_URL.replace(/\/+$/, '');

/** Wallets send whole pounds only, so the page asks for the total rounded up (Cashly adds InstaPay's piasters) */
export const payableAmount = (total: Order['totalPrice']) => Math.ceil(Number(total));

/** What must arrive, in whole piasters: the amount the page asked (else the total rounded up), exactly */
export function expectedPiasters(paymentAmount: Prisma.Decimal | null, totalPrice: Prisma.Decimal) {
  const pounds = paymentAmount ?? new Prisma.Decimal(totalPrice).ceil();
  return new Prisma.Decimal(pounds).mul(100).ceil().toNumber();
}

/** Cashly takes Egyptian pounds; test orders are paid at once */
// Test orders pay online only on Cashly's sandbox, where no real money moves
export const canPayOnline = (order: Pick<Order, 'currency' | 'isTest'>) =>
  cashlyConfigured() && (!order.isTest || cashlySandbox()) && order.currency === 'EGP';

/** A new payment page for an order or a checkout (the old one, if any, has expired) */
export function newPaymentPage(target: PaymentFor, amount: number) {
  return createPaymentPage({
    amount,
    for: target,
    returnUrl: `${appUrl()}/${target.kind === 'order' ? 'orders' : 'checkout'}/${target.id}`,
    notificationUrl: notificationUrl(),
  });
}

/** True while the page Cashly gave us can still be paid; an answer we can't get counts as still open */
export async function pageStillOpen(token: string | null) {
  if (!token) return false;
  try {
    return (await getPayment(token)).status !== 'cancelled';
  } catch {
    return true;
  }
}

/**
 * An unpaid order may ask for a new page for a day. By then the package may be off sale or its price corrected:
 * an old order must not buy it at a price the store no longer offers. Staff may still order hidden products.
 */
async function assertStillOnSale(order: Order) {
  const pack = order.packageId
    ? await prisma.productPackage.findUnique({
        where: { id: order.packageId },
        select: {
          isActive: true,
          prices: { where: { zoneId: order.zoneId ?? '' }, select: { price: true } },
          productRegion: {
            select: {
              isActive: true,
              product: { select: { isActive: true, category: { select: { isActive: true } } } },
            },
          },
        },
      })
    : null;
  const product = pack?.productRegion.product;
  const visible = product?.isActive && product.category.isActive;
  const price = pack?.prices[0]?.price;
  const onSale =
    pack?.isActive &&
    pack.productRegion.isActive &&
    price &&
    price.gt(0) &&
    (visible || (await prisma.user.count({ where: { id: order.userId, role: { not: 'USER' } } })) > 0);
  if (!onSale) throw ApiError.conflict('This package is no longer sold', { code: 'OUT_OF_STOCK' });
  if (price.gt(order.unitPrice))
    throw ApiError.conflict('The price changed, place the order again', { code: 'PRICE_CHANGED' });
}

/** An unpaid order may be paid now: still sold at its price, and a supplier can still deliver it */
export async function assertPayable(order: Order) {
  await assertStillOnSale(order);
  const checkout = (order.checkoutData ?? {}) as Record<string, unknown>;
  if (checkout.liveSupplierQuote === 'required') {
    const providerId = typeof checkout.serverProviderId === 'string' ? checkout.serverProviderId : null;
    const offers = order.packageId
      ? eligibleOffers(await sellOffers(order.packageId), order.isTest, providerId)
      : [];
    const settings = await getSettings();
    const units = order.quantity * order.deliverTimes;
    if (!(await hasPayableOffer(offers, checkout, units, Number(settings.maxCostIncreasePct)))) {
      throw ApiError.conflict('Out of stock right now', { code: 'OUT_OF_STOCK' });
    }
  }
}

/**
 * Creates the order's payment page and keeps its link. An order that already has one keeps it.
 * A failure leaves the order unpaid without a link: the customer can ask again (payLink) and an admin can
 * still mark it paid.
 * justQuoted: this same request checked the supplier's price, stock and balance a moment ago (a new order), so the
 * customer doesn't wait for the same answer twice. Any later payment of the order checks again.
 */
export async function createPayment(order: Order, { justQuoted = false } = {}): Promise<Order> {
  if (order.paymentUrl || order.status !== 'PENDING_PAYMENT' || !canPayOnline(order)) return order;
  if (!justQuoted) await assertPayable(order);
  const amount = payableAmount(order.totalPrice);
  try {
    const page = await newPaymentPage({ kind: 'order', id: order.id }, amount);
    // Only the first page is kept: a parallel request (double click on "Pay") that made a second one loses and
    // shows the winner's page, so the customer is never offered two pages to pay
    const { count } = await prisma.order.updateMany({
      where: { id: order.id, paymentUrl: null, status: 'PENDING_PAYMENT' },
      data: {
        paymentInvoiceId: page.token,
        paymentUrl: page.payUrl,
        paymentAmount: amount,
        paymentCurrency: page.currency,
      },
    });
    if (count === 0) {
      logger.info({ orderId: order.id }, 'Parallel payment page request: the first page is kept');
    }
    return await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
  } catch (err) {
    logger.error({ orderId: order.id, err: (err as Error).message }, 'Cashly payment page failed');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.invoice_failed',
      level: 'ERROR',
      message: `Cashly couldn't make the payment page for order #${order.number}: ${(err as Error).message}`,
      target: { type: 'order', id: order.id, label: `#${order.number}` },
    });
    return order;
  }
}

/**
 * Only the orders a customer may see: their own, and on an account the email's owner took back, only those
 * placed since (see auth establishOwnership). Never by email: orders are found by their owner id only.
 */
export async function ownOrdersWhere(userId: string): Promise<Prisma.OrderWhereInput> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { ordersVisibleFrom: true } });
  return { userId, ...(user?.ordersVisibleFrom && { createdAt: { gte: user.ordersVisibleFrom } }) };
}

/**
 * The payment an event is about: by its page (client secret) first, else by the order or checkout it was made for.
 * The two must agree when both are given. A page we replaced still finds its order through merchant_order_id
 * (and is then checked with Cashly, see verifyPayment).
 */
async function findTarget(
  event: Pick<WebhookEvent, 'token' | 'for'>,
): Promise<{ order: Order } | { checkout: CheckoutSession } | null> {
  if (event.token) {
    const checkout = await prisma.checkoutSession.findUnique({ where: { paymentInvoiceId: event.token } });
    if (checkout) return !event.for || event.for.id === checkout.id ? { checkout } : null;
    const order = await prisma.order.findUnique({ where: { paymentInvoiceId: event.token } });
    if (order) return !event.for || event.for.id === order.id ? { order } : null;
  }
  if (event.for?.kind === 'checkout') {
    const checkout = await prisma.checkoutSession.findUnique({ where: { id: event.for.id } });
    return checkout?.paymentInvoiceId ? { checkout } : null;
  }
  if (event.for?.kind === 'order') {
    const order = await prisma.order.findUnique({ where: { id: event.for.id } });
    return order?.paymentInvoiceId ? { order } : null;
  }
  return null;
}

/** What a payment must match: the order or checkout, its current invoice, the amount asked and its currency */
export type PaymentTarget = {
  for: PaymentFor;
  invoiceId: string | null;
  /** In whole piasters */
  expectedPiasters: number;
  /** The order's own currency (server-priced) */
  currency: string;
  /** The currency Cashly took the current invoice in */
  invoiceCurrency: string | null;
};

export type Verification =
  | { ok: true; token: string; amountPiasters: number }
  | { ok: false; reason: string; status?: ProviderPayment['status'] };

/**
 * Is this payment real, complete and ours? A webhook is only a hint: the answer always comes from Cashly's
 * authenticated API (`fetched` when the caller already asked it). Everything must hold, else nothing is paid:
 * the page is confirmed paid, it was made for this order (merchant id), the amount reached what the page asked
 * (integer piasters, never floating point), and the currency is the order's. A provider error is thrown (the
 * caller retries later); every other failure is a reason, kept on the order for support and retried by the check.
 */
export async function verifyPayment(
  target: PaymentTarget,
  event: Pick<WebhookEvent, 'token' | 'amountPiasters' | 'currency'>,
  fetched?: ProviderPayment,
): Promise<Verification> {
  const token = event.token ?? target.invoiceId;
  if (!token) return { ok: false, reason: 'No Cashly invoice to check this payment against' };
  const paid = fetched ?? (await getPayment(token));
  const ours = merchantOrderId(target.for);
  const currentInvoice = token === target.invoiceId;

  if (paid.mode && paid.mode !== cashlyMode()) {
    return {
      ok: false,
      reason: `A Cashly ${paid.mode} payment, this server takes ${cashlyMode()} payments only`,
    };
  }
  if (paid.status !== 'paid') {
    return {
      ok: false,
      status: paid.status,
      reason: `Cashly does not confirm this payment (status: ${paid.status})`,
    };
  }
  if (paid.merchantOrderId ? paid.merchantOrderId !== ours : !currentInvoice) {
    return { ok: false, reason: 'The Cashly invoice does not belong to this order' };
  }
  if (paid.amountPiasters === null) {
    return { ok: false, reason: 'Cashly did not state the amount paid: not verified' };
  }
  const short = (p: number) => p < target.expectedPiasters;
  if (short(paid.amountPiasters) || (event.amountPiasters !== null && short(event.amountPiasters))) {
    const got = Math.min(paid.amountPiasters, event.amountPiasters ?? paid.amountPiasters);
    return {
      ok: false,
      reason: `Cashly reported ${(got / 100).toFixed(2)} paid, the page asked ${(target.expectedPiasters / 100).toFixed(2)}. Check and mark paid by hand`,
    };
  }
  const stated = [event.currency, paid.currency].filter((c): c is string => !!c).map((c) => c.toUpperCase());
  if (stated.some((c) => c !== target.currency)) {
    return { ok: false, reason: `Paid in ${stated.join('/')}, the order is in ${target.currency}` };
  }
  // No currency in the payment itself: the currency Cashly took this order's invoice in counts (every page of an
  // order is asked in the same currency, and the merchant id check above proved the page is this order's)
  if (stated.length === 0 && target.invoiceCurrency !== target.currency) {
    return { ok: false, reason: 'The payment currency could not be verified' };
  }
  return { ok: true, token, amountPiasters: paid.amountPiasters };
}

/** The order as verifyPayment needs it */
const orderTarget = (order: Order): PaymentTarget => ({
  for: { kind: 'order', id: order.id },
  invoiceId: order.paymentInvoiceId,
  expectedPiasters: expectedPiasters(order.paymentAmount, order.totalPrice),
  currency: order.currency,
  invoiceCurrency: order.paymentCurrency,
});

/** Keeps why a payment wasn't accepted, once (the same reason again writes and logs nothing) */
export async function noteIssue(
  order: Pick<Order, 'id' | 'number'>,
  reason: string,
  source: 'webhook' | 'check',
  provider: PaymentProvider = 'CASHLY',
) {
  const issue = reason.slice(0, 255);
  const { count } = await prisma.order.updateMany({
    where: { id: order.id, paidAt: null, OR: [{ paymentIssue: null }, { paymentIssue: { not: issue } }] },
    data: { paymentIssue: issue },
  });
  if (count === 0) return;
  logger.warn({ orderId: order.id, source }, `${PROVIDER_NAME[provider]} payment not accepted`);
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.not_verified',
    level: 'WARNING',
    message: `Order #${order.number}: payment not accepted: ${issue}`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
}

/**
 * Cashly says a payment arrived (webhook or status check). Verified with Cashly first (verifyPayment); only a
 * verified payment moves the order to PAID and wakes fulfilment.
 * Safe to repeat and to run in parallel: the move is one conditional update, so exactly one report wins; the
 * others re-read the order, see it paid, and do nothing (no note, no second fulfilment).
 */
export async function confirmPayment(
  event: WebhookEvent,
  source: 'webhook' | 'check',
  fetched?: ProviderPayment,
) {
  if (event.status !== 'paid') {
    // Refused: Cashly is asked in the next round, so the customer reads it soon
    if (event.status === 'cancelled' && event.token)
      await prisma.order.updateMany({
        where: { paymentInvoiceId: event.token, status: 'PENDING_PAYMENT' },
        data: { paymentCheckedAt: null },
      });
    return;
  }
  const target = await findTarget(event);
  if (target && 'checkout' in target) return confirmCheckoutPayment(target.checkout, event, source, fetched);
  if (!target) {
    logger.warn({ source }, 'Cashly payment for no order of ours');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.unmatched',
      level: 'WARNING',
      message: `Cashly reported a payment that matches no order. Check it in Cashly's dashboard`,
    });
    return;
  }
  const { order } = target;
  // Already paid: a repeat of the same payment changes nothing. A different page paid as well is money taken twice
  if (order.paidAt) {
    if (event.token && event.token !== order.paymentRef) await paidTwice(order, event, fetched);
    return;
  }
  // Delivered, refunded, failed…: never moved back
  if (order.status !== 'PENDING_PAYMENT' && order.status !== 'CANCELED') return;

  let verified: Verification;
  try {
    verified = await verifyPayment(orderTarget(order), event, fetched);
  } catch (err) {
    // Not paid until Cashly confirms it: the webhook answers 500 (Cashly sends it again) and the check retries
    await noteIssue(order, "Cashly couldn't be reached to verify the payment: retried automatically", source);
    throw err;
  }
  if (!verified.ok) {
    // An open page Cashly hasn't confirmed: nothing to note, the status check follows it
    if (verified.status !== 'unpaid') await noteIssue(order, verified.reason, source);
    return;
  }

  await settleOrder(order, {
    provider: 'CASHLY',
    ref: verified.token,
    amountPiasters: verified.amountPiasters,
    sandbox: cashlySandbox(),
    source,
  });
}

export type VerifiedPayment = {
  provider: PaymentProvider;
  /** The provider's id of what was paid */
  ref: string;
  amountPiasters: number;
  /** Simulated money: it pays for a test order, never bought from a supplier for real */
  sandbox: boolean;
  source: 'webhook' | 'check';
};
export const PROVIDER_NAME: Record<PaymentProvider, string> = { CASHLY: 'Cashly', JUST2PAY: 'Just2Pay' };

/**
 * A payment the provider confirmed and the caller verified: the order moves to PAID, once. One conditional update, so
 * of any number of reports running at the same time exactly one pays the order and wakes fulfilment.
 */
export async function settleOrder(order: Order, payment: VerifiedPayment) {
  const { ref, sandbox, source } = payment;
  const name = PROVIDER_NAME[payment.provider];
  const { count } = await prisma.order.updateMany({
    where: {
      id: order.id,
      paidAt: null,
      OR: [{ status: 'PENDING_PAYMENT' }, { status: 'CANCELED', failureReason: NOT_PAID_IN_TIME }],
    },
    data: {
      status: 'PAID',
      paidAt: new Date(),
      paymentMethod: payment.provider,
      paymentProvider: payment.provider,
      paymentRef: ref,
      paymentIssue: null,
      failureReason: null,
      // A simulated payment pays for a test order: never bought from a provider for real
      ...(sandbox && { isTest: true }),
    },
  });
  if (count === 0) return paymentMissedTheOrder(order.id, payment);

  logger.info({ orderId: order.id, source }, `Order paid through ${name}`);
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.paid',
    message: `Order #${order.number} paid through ${name} (${(payment.amountPiasters / 100).toFixed(2)} EGP${source === 'check' ? ', found by the status check' : ''})${sandbox ? ' [sandbox: delivered as a test order]' : ''}`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
  if ((await getSettings()).autoFulfill || sandbox) wakeFulfillment();
}

/**
 * A second, different Cashly page reported paid for an order that is already paid (two pages made before the
 * first-page rule, or one paid by hand and one online). Verified with Cashly like any payment; if real, support
 * is told once to refund it. The order itself never changes: it is delivered once.
 */
async function paidTwice(order: Order, event: WebhookEvent, fetched?: ProviderPayment) {
  // Same checks as any payment: a page that isn't provably this order's (merchant id) is never counted
  const verified = await verifyPayment(orderTarget(order), event, fetched);
  if (!verified.ok) return;
  await notePaidTwice(order, 'CASHLY', verified.token, verified.amountPiasters);
}

/** A second real payment for an order that is already paid: support is told once to refund it */
export async function notePaidTwice(
  order: Pick<Order, 'id' | 'number' | 'currency' | 'paymentMethod'>,
  provider: PaymentProvider,
  ref: string,
  amountPiasters: number,
) {
  const name = PROVIDER_NAME[provider];
  const page = ref.slice(0, 40);
  const amount = `${(amountPiasters / 100).toFixed(2)} ${order.currency}`;
  const paidOnline = order.paymentMethod !== null && order.paymentMethod in PROVIDER_NAME;
  // Marked paid by hand (often because this very payment's webhook was late): support checks before refunding
  const issue = (
    paidOnline
      ? `Paid twice through ${name} (${page}): refund the extra ${amount}`
      : `Marked paid by hand, and ${name} also confirms page ${page} (${amount}): refund it if it is a second payment`
  ).slice(0, 255);
  const { count } = await prisma.order.updateMany({
    where: { id: order.id, OR: [{ paymentIssue: null }, { paymentIssue: { not: issue } }] },
    data: { paymentIssue: issue },
  });
  if (count === 0) return;
  logger.warn({ orderId: order.id }, `Order paid twice through ${name}`);
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.paid_twice',
    level: 'WARNING',
    message: `Order #${order.number}: ${issue}`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
}

/**
 * A verified payment whose update matched nothing. Usually a parallel copy of the same report already paid it:
 * nothing to do. Only an order that is really cancelled (by the customer or an admin) gets the "paid after
 * cancel" note, once, so support refunds or delivers it.
 */
async function paymentMissedTheOrder(orderId: string, { provider, ref, amountPiasters }: VerifiedPayment) {
  const name = PROVIDER_NAME[provider];
  const now = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      number: true,
      status: true,
      paidAt: true,
      paymentRef: true,
      paymentMethod: true,
      currency: true,
    },
  });
  // Another payment (the other provider's, or marked by hand) came in at the same moment
  if (now?.paidAt && now.paymentRef !== ref) return notePaidTwice(now, provider, ref, amountPiasters);
  if (!now || now.paidAt || now.status !== 'CANCELED') return;
  const note = `Paid through ${name} (${ref}) after it was cancelled. Refund or deliver it.`;
  const { count } = await prisma.order.updateMany({
    where: {
      id: orderId,
      status: 'CANCELED',
      paidAt: null,
      OR: [{ adminNote: null }, { adminNote: { not: note } }],
    },
    // Without its link the status check stops asking about this page
    data: { adminNote: note, paymentUrl: null },
  });
  if (count === 0) return;
  logger.warn({ orderId }, `${name} payment for an order that was cancelled`);
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.after_cancel',
    level: 'WARNING',
    message: `Order #${now.number} was paid through ${name} after it was cancelled: refund or deliver it`,
    target: { type: 'order', id: orderId, label: `#${now.number}` },
  });
}

let lastCheck = 0;
let checking = false;

/**
 * The backup to the webhook (Cashly's phone was offline, a webhook was lost or could not be verified): open
 * payment pages are asked about every few minutes. An expired page loses its link, so the next pay request makes
 * a new one, and stops being checked (a payment Cashly matches by hand later still comes by webhook).
 * Started by the fulfilment loop, which doesn't wait for it; does its own pacing, one check at a time.
 */
export async function checkUnpaidInvoices() {
  if (checking || !cashlyConfigured() || Date.now() - lastCheck < 30_000) return;
  checking = true;
  try {
    await checkOpenPages();
  } finally {
    checking = false;
  }
}

async function checkOpenPages() {
  lastCheck = Date.now();
  const now = Date.now();
  const due = await prisma.order.findMany({
    where: {
      paymentInvoiceId: { not: null },
      paymentUrl: { not: null },
      paidAt: null,
      createdAt: { gt: new Date(now - CHECK_FOR_MS) },
      // Cancelled ones too: the customer may have paid the page just before, and support must hear of it
      status: { in: ['PENDING_PAYMENT', 'CANCELED'] },
      OR: [{ paymentCheckedAt: null }, { paymentCheckedAt: { lt: new Date(now - CHECK_EVERY_MS) } }],
    },
    // Waiting orders before cancelled ones, so nobody can crowd out real payments by placing and cancelling
    orderBy: [{ status: 'asc' }, { paymentCheckedAt: { sort: 'asc', nulls: 'first' } }],
    take: CHECK_BATCH,
  });
  for (const order of due) {
    const token = order.paymentInvoiceId as string;
    try {
      const page = await getPayment(token);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentCheckedAt: new Date(), ...(page.status === 'cancelled' && { paymentUrl: null }) },
      });
      if (page.status === 'paid') {
        await confirmPayment(
          {
            token,
            for: { kind: 'order', id: order.id },
            amountPiasters: null,
            currency: null,
            status: 'paid',
            mode: page.mode,
          },
          'check',
          page,
        );
      }
    } catch (err) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentCheckedAt: new Date() } });
      logger.warn({ orderId: order.id, err: (err as Error).message }, 'Cashly status check failed');
    }
  }

  // Guest checkouts from before accounts were made at checkout, still waiting for their payment
  const checkouts = await prisma.checkoutSession.findMany({
    where: {
      paymentInvoiceId: { not: null },
      paymentUrl: { not: null },
      paidAt: null,
      expiresAt: { gt: new Date(now) },
      OR: [{ paymentCheckedAt: null }, { paymentCheckedAt: { lt: new Date(now - CHECK_EVERY_MS) } }],
    },
    orderBy: { paymentCheckedAt: { sort: 'asc', nulls: 'first' } },
    take: CHECK_BATCH,
  });
  for (const s of checkouts) {
    const token = s.paymentInvoiceId as string;
    try {
      const page = await getPayment(token);
      await prisma.checkoutSession.update({
        where: { id: s.id },
        data: { paymentCheckedAt: new Date(), ...(page.status === 'cancelled' && { paymentUrl: null }) },
      });
      if (page.status === 'paid') {
        await confirmPayment(
          {
            token,
            for: { kind: 'checkout', id: s.id },
            amountPiasters: null,
            currency: null,
            status: 'paid',
            mode: page.mode,
          },
          'check',
          page,
        );
      }
    } catch (err) {
      await prisma.checkoutSession
        .update({ where: { id: s.id }, data: { paymentCheckedAt: new Date() } })
        .catch(() => undefined);
      logger.warn({ checkoutId: s.id, err: (err as Error).message }, 'Cashly status check failed (checkout)');
    }
  }
}
