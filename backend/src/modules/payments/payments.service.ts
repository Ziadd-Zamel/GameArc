import { recordActivity } from '../../lib/activity';
import type { Order } from '@prisma/client';
import { env, publicUrl } from '../../config/env';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { wakeFulfillment } from '../orders/orders.fulfillment';
import { getSettings } from '../settings/settings.service';
import { createInvoice, daffaaConfigured, getInvoice, type WebhookEvent } from './daffaa';
import { confirmCheckoutPayment } from '../checkout/checkout.service';

export const PAYMENT_METHOD = 'DAFFAA';
/** Set by the fulfilment loop on orders left unpaid: a payment arriving later still counts */
export const NOT_PAID_IN_TIME = 'Not paid in time';

/** How often an unpaid invoice is checked with Daffaa, in case its webhook was missed */
const CHECK_EVERY_MS = 2 * 60 * 1000;
/** Invoices checked per round, so a backlog never floods Daffaa */
const CHECK_BATCH = 20;
/** Unpaid invoices are no longer checked after this (the order is cancelled long before) */
const CHECK_FOR_MS = 3 * 24 * 60 * 60 * 1000;

/** Wallets and InstaPay send whole pounds only, so the invoice asks for the total rounded up */
export const payableAmount = (total: Order['totalPrice']) => Math.ceil(Number(total));

/** Daffaa takes Egyptian pounds; test orders are paid at once */
export const canPayOnline = (order: Pick<Order, 'currency' | 'isTest'>) =>
  daffaaConfigured() && !order.isTest && order.currency === 'EGP';

/**
 * Creates the order's Daffaa invoice and keeps its link. An order that already has one keeps it.
 * A failure leaves the order unpaid without a link: the customer can ask again (payLink) and an admin can
 * still mark it paid.
 */
export async function createPayment(order: Order): Promise<Order> {
  if (order.paymentUrl || order.status !== 'PENDING_PAYMENT' || !canPayOnline(order)) return order;
  const amount = payableAmount(order.totalPrice);
  try {
    const invoice = await createInvoice({
      amount,
      reference: order.id,
      returnUrl: `${env.APP_URL.replace(/\/+$/, '')}/orders/${order.id}`,
      callbackUrl: `${publicUrl}/api/v1/payments/daffaa/webhook`,
    });
    return await prisma.order.update({
      where: { id: order.id },
      data: { paymentInvoiceId: invoice.hash, paymentUrl: invoice.payUrl, paymentAmount: amount },
    });
  } catch (err) {
    logger.error({ orderId: order.id, err: (err as Error).message }, 'Daffaa invoice failed');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.invoice_failed',
      level: 'ERROR',
      message: `Daffaa couldn't make the payment page for order #${order.number}: ${(err as Error).message}`,
      target: { type: 'order', id: order.id, label: `#${order.number}` },
    });
    return order;
  }
}

/** The customer's pay link, made now if placing the order couldn't get one */
export async function payLink(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== 'PENDING_PAYMENT') throw ApiError.conflict('This order is not waiting for payment');
  if (!canPayOnline(order)) throw ApiError.badRequest('Online payment is not available for this order');
  const withLink = await createPayment(order);
  if (!withLink.paymentUrl)
    throw new ApiError(502, "The payment page couldn't be opened. Try again in a minute.");
  return { paymentUrl: withLink.paymentUrl, amount: withLink.paymentAmount?.toString() ?? null };
}

/**
 * Daffaa says an invoice is paid (webhook or status check): the order goes to fulfilment.
 * Safe to repeat: only an unpaid order (or one cancelled for not being paid in time) moves, once.
 * Less than the invoice asked for is not accepted: it waits for an admin, with a note.
 */
