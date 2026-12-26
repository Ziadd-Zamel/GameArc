import { isCustomer } from '../../config/roles';
import type { CheckoutSession, Order, Prisma, Role } from '@prisma/client';
import { recordActivity } from '../../lib/activity';
import { logger } from '../../lib/logger';
import { hashPassword, verifyPassword } from '../../lib/password';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import {
  assertNewCustomer,
  authUser,
  egyptZoneId,
  isUniqueViolation,
  rethrowAccountExists,
  checkSignUpSms,
} from '../auth/auth.service';
import { checkSignupCode, spendSignupCode } from '../auth/signup-codes.service';
import { spendOtp } from '../auth/otp.service';
import { issueTokens, startSession } from '../auth/sessions.service';
import { logOrder } from '../orders/orders.activity';
import { discountForOrder } from '../discounts/discounts.pricing';
import { assertDoubleFree } from '../orders/orders.double';
import { createPaidOrder, customerView, discountText, markPaid, orderDraft } from '../orders/orders.service';
import { cashlySandbox, type ProviderPayment, type WebhookEvent } from '../payments/cashly';
import {
  type OrderWithPayments,
  canPayWith,
  chosenProvider,
  openPayment,
  payState,
} from '../payments/payment-choice';
import { expectedPiasters, PAYMENT_METHOD, verifyPayment } from '../payments/payments.service';
import { publicUserSelect } from '../users/users.service';
import type { CheckoutBody } from './checkout.schema';

/**
 * Checkout for a new customer, in one request: the account details and the order.
 *
 * Every order belongs to an account, but this feels like guest checkout: the account is created here and signed
 * in at once (access + refresh token in the answer), with no separate sign-up page, no email check first and no
 * second login. The frontend stores the session first, then sends the customer to the payment page.
 *
 *   1. Everything is checked before anything is saved: email/phone free, store open, package on sale in Egypt,
 *      its fields, stock, the SMS code when the store asks for one. The price is calculated here, never sent.
 *   2. One transaction makes the account and its order (waiting for payment), tagged with the Idempotency-Key.
 *   3. Outside the transaction: the session and its tokens, the verification email (background), the payment page.
 *   4. The payment page failing keeps the account, the session and the order: the answer says so
 *      (payment.status UNAVAILABLE) and the customer tries again with POST /orders/me/{id}/pay.
 *
 * An email or phone that already has an account: 409 ACCOUNT_EXISTS (nothing made, nothing overwritten), the
 * frontend logs in inline (or recovers the account by email code) and places the order signed in (POST /orders).
 */

type PaymentView = {
  /** READY: go to paymentUrl. PAID: nothing to pay (test mode). UNAVAILABLE: the page failed, retry with retryPath */
  status: 'READY' | 'PAID' | 'UNAVAILABLE';
  paymentUrl: string | null;
  amount: string | null;
  retryPath: string | null;
};

function paymentView(order: OrderWithPayments): PaymentView {
  if (order.paidAt || order.status !== 'PENDING_PAYMENT') {
    return { status: 'PAID', paymentUrl: null, amount: null, retryPath: null };
  }
  const { paymentUrl, paymentAmount } = payState(order);
  if (paymentUrl) return { status: 'READY', paymentUrl, amount: paymentAmount, retryPath: null };
  return {
    status: 'UNAVAILABLE',
    paymentUrl: null,
    amount: null,
    retryPath: `/api/v1/orders/me/${order.id}/pay`,
  };
}

/** Pays at once in test mode (unless its provider runs on a sandbox), else opens the payment page */
async function startPayment(order: Order, justQuoted: boolean): Promise<OrderWithPayments> {
  const provider = order.paymentProvider ?? 'CASHLY';
  if (order.isTest && !(await canPayWith(provider, order)))
    return markPaid(order.id, { paymentMethod: 'TEST' });
  return openPayment(order, provider, { justQuoted });
}

async function answer(
  order: Order,
  user: { id: string; role: Role },
  tokens: object,
  { justQuoted = false } = {},
) {
  const withPayment =
    order.status === 'PENDING_PAYMENT' && !order.paymentUrl ? await startPayment(order, justQuoted) : order;
  const full = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: publicUserSelect });
  return {
    user: authUser(full),
    ...tokens,
    order: customerView(withPayment),
    payment: paymentView(withPayment),
  };
}

