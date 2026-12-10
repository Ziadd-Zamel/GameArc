import { recordActivity } from '../../lib/activity';
import type { CheckoutSession, Order } from '@prisma/client';
import { env, publicUrl } from '../../config/env';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { wakeFulfillment } from '../orders/orders.fulfillment';
import { getSettings } from '../settings/settings.service';
import {
  cashlyConfigured,
  cashlySandbox,
  createPaymentPage,
  getPayment,
  type PaymentFor,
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
 * Creates the order's payment page and keeps its link. An order that already has one keeps it.
 * A failure leaves the order unpaid without a link: the customer can ask again (payLink) and an admin can
 * still mark it paid.
 */
export async function createPayment(order: Order): Promise<Order> {
  if (order.paymentUrl || order.status !== 'PENDING_PAYMENT' || !canPayOnline(order)) return order;
  const amount = payableAmount(order.totalPrice);
  try {
    const page = await newPaymentPage({ kind: 'order', id: order.id }, amount);
    return await prisma.order.update({
      where: { id: order.id },
      data: { paymentInvoiceId: page.token, paymentUrl: page.payUrl, paymentAmount: amount },
    });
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

/** The customer's pay link: the open one, or a new one if it expired (pages last 30 minutes) or never came */
export async function payLink(userId: string, orderId: string) {
  let order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== 'PENDING_PAYMENT') throw ApiError.conflict('This order is not waiting for payment');
  if (!canPayOnline(order)) throw ApiError.badRequest('Online payment is not available for this order');
  if (order.paymentUrl && !(await pageStillOpen(order.paymentInvoiceId))) {
    order = await prisma.order.update({ where: { id: order.id }, data: { paymentUrl: null } });
  }
  const withLink = await createPayment(order);
  if (!withLink.paymentUrl)
    throw new ApiError(502, "The payment page couldn't be opened. Try again in a minute.");
  return { paymentUrl: withLink.paymentUrl, amount: withLink.paymentAmount?.toString() ?? null };
}

/**
 * The payment an event is about: by its page (client secret) first, else by the order or checkout it was made for.
 * The two must agree when both are given. A page we replaced still finds its order through merchant_order_id.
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

/**
 * Cashly says a payment arrived (webhook or status check): the order goes to fulfilment.
 * Safe to repeat: only an unpaid order (or one cancelled for not being paid in time) moves, once.
 * Less than the page asked for is not accepted: it waits for an admin, with a note.
 */
export async function confirmPayment(event: WebhookEvent, source: 'webhook' | 'check') {
  if (event.status !== 'paid') return;
  const target = await findTarget(event);
  if (target && 'checkout' in target) return confirmCheckoutPayment(target.checkout, event, source);
  if (!target) {
    logger.warn({ source }, 'Cashly payment for no order of ours');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.unmatched',
      level: 'WARNING',
      message: `Cashly reported a payment (${event.amount ?? '?'} EGP) that matches no order. Check it in Cashly's dashboard`,
    });
    return;
  }
  const { order } = target;
  if (order.status === 'PAID' || order.paidAt) return;

  const expected = Number(order.paymentAmount ?? payableAmount(order.totalPrice));
  if (event.amount !== null && event.amount < expected) {
    const note = `Cashly reported ${event.amount} EGP paid, the page asked ${expected} EGP. Check and mark paid by hand.`;
    if (order.adminNote !== note) {
      await prisma.order.update({ where: { id: order.id }, data: { adminNote: note } });
      logger.warn({ orderId: order.id, paid: event.amount, expected }, 'Cashly payment short');
      recordActivity({
        area: 'PAYMENT',
        action: 'payment.short',
        level: 'WARNING',
        message: `Order #${order.number}: paid ${event.amount} EGP, the page asked ${expected} EGP`,
        target: { type: 'order', id: order.id, label: `#${order.number}` },
      });
    }
    return;
  }

  const ref = event.token ?? order.paymentInvoiceId;
  const { count } = await prisma.order.updateMany({
    where: {
      id: order.id,
      OR: [{ status: 'PENDING_PAYMENT' }, { status: 'CANCELED', failureReason: NOT_PAID_IN_TIME }],
    },
    data: {
      status: 'PAID',
      paidAt: new Date(),
      paymentMethod: PAYMENT_METHOD,
      paymentRef: ref,
      failureReason: null,
      // A simulated payment pays for a test order: never bought from a provider for real
      ...(cashlySandbox() && { isTest: true }),
    },
  });
  if (count === 0) {
    // Cancelled by the customer or an admin, then paid anyway: the money is real, so support must see it
    logger.warn(
      { orderId: order.id, status: order.status },
      'Cashly payment for an order that was cancelled',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.after_cancel',
      level: 'WARNING',
      message: `Order #${order.number} was paid through Cashly after it was cancelled: refund or deliver it`,
      target: { type: 'order', id: order.id, label: `#${order.number}` },
    });
    await prisma.order.update({
      where: { id: order.id },
      data: { adminNote: `Paid through Cashly (${ref}) after it was cancelled. Refund or deliver it.` },
    });
    return;
  }
  logger.info({ orderId: order.id, source }, 'Order paid through Cashly');
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.paid',
    message: `Order #${order.number} paid through Cashly (${event.amount ?? expected} EGP${source === 'check' ? ', found by the status check' : ''})${cashlySandbox() ? ' [sandbox: delivered as a test order]' : ''}`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
  if ((await getSettings()).autoFulfill || cashlySandbox()) wakeFulfillment();
}

let lastCheck = 0;

/**
 * The backup to the webhook (Cashly's phone was offline, a webhook was lost): open payment pages are asked
 * about every few minutes. An expired page loses its link, so the next pay request makes a new one, and stops
 * being checked (a payment Cashly matches by hand later still comes by webhook).
 * Runs in the fulfilment loop; does its own pacing.
 */
export async function checkUnpaidInvoices() {
  if (!cashlyConfigured() || Date.now() - lastCheck < 30_000) return;
  lastCheck = Date.now();
  const now = Date.now();
  const due = await prisma.order.findMany({
    where: {
      paymentInvoiceId: { not: null },
      paymentUrl: { not: null },
      paidAt: null,
      createdAt: { gt: new Date(now - CHECK_FOR_MS) },
      OR: [{ status: 'PENDING_PAYMENT' }, { status: 'CANCELED', failureReason: NOT_PAID_IN_TIME }],
      AND: [
        { OR: [{ paymentCheckedAt: null }, { paymentCheckedAt: { lt: new Date(now - CHECK_EVERY_MS) } }] },
      ],
    },
    orderBy: { paymentCheckedAt: { sort: 'asc', nulls: 'first' } },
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
          { token, for: { kind: 'order', id: order.id }, amount: page.amount, status: 'paid' },
          'check',
        );
      }
    } catch (err) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentCheckedAt: new Date() } });
      logger.warn({ orderId: order.id, err: (err as Error).message }, 'Cashly status check failed');
    }
  }

  // Guest checkouts waiting for their payment (deleted when they expire)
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
          { token, for: { kind: 'checkout', id: s.id }, amount: page.amount, status: 'paid' },
          'check',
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
