import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env';
import { isObject, requestJson, str } from '../providers/adapters/utils';

/**
 * Cashly (cashlyeg.me): the customer pays by e-wallet (Vodafone, Etisalat, Orange, WE) or InstaPay straight into
 * our own wallets; Cashly's Android app reads the payment SMS and tells us through a signed webhook.
 * Reference: https://cashlyeg.me/docs (developers section) and https://cashlyeg.me/llms.txt
 *
 *   POST /api/v1/intention                {amount_egp, merchant_order_id, redirection_url, notification_url, …}
 *                                         → {client_secret: "ps_…", checkout_url, session: {status, …}}
 *   GET  /api/v1/intention/:clientSecret  → the same, with the session's current status
 *   Webhook: POST notification_url, JSON {event: "payment.confirmed" | …, data: {merchantOrderId, …}}
 *            X-Cashly-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>", keyed with the webhook secret>
 *
 * A payment page lasts 30 minutes; an expired one is replaced by a new one (payments.service).
 * Wallet payments are matched by the sender's number, InstaPay ones by a few unique piasters Cashly adds,
 * so two customers paying the same amount at once never get mixed up.
 * The keys only travel in request headers, never logged.
 */

const NAME = 'cashly';

export const cashlyConfigured = () => Boolean(env.CASHLY_SECRET_KEY && env.CASHLY_WEBHOOK_SECRET);

/**
 * A sandbox key (sk_test_…): its payments are simulated, so what they pay for is a test order, delivered by the
 * providers' test modes and never bought for real. Production refuses a sandbox key (config/env).
 */
export const cashlySandbox = () => Boolean(env.CASHLY_SECRET_KEY?.startsWith('sk_test_'));

const base = () => env.CASHLY_BASE_URL.replace(/\/+$/, '');
const auth = () => ({ Authorization: `Token ${env.CASHLY_SECRET_KEY ?? ''}` });

/** What a payment page is for: kept in merchant_order_id, so a payment always finds its way back */
export type PaymentFor = { kind: 'order' | 'checkout'; id: string };
const PREFIX = { order: 'o_', checkout: 'c_' } as const;
export const merchantOrderId = (p: PaymentFor) => `${PREFIX[p.kind]}${p.id}`;
function paymentFor(value: string | null): PaymentFor | null {
  if (value?.startsWith(PREFIX.order)) return { kind: 'order', id: value.slice(PREFIX.order.length) };
  if (value?.startsWith(PREFIX.checkout))
    return { kind: 'checkout', id: value.slice(PREFIX.checkout.length) };
  return null;
}

export type PaymentStatus = 'paid' | 'unpaid' | 'cancelled' | 'unknown';

/** PENDING / PENDING_REVIEW (a receipt waits for us in Cashly's dashboard) / CONFIRMED / REJECTED / EXPIRED */
export function paymentStatus(value: unknown): PaymentStatus {
  const s = String(value ?? '')
    .trim()
    .toUpperCase();
  if (s === 'CONFIRMED' || s === 'PAID') return 'paid';
  if (s === 'PENDING' || s === 'PENDING_REVIEW') return 'unpaid';
  if (s === 'REJECTED' || s === 'EXPIRED' || s === 'CANCELLED' || s === 'CANCELED') return 'cancelled';
  return 'unknown';
}

/** The session object, wherever the answer keeps it ({session}, {data}, {intention_detail} or the body itself) */
function sessionOf(body: unknown): Record<string, unknown> {
  if (!isObject(body)) return {};
  for (const key of ['session', 'data']) {
    const inner = body[key];
    if (isObject(inner)) return inner;
  }
  return body;
}

/** The amount paid in pounds: piaster fields (÷100) first, the ones that say what arrived before what was asked */
function amountOf(o: Record<string, unknown>): number | null {
  for (const key of [
    'receivedAmountPiasters',
    'paidAmountPiasters',
    'amountPiasters',
    'expectedAmountPiasters',
    'amount_cents',
  ]) {
    const v = Number(o[key]);
    if (o[key] !== undefined && o[key] !== null && Number.isFinite(v)) return v / 100;
  }
  const egp = Number(o.amount_egp ?? o.amountEgp);
  return Number.isFinite(egp) && (o.amount_egp ?? o.amountEgp) !== undefined ? egp : null;
}