export async function checkout(body: CheckoutBody, idempotencyKey: string) {
  const { name, email, phone, password, emailCode, otp, paymentProvider: wanted, ...orderRequest } = body;

  // The same request again (double click, lost answer, a parallel copy): the order it already made
  const again = await findByKey(idempotencyKey);
  if (again) return replay(again, email, password);

  const paymentProvider = await chosenProvider(wanted);
  await assertNewCustomer(email, phone);
  const zoneId = await egyptZoneId();
  const zone = await prisma.zone.findUniqueOrThrow({
    where: { id: zoneId },
    select: { id: true, currencyCode: true },
  });
  const { draft, basis } = await orderDraft(zone, orderRequest);
  if (draft.deliverTimes > 1 && orderRequest.quantity > 1)
    throw ApiError.badRequest('A double top-up is one per order');
  if (!draft.isTest && !(await canPayWith(paymentProvider, draft))) {
    throw new ApiError(503, 'Online payment is not available right now. Try again later');
  }
  // Last checks. The email and SMS codes are spent inside the transaction, after the inserts: a parallel copy of this
  // request fails on the account's unique email first and is answered as a replay, never with a spent code
  const signupCode = await checkSignupCode(email, emailCode);
  const smsCode = await checkSignUpSms(phone, otp);
  const passwordHash = await hashPassword(password);

  let created: { user: { id: string; email: string; role: Role }; order: Order };
  try {
    // No outside calls in here: the transaction holds only the two inserts, the discount and spending the codes
    created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          phone,
          password: passwordHash,
          zoneId,
          isPhoneVerified: smsCode !== null,
          emailVerifiedAt: new Date(),
        },
        select: { id: true, email: true, role: true },
      });
      const buyer = { userId: user.id, isCustomer: true };
      await assertDoubleFree(tx, basis, buyer);
      const discount = await discountForOrder(tx, basis, buyer, orderRequest);
      const order = await tx.order.create({
        data: {
          ...draft,
          ...discount,
          userId: user.id,
          paymentProvider,
          idempotencyKey,
          ...(orderRequest.tracking && { tracking: orderRequest.tracking }),
        },
      });
      await spendSignupCode(signupCode, tx);
      if (smsCode) await spendOtp(smsCode, tx);
      return { user, order };
    });
  } catch (err) {
    // A parallel copy of this request won the race: answer as its replay. Else the email/phone was just taken
    if (isUniqueViolation(err)) {
      const won = await findByKey(idempotencyKey);
      if (won) return replay(won, email, password);
    }
    return rethrowAccountExists(err);
  }
  const { user, order } = created;
  recordActivity({
    area: 'CUSTOMER',
    action: 'customer.registered',
    message: `New customer registered at checkout: ${user.email}`,
    actorId: user.id,
    target: { type: 'user', id: user.id, label: user.email },
  });
  logger.info({ orderId: order.id, number: order.number, isTest: order.isTest }, 'Order placed at checkout');
  logOrder(
    order,
    'order.placed',
    `Order #${order.number} placed at checkout: ${order.productNameEn} – ${order.packageNameEn} × ${order.quantity} (${order.totalPrice} ${order.currency}${discountText(order)})${order.isTest ? ' [test]' : ''}`,
  );

  const { accessToken, refreshToken } = await startSession(user);
  return answer(order, user, { accessToken, refreshToken }, { justQuoted: true });
}

const findByKey = (idempotencyKey: string) =>
  prisma.order.findUnique({
    where: { idempotencyKey },
    include: { user: { select: { id: true, email: true, role: true, isActive: true, password: true } } },
  });

/**
 * A repeated checkout request: answered with the same order only to the same person (same email and password),
 * so a key can never be used to look at or sign in to someone else's order. Signs in again (a new session).
 */
async function replay(
  found: NonNullable<Awaited<ReturnType<typeof findByKey>>>,
  email: string,
  password: string,
) {
  const reused = ApiError.conflict('This Idempotency-Key was already used. Send a new one');
  const { user, ...order } = found;
  // Customers only, like the store's login: a staff account is never signed in through the store
  if (!isCustomer(user) || user.email !== email || !(await verifyPassword(password, user.password))) {
    throw reused;
  }
  if (!user.isActive) throw ApiError.forbidden('Account is disabled');
  return answer(order, user, await issueTokens(user));
}

