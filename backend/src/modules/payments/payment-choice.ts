import type { Order, PaymentAttempt, PaymentProvider } from '@prisma/client';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { cashlyConfigured, cashlySandbox } from './cashly';
import { Just2PayError } from './just2pay';
import {
  activeProvider,
  canPayByCard,
  closeOpenCardPage,
  just2payOn,
  just2payTakes,
  openCardPage,
} from './just2pay.service';
import { canPayOnline, createPayment, ownOrdersWhere, pageStillOpen } from './payments.service';

/** Which provider an order is paid through: Cashly (e-wallets, InstaPay) or Just2Pay (cards, and what else it takes) */

/** Pages already open can still be paid, and are followed as ever, whichever provider is active */
const cashlyOffered = async () => (await activeProvider()) === 'CASHLY';

/** The way to pay the store shows now: one, or none while it takes nothing. `sandbox`: payments are simulated. `accepts`: what the page takes */
export async function paymentMethods() {
  const accepts = await just2payTakes();
  return [
    ...(cashlyConfigured() && (await cashlyOffered())
      ? [{ provider: 'CASHLY' as const, sandbox: cashlySandbox(), accepts: ['WALLET', 'INSTAPAY'] as const }]
      : []),
    ...(accepts.length ? [{ provider: 'JUST2PAY' as const, sandbox: true, accepts }] : []),
  ];
}

/** Checked before an order is saved. With no choice: Cashly, or Just2Pay where it is the only way */
export async function chosenProvider(wanted: PaymentProvider | undefined): Promise<PaymentProvider> {
  const cashly = await cashlyOffered();
  if (wanted === 'JUST2PAY' ? !(await just2payOn()) : wanted && !cashly) throw unavailable();
  if (wanted) return wanted;
  if (cashly && cashlyConfigured()) return 'CASHLY';
  if (await just2payOn()) return 'JUST2PAY';
  // Switched off is never the same as not set up: an order must not go on without a way to pay it
  if (!cashly) throw unavailable();
  return 'CASHLY';
}

const unavailable = () =>
  ApiError.badRequest('This way to pay is not available for this order', { code: 'PAYMENT_UNAVAILABLE' });

export const canPayWith = async (
  provider: PaymentProvider | null,
  order: Pick<Order, 'currency' | 'isTest' | 'totalPrice'>,
): Promise<boolean> =>
  provider === 'JUST2PAY' ? canPayByCard(order) : canPayOnline(order) && (await cashlyOffered());

/** An order with its newest card page, for customerView */
export type OrderWithPayments = Order & { payments?: CardPage[] };
export const cardPageSelect = {
  provider: true,
  status: true,
  checkoutUrl: true,
  expiresAt: true,
  amountPiasters: true,
} as const;
type CardPage = Pick<PaymentAttempt, keyof typeof cardPageSelect>;
export const latestCardPage = {
  payments: { orderBy: { createdAt: 'desc' as const }, take: 1, select: cardPageSelect },
};

/** Where the order is paid, from whichever provider was chosen last */
export function payState(o: OrderWithPayments) {
  const waiting = o.status === 'PENDING_PAYMENT';
  if (o.paymentProvider !== 'JUST2PAY') {
    return {
      paymentUrl: waiting ? o.paymentUrl : null,
      paymentAmount: o.paymentAmount?.toString() ?? null,
      /** Its payment page was refused, cancelled or ran out (checkUnpaidInvoices drops the link then) */
      paymentFailed: waiting && o.paymentInvoiceId !== null && o.paymentUrl === null,
    };
  }
  const page = o.payments?.[0];
  const open = page && ['OPEN', 'PROCESSING'].includes(page.status) && page.expiresAt > new Date();
  return {
    paymentUrl: waiting && open ? page.checkoutUrl : null,
    paymentAmount: page ? (page.amountPiasters / 100).toString() : null,
    paymentFailed: waiting && page !== undefined && !open && page.status !== 'CREATING',
  };
}

/**
 * Opens the payment page of the chosen provider. A provider that fails leaves the order unpaid without a link: the
 * customer asks again (payLink). Refusals (off sale, price changed) are thrown.
 */
export async function openPayment(
  order: Order,
  provider: PaymentProvider,
  { justQuoted = false } = {},
): Promise<OrderWithPayments> {
  if (provider === 'CASHLY') return createPayment(order, { justQuoted });
  if (order.status !== 'PENDING_PAYMENT' || !(await canPayByCard(order))) return order;
  try {
    const page = await openCardPage(order, { justQuoted });
    return { ...order, paymentProvider: 'JUST2PAY', payments: [page] };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const message = (err as Error).message;
    logger.error(
      {
        orderId: order.id,
        err: message,
        ...(err instanceof Just2PayError && { retryAfterS: err.retryAfterS }),
      },
      'Just2Pay payment page failed',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.invoice_failed',
      level: 'ERROR',
      message: `Just2Pay couldn't make the payment page for order #${order.number}: ${message}`,
      target: { type: 'order', id: order.id, label: `#${order.number}` },
    });
    return { ...order, payments: [] };
  }
}

/** The customer's pay link: the open page, or a new one if it ended or never came. `wanted` switches the provider */
export async function payLink(userId: string, orderId: string, wanted?: PaymentProvider) {
  let order = await prisma.order.findFirst({ where: { id: orderId, ...(await ownOrdersWhere(userId)) } });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== 'PENDING_PAYMENT') throw ApiError.conflict('This order is not waiting for payment');
  const before = order.paymentProvider ?? 'CASHLY';
  const provider = wanted ?? before;
  if (!(await canPayWith(provider, order))) throw unavailable();

  if (provider === 'CASHLY') {
    if (before === 'JUST2PAY') {
      // Never two open pages to pay: the card page ends first, and may turn out to be paid
      if (await closeOpenCardPage(order.id)) throw ApiError.conflict('This order is not waiting for payment');
      await prisma.order.updateMany({
        where: { id: order.id, status: 'PENDING_PAYMENT' },
        data: { paymentProvider: 'CASHLY' },
      });
    }
    if (order.paymentUrl && !(await pageStillOpen(order.paymentInvoiceId))) {
      // Only the page just checked: a parallel request may have put a new one in its place already
      await prisma.order.updateMany({
        where: { id: order.id, paymentInvoiceId: order.paymentInvoiceId },
        data: { paymentUrl: null },
      });
    }
    order = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
  }
  const { paymentUrl, paymentAmount } = payState(await openPayment(order, provider));
  if (!paymentUrl) throw new ApiError(502, "The payment page couldn't be opened. Try again in a minute.");
  return { paymentUrl, amount: paymentAmount };
}
