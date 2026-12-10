import type { CheckoutSession, Prisma } from '@prisma/client';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { hashPassword, verifyPassword } from '../../lib/password';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { assertNewCustomer, egyptZoneId, issueTokens, useSignUpCode } from '../auth/auth.service';
import { createPaidOrder, orderDraft } from '../orders/orders.service';
import { cashlyConfigured, cashlySandbox, type WebhookEvent } from '../payments/cashly';
import {
  newPaymentPage,
  pageStillOpen,
  payableAmount,
  PAYMENT_METHOD,
  canPayOnline,
} from '../payments/payments.service';
import { publicUserSelect } from '../users/users.service';
import type { RegisterOrderBody } from './checkout.schema';

/**
 * Guest checkout (like Acwady's checkout/register-order): sign-up details and the order in one request.
 *
 * Nothing is saved as an account or an order until the money arrives. The request is checked (details free, SMS
 * code when the store asks for one, the order itself), priced, and kept as a checkout session with its payment
 * page. When the payment comes in (webhook or status check), the account and the paid order are made from it and
 * its personal details are wiped. Never paid: the session is deleted when it expires, a day later, and the
 * person can check out again as if nothing happened.
 *
 * In test mode there is no payment page: the checkout is paid at once and the answer signs them in.
 */

/** Unpaid for this long, a checkout is deleted (its payment page stops counting too) */
const CHECKOUT_TTL_MS = 24 * 60 * 60 * 1000;
/** Open (unpaid) checkouts one email or phone may have at once, like a customer's unpaid orders */
const MAX_OPEN = 5;

type CheckoutView = {
  checkoutId: string;
  status: 'PENDING_PAYMENT' | 'PAID';
  paymentUrl: string | null;
  amount: string | null;
  totalPrice: string;
  currency: string;
  expiresAt: Date;
  /** Once paid: the order to follow after logging in */
  order: { id: string; number: number } | null;
};

async function view(s: CheckoutSession): Promise<CheckoutView> {
  const order = s.orderId
    ? await prisma.order.findUnique({ where: { id: s.orderId }, select: { id: true, number: true } })
    : null;
  return {
    checkoutId: s.id,
    status: s.paidAt ? 'PAID' : 'PENDING_PAYMENT',
    paymentUrl: s.paidAt ? null : s.paymentUrl,
    amount: s.paymentAmount?.toString() ?? null,
    totalPrice: s.totalPrice.toString(),
    currency: s.currency,
    expiresAt: s.expiresAt,
    order,
  };
}

/** The payment page for a checkout; kept, so asking again returns the same one (a new one once it expired) */
async function withPaymentPage(s: CheckoutSession) {
  if (s.paidAt) return s;
  if (s.paymentUrl) {
    if (await pageStillOpen(s.paymentInvoiceId)) return s;
    s = await prisma.checkoutSession.update({ where: { id: s.id }, data: { paymentUrl: null } });
  }
  const amount = payableAmount(s.totalPrice);
  try {
    const page = await newPaymentPage({ kind: 'checkout', id: s.id }, amount);
    return await prisma.checkoutSession.update({
      where: { id: s.id },
      data: { paymentInvoiceId: page.token, paymentUrl: page.payUrl, paymentAmount: amount },
    });
  } catch (err) {
    logger.error(
      { checkoutId: s.id, err: (err as Error).message },
      'Cashly payment page failed (guest checkout)',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.invoice_failed',
      level: 'ERROR',
      message: `Cashly couldn't make the payment page for a guest checkout: ${(err as Error).message}`,
    });
    // Kept: the same request again (same Idempotency-Key) tries for a page again, without a new SMS code
    throw new ApiError(502, "The payment page couldn't be opened. Try again in a minute.");
  }
}