// ── Legacy guest checkouts ────────────────────────────────────────────────
// Before accounts were made at checkout, a checkout_sessions row kept the details until the payment came in.
// No new ones are made; any still open when this version is deployed are completed here when paid.

/**
 * The money of a legacy checkout arrived: its account and paid order are made. Safe to repeat: only the first
 * call does anything. A failure releases it, so the next payment report or status check tries again.
 * The order is never added to an account that has this email by now: a matching email is not proof that the
 * account's holder is the person who paid (that is how a guest order could be taken over). Such a payment waits
 * for support.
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
  const draft = payment.sandbox ? { ...saved, isTest: true } : saved;
  try {
    const taken = await prisma.user.findUnique({ where: { email: s.email }, select: { id: true } });
    if (taken) {
      // Kept paid and unattached (paidAt stops any retry): support refunds it or attaches it after proof
      recordActivity({
        area: 'PAYMENT',
        action: 'checkout.held',
        level: 'ERROR',
        message: `A paid guest checkout (${s.email}, ${s.paymentInvoiceId ?? 'no invoice'}) was not added to the account that has this email by now: an email match is not proof of ownership. Refund it, or attach it after checking with the customer`,
        target: { type: 'user', id: taken.id, label: s.email },
      });
      return null;
    }
    const phoneTaken = await prisma.user.findUnique({ where: { phone: s.phone }, select: { id: true } });
    const user = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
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
    const order = await createPaidOrder(user.id, draft, {
      paymentMethod: payment.paymentMethod,
      paymentRef: payment.paymentRef ?? s.paymentInvoiceId,
      paymentInvoiceId: s.paymentInvoiceId,
      paymentAmount: s.paymentAmount?.toString() ?? null,
      idempotencyKey: s.idempotencyKey,
    });
    await prisma.checkoutSession.update({
      where: { id },
      // The order holds the account details now: the checkout's copy of a game password goes
      data: {
        orderId: order.id,
        passwordHash: '',
        name: '',
        phone: '',
        orderDraft: { ...saved, checkoutData: withoutPassword(saved.checkoutData) } as Prisma.InputJsonValue,
      },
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

/** A Cashly payment for a legacy checkout: verified with Cashly exactly like an order's (verifyPayment) */
export async function confirmCheckoutPayment(
  s: CheckoutSession,
  event: WebhookEvent,
  source: 'webhook' | 'check',
  fetched?: ProviderPayment,
) {
  if (s.paidAt) return;
  const verified = await verifyPayment(
    {
      for: { kind: 'checkout', id: s.id },
      invoiceId: s.paymentInvoiceId,
      expectedPiasters: expectedPiasters(s.paymentAmount, s.totalPrice),
      currency: s.currency,
      invoiceCurrency: s.paymentCurrency,
    },
    event,
    fetched,
  );
  if (!verified.ok) {
    if (verified.status === 'unpaid') return;
    logger.warn({ checkoutId: s.id, source }, 'Cashly payment not accepted (guest checkout)');
    recordActivity({
      area: 'PAYMENT',
      action: 'payment.not_verified',
      level: 'WARNING',
      message: `Guest checkout (${s.email}): payment not accepted: ${verified.reason} (${s.paymentInvoiceId ?? '-'})`,
    });
    return;
  }
  const done = await completeCheckout(s.id, {
    paymentMethod: PAYMENT_METHOD,
    paymentRef: verified.token,
    sandbox: cashlySandbox(),
  });
  if (done) logger.info({ orderId: done.order.id, source }, 'Guest checkout paid through Cashly');
}

/**
 * Expired checkouts are deleted: unpaid ones were never anything, paid ones already are an order. A paid one
 * held for support (no order) is kept.
 */
function withoutPassword(data: unknown) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
  const { PASSWORD: _gone, ...rest } = data as Record<string, unknown>;
  return rest;
}

export async function cleanupCheckouts() {
  const { count } = await prisma.checkoutSession.deleteMany({
    where: { expiresAt: { lt: new Date() }, OR: [{ paidAt: null }, { orderId: { not: null } }] },
  });
  if (count > 0) logger.info({ count }, 'Removed expired checkouts');
}