export async function createPaymentPage(input: {
  amount: number;
  for: PaymentFor;
  returnUrl: string;
  /** Left out when we have no public https address (local development): the status check finds the payment */
  notificationUrl: string | null;
}): Promise<{ token: string; payUrl: string }> {
  const body = await requestJson(NAME, `${base()}/api/v1/intention`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...auth(),
      // A retry (busy answer) never makes a second page for the same thing
      'Idempotency-Key': `${merchantOrderId(input.for)}-${input.amount}-${Math.floor(Date.now() / 60_000)}`,
    },
    body: JSON.stringify({
      amount_egp: input.amount,
      currency: 'EGP',
      merchant_order_id: merchantOrderId(input.for),
      redirection_url: input.returnUrl,
      cancel_url: input.returnUrl,
      ...(input.notificationUrl && { notification_url: input.notificationUrl }),
    }),
  });
  const session = sessionOf(body);
  const top = isObject(body) ? body : {};
  const token = str(top.client_secret, session.sessionToken, session.client_secret);
  const payUrl = str(top.checkout_url, session.checkoutUrl, session.checkout_url);
  if (!token || !payUrl) throw new Error('Cashly answered without a payment page');
  return { token, payUrl };
}

export async function getPayment(token: string): Promise<{ status: PaymentStatus; amount: number | null }> {
  const body = await requestJson(NAME, `${base()}/api/v1/intention/${encodeURIComponent(token)}`, {
    headers: auth(),
  });
  const session = sessionOf(body);
  const detail = isObject(body) && isObject(body.intention_detail) ? body.intention_detail : {};
  return { status: paymentStatus(session.status ?? detail.status), amount: amountOf(session) };
}

/** Older than this (or from the future), a signed webhook is refused: a replayed copy can't be reused */
const SIGNATURE_WINDOW_S = 300;

/** True when Cashly signed this exact body, within the last 5 minutes. Compared in constant time. */
export function signatureValid(rawBody: Buffer, header: string | undefined, nowMs = Date.now()): boolean {
  if (!env.CASHLY_WEBHOOK_SECRET || !header) return false;
  const parts = new Map(
    header.split(',').map((pair) => {
      const [k, ...v] = pair.trim().split('=');
      return [k, v.join('=')] as const;
    }),
  );
  const t = Number(parts.get('t'));
  const v1 = (parts.get('v1') ?? '').toLowerCase();
  if (!Number.isInteger(t) || Math.abs(Math.floor(nowMs / 1000) - t) > SIGNATURE_WINDOW_S) return false;
  if (!/^[0-9a-f]{64}$/.test(v1)) return false;
  const expected = createHmac('sha256', env.CASHLY_WEBHOOK_SECRET).update(`${t}.`).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(v1, 'hex'));
}

export type WebhookEvent = {
  /** The payment page's client secret (ps_…), when the event carries it */
  token: string | null;
  /** The order or checkout it was made for (our merchant_order_id) */
  for: PaymentFor | null;
  amount: number | null;
  status: PaymentStatus;
};

const EVENT_STATUS: Record<string, PaymentStatus> = {
  'payment.confirmed': 'paid',
  'payment.pending_review': 'unpaid',
  'payment.rejected': 'cancelled',
  'payment.expired': 'cancelled',
};

export function parseWebhook(body: unknown, eventHeader?: string): WebhookEvent {
  const data = sessionOf(body);
  const event = String((isObject(body) ? body.event : undefined) ?? eventHeader ?? '').toLowerCase();
  // The event name decides; a status field only when the event is one we don't know
  const status = EVENT_STATUS[event] ?? paymentStatus(data.status);
  return {
    token: str(data.sessionToken, data.client_secret, data.clientSecret) ?? null,
    for: paymentFor(str(data.merchantOrderId, data.merchant_order_id)),
    amount: amountOf(data),
    status,
  };
}