export async function registerOrder(body: RegisterOrderBody, idempotencyKey: string) {
  const { name, email, phone, password, otp, ...orderRequest } = body;

  // The same request again (double click, lost answer): the checkout it already made
  const again = await prisma.checkoutSession.findUnique({ where: { idempotencyKey } });
  if (again) return retry(again, email, password);

  await assertNewCustomer(email, phone);
  const zoneId = await egyptZoneId();
  const zone = await prisma.zone.findUniqueOrThrow({
    where: { id: zoneId },
    select: { id: true, currencyCode: true },
  });
  const draft = await orderDraft(zone, orderRequest);
  if (!draft.isTest && !(cashlyConfigured() && draft.currency === 'EGP')) {
    throw new ApiError(503, 'Online payment is not available right now. Try again later');
  }
  const open = await prisma.checkoutSession.count({
    where: { paidAt: null, expiresAt: { gt: new Date() }, OR: [{ email }, { phone }] },
  });
  if (open >= MAX_OPEN) {
    throw ApiError.conflict('You have too many unpaid checkouts. Pay one of them or try again tomorrow');
  }
  // Last, so a refused checkout never uses up the code
  const isPhoneVerified = await useSignUpCode(phone, otp);

  const session = await prisma.checkoutSession.create({
    data: {
      idempotencyKey,
      name,
      email,
      phone,
      passwordHash: await hashPassword(password),
      isPhoneVerified,
      orderDraft: draft as unknown as Prisma.InputJsonValue,
      totalPrice: draft.totalPrice,
      currency: draft.currency,
      expiresAt: new Date(Date.now() + CHECKOUT_TTL_MS),
    },
  });

  // Test mode skips paying, unless Cashly runs on its sandbox: then the test order goes through its page (as orders do)
  if (draft.isTest && !canPayOnline(draft)) {
    const done = await completeCheckout(session.id, { paymentMethod: 'TEST' });
    const paid = await prisma.checkoutSession.findUniqueOrThrow({ where: { id: session.id } });
    return { ...(await view(paid)), ...(done && { user: done.user, ...(await issueTokens(done.user)) }) };
  }
  return view(await withPaymentPage(session));
}

/** A retried request: only by the same person (email + password), never a way to look at someone's checkout */
async function retry(s: CheckoutSession, email: string, password: string) {
  const reused = ApiError.conflict('This Idempotency-Key was already used. Send a new one');
  if (s.email !== email) throw reused;
  if (s.passwordHash) {
    if (!(await verifyPassword(password, s.passwordHash))) throw reused;
    return view(await withPaymentPage(s));
  }
  // Paid: the details were wiped, the account has the password now
  const user = await prisma.user.findUnique({
    where: { email },
    select: { ...publicUserSelect, password: true },
  });
  if (!user || !(await verifyPassword(password, user.password))) throw reused;
  return view(s);
}

/** For the page the payment returns to: paid yet? Shows no personal details */
export async function status(id: string) {
  const s = await prisma.checkoutSession.findUnique({ where: { id } });
  if (!s || (!s.paidAt && s.expiresAt < new Date())) throw ApiError.notFound('Checkout not found or expired');
  // Cashly's page lasts 30 minutes, the checkout a day: one the status check found expired is replaced
  if (!s.paidAt && !s.paymentUrl && s.paymentInvoiceId) return view(await withPaymentPage(s));
  return view(s);
}

/**
 * The money arrived: the account (unless the email has one by now) and the paid order are made, and the
 * checkout's personal details wiped. Safe to repeat: only the first call does anything.
 * A failure releases the checkout, so the next payment report or status check tries again.
 */