export async function confirmPayment(event: WebhookEvent, source: 'webhook' | 'check') {
  if (event.status !== 'paid') return;
  // A guest checkout: no order yet, it's made now (checkout.service)
  const checkout = event.hash
    ? await prisma.checkoutSession.findUnique({ where: { paymentInvoiceId: event.hash } })
    : null;
  if (checkout) return confirmCheckoutPayment(checkout, event, source);
  const order = event.hash
    ? await prisma.order.findUnique({ where: { paymentInvoiceId: event.hash } })
    : event.reference
      ? await prisma.order.findUnique({ where: { id: event.reference } })
      : null;
  // The invoice and our order must agree: a reference alone can't point a payment at another order
  if (!order || !order.paymentInvoiceId || (event.hash && order.paymentInvoiceId !== event.hash)) {
    logger.warn(
      { hash: event.hash, reference: event.reference, source },
      'Daffaa payment for no order of ours',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.unmatched',
      level: 'WARNING',
      message: `Daffaa reported a payment (${event.amount ?? '?'} EGP, invoice ${event.hash ?? '?'}) that matches no order`,
    });
    return;
  }
  if (order.status === 'PAID' || order.paidAt) return;

  const expected = Number(order.paymentAmount ?? payableAmount(order.totalPrice));
  if (event.amount !== null && event.amount < expected) {
    const note = `Daffaa reported ${event.amount} EGP paid, the invoice asked ${expected} EGP. Check and mark paid by hand.`;
    if (order.adminNote !== note) {
      await prisma.order.update({ where: { id: order.id }, data: { adminNote: note } });
      logger.warn({ orderId: order.id, paid: event.amount, expected }, 'Daffaa payment short');
      recordActivity({
        area: 'PAYMENT',
        action: 'payment.short',
        level: 'WARNING',
        message: `Order #${order.number}: paid ${event.amount} EGP, the invoice asked ${expected} EGP`,
        target: { type: 'order', id: order.id, label: `#${order.number}` },
      });
    }
    return;
  }

  const { count } = await prisma.order.updateMany({
    where: {
      id: order.id,
      OR: [{ status: 'PENDING_PAYMENT' }, { status: 'CANCELED', failureReason: NOT_PAID_IN_TIME }],
    },
    data: {
      status: 'PAID',
      paidAt: new Date(),
      paymentMethod: PAYMENT_METHOD,
      paymentRef: order.paymentInvoiceId,
      failureReason: null,
    },
  });
  if (count === 0) {
    // Cancelled by the customer or an admin, then paid anyway: the money is real, so support must see it
    logger.warn(
      { orderId: order.id, status: order.status },
      'Daffaa payment for an order that was cancelled',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.after_cancel',
      level: 'WARNING',
      message: `Order #${order.number} was paid through Daffaa after it was cancelled: refund or deliver it`,
      target: { type: 'order', id: order.id, label: `#${order.number}` },
    });
    await prisma.order.update({
      where: { id: order.id },
      data: {
        adminNote: `Paid through Daffaa (${order.paymentInvoiceId}) after it was cancelled. Refund or deliver it.`,
      },
    });
    return;
  }
  logger.info({ orderId: order.id, source }, 'Order paid through Daffaa');
  recordActivity({
    area: 'PAYMENT',
    action: 'payment.paid',
    message: `Order #${order.number} paid through Daffaa (${event.amount ?? expected} EGP${source === 'check' ? ', found by the status check' : ''})`,
    target: { type: 'order', id: order.id, label: `#${order.number}` },
  });
  if ((await getSettings()).autoFulfill) wakeFulfillment();
}

let lastCheck = 0;

/**
 * The backup to the webhook (Daffaa's phone was offline, a webhook was lost): unpaid invoices are asked
 * about every few minutes. Runs in the fulfilment loop; does its own pacing.
 */
export async function checkUnpaidInvoices() {
  if (!daffaaConfigured() || Date.now() - lastCheck < 30_000) return;
  lastCheck = Date.now();
  const now = Date.now();
  const due = await prisma.order.findMany({
    where: {
      paymentInvoiceId: { not: null },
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
    const hash = order.paymentInvoiceId as string;
    try {
      const invoice = await getInvoice(hash);
      await prisma.order.update({ where: { id: order.id }, data: { paymentCheckedAt: new Date() } });
      if (invoice.status === 'paid') {
        await confirmPayment({ hash, reference: order.id, amount: invoice.amount, status: 'paid' }, 'check');
      }
    } catch (err) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentCheckedAt: new Date() } });
      logger.warn({ orderId: order.id, err: (err as Error).message }, 'Daffaa status check failed');
    }
  }

  // Guest checkouts waiting for their payment (deleted when they expire)
  const checkouts = await prisma.checkoutSession.findMany({
    where: {
      paymentInvoiceId: { not: null },
      paidAt: null,
      expiresAt: { gt: new Date(now) },
      OR: [{ paymentCheckedAt: null }, { paymentCheckedAt: { lt: new Date(now - CHECK_EVERY_MS) } }],
    },
    orderBy: { paymentCheckedAt: { sort: 'asc', nulls: 'first' } },
    take: CHECK_BATCH,
  });
  for (const s of checkouts) {
    const hash = s.paymentInvoiceId as string;
    try {
      const invoice = await getInvoice(hash);
      await prisma.checkoutSession.update({ where: { id: s.id }, data: { paymentCheckedAt: new Date() } });
      if (invoice.status === 'paid') {
        await confirmPayment({ hash, reference: s.id, amount: invoice.amount, status: 'paid' }, 'check');
      }
    } catch (err) {
      await prisma.checkoutSession
        .update({ where: { id: s.id }, data: { paymentCheckedAt: new Date() } })
        .catch(() => undefined);
      logger.warn({ checkoutId: s.id, err: (err as Error).message }, 'Daffaa status check failed (checkout)');
    }
  }
}