export async function completeCheckout(
  id: string,
  payment: { paymentMethod: string; paymentRef?: string | null; sandbox?: boolean },
) {
  const { count } = await prisma.checkoutSession.updateMany({
    where: { id, paidAt: null },
    data: { paidAt: new Date() },
  });
  if (count === 0) return null;
  const s = await prisma.checkoutSession.findUniqueOrThrow({ where: { id } });
  const saved = s.orderDraft as unknown as Omit<Prisma.OrderUncheckedCreateInput, 'userId'>;
  // A simulated (sandbox) payment pays for a test order: never bought from a provider for real
  const draft = payment.sandbox ? { ...saved, isTest: true } : saved;
  try {
    let user = await prisma.user.findUnique({ where: { email: s.email }, select: publicUserSelect });
    if (user) {
      // They signed up some other way while the payment was open: the order goes to that account
      recordActivity({
        area: 'CUSTOMER',
        action: 'checkout.existing_account',
        level: 'WARNING',
        message: `A guest checkout was paid for ${s.email}, which has an account by now: the order was added to it`,
        target: { type: 'user', id: user.id, label: s.email },
      });
    } else {
      const phoneTaken = await prisma.user.findUnique({ where: { phone: s.phone }, select: { id: true } });
      user = await prisma.user.create({
        data: {
          name: s.name,
          email: s.email,
          // Taken by another account meanwhile: saved without one, they can add another
          phone: phoneTaken ? null : s.phone,
          password: s.passwordHash, // already hashed
          zoneId: draft.zoneId,
          isPhoneVerified: !phoneTaken && s.isPhoneVerified,
        },
        select: publicUserSelect,
      });
      recordActivity({
        area: 'CUSTOMER',
        action: 'customer.registered',
        message: `New customer registered at checkout (paid): ${user.email}`,
        actorId: user.id,
        target: { type: 'user', id: user.id, label: user.email },
      });
    }
    const order = await createPaidOrder(user.id, draft, {
      paymentMethod: payment.paymentMethod,
      paymentRef: payment.paymentRef ?? s.paymentInvoiceId,
      paymentInvoiceId: s.paymentInvoiceId,
      paymentAmount: s.paymentAmount?.toString() ?? null,
      idempotencyKey: s.idempotencyKey,
    });
    await prisma.checkoutSession.update({
      where: { id },
      data: { orderId: order.id, passwordHash: '', name: '', phone: '' },
    });
    return { user, order };
  } catch (err) {
    await prisma.checkoutSession.update({ where: { id }, data: { paidAt: null } });
    logger.error(
      { checkoutId: id, err: (err as Error).message },
      'Paid guest checkout could not be completed',
    );
    recordActivity({
      area: 'PAYMENT',
      action: 'checkout.complete_failed',
      level: 'ERROR',
      message: `A paid guest checkout (${s.email}) couldn't be turned into an order yet: ${(err as Error).message}. It is retried on the next payment check.`,
    });
    throw err;
  }
}

/**
 * A Cashly payment for a guest checkout (payments.service sends it here when the page is one of ours).
 * Less than the page asked for is not accepted: logged for an admin.
 */
export async function confirmCheckoutPayment(
  s: CheckoutSession,
  event: WebhookEvent,
  source: 'webhook' | 'check',
) {
  if (s.paidAt) return;
  const expected = Number(s.paymentAmount ?? payableAmount(s.totalPrice));
  if (event.amount !== null && event.amount < expected) {
    logger.warn({ checkoutId: s.id, paid: event.amount, expected }, 'Cashly payment short (guest checkout)');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.short',
      level: 'WARNING',
      message: `Guest checkout (${s.email}): paid ${event.amount} EGP, the page asked ${expected} EGP. Not accepted: check it in Cashly's dashboard (${event.token ?? s.paymentInvoiceId})`,
    });
    return;
  }
  const done = await completeCheckout(s.id, {
    paymentMethod: PAYMENT_METHOD,
    paymentRef: event.token ?? s.paymentInvoiceId,
    sandbox: cashlySandbox(),
  });
  if (done) {
    logger.info({ orderId: done.order.id, source }, 'Guest checkout paid through Cashly');
  }
}

/** Expired checkouts are deleted: unpaid ones were never anything, paid ones already are an order */
export async function cleanupCheckouts() {
  const { count } = await prisma.checkoutSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  if (count > 0) logger.info({ count }, 'Removed expired checkouts');
}
