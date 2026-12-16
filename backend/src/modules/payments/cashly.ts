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
 *   GET  /api/v1/intention/:clientSecret  → the same, with the session's current status (authenticated with the
 *                                         secret key): {client_secret, session: {status, expectedAmountPiasters,
 *                                         merchantOrderId, …}}. The authoritative answer: every payment is checked here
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

/**
 * The mode this server's key works in. Cashly signs test and live webhooks with the same secret, so a signature
 * alone doesn't say which: a webhook or a page of the other mode is never acted on (development's sandbox payments
 * can't touch production, and the other way round)
 */
export const cashlyMode = () => (cashlySandbox() ? 'TEST' : 'LIVE');

const base = () => env.CASHLY_BASE_URL.replace(/\/+$/, '');
const auth = () => ({ Authorization: `Token ${env.CASHLY_SECRET_KEY ?? ''}` });

/** What a payment page is for: kept in merchant_order_id, so a payment always finds its way back */
export type PaymentFor = { kind: 'order' | 'checkout'; id: string };
const PREFIX = { order: 'o_', checkout: 'c_' } as const;
export const merchantOrderId = (p: PaymentFor) => `${PREFIX[p.kind]}${p.id}`;
export function paymentFor(value: string | null): PaymentFor | null {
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

/**
 * The amount in whole piasters (integer: money is never compared as floating point): piaster fields first, the
 * ones that say what arrived before what was asked, else pounds (amount_egp) with at most 2 decimals.
 * null when missing or not an exact amount.
 */
export function amountPiastersOf(o: Record<string, unknown>): number | null {
  for (const key of [
    'receivedAmountPiasters',
    'paidAmountPiasters',
    'amountPiasters',
    'expectedAmountPiasters',
    'amount_cents',
  ]) {
    const v = o[key];
    if (v === undefined || v === null || v === '') continue;
    const n = typeof v === 'number' ? v : /^\d+$/.test(String(v)) ? Number(v) : NaN;
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }
  const egp = o.amount_egp ?? o.amountEgp;
  if (egp === undefined || egp === null) return null;
  const m = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(String(egp).trim());
  return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : null;
}

/** The currency the provider states (ISO code, upper case), or null when it says none */
export function currencyOf(...objects: Record<string, unknown>[]): string | null {
  for (const o of objects) {
    const c = str(o.currency, o.currencyCode, o.currency_code);
    if (c) return c.toUpperCase();
  }
  return null;
}

/** The mode Cashly states (TEST / LIVE), or null when it says none */
export function modeOf(...objects: Record<string, unknown>[]): string | null {
  for (const o of objects) {
    const m = str(o.mode);
    if (m) return m.toUpperCase();
  }
  return null;
}

export async function createPaymentPage(input: {
  amount: number;
  for: PaymentFor;
  returnUrl: string;
  /** Left out when we have no public https address (local development): the status check finds the payment */
  notificationUrl: string | null;
}): Promise<{ token: string; payUrl: string; currency: string }> {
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
  const detail = isObject(top.intention_detail) ? top.intention_detail : {};
  // What Cashly says it took the page in; it refuses any currency it doesn't support, so an accepted page
  // with no currency in the answer is in the one we asked for
  return { token, payUrl, currency: currencyOf(detail, session) ?? 'EGP' };
}

export type ProviderPayment = {
  status: PaymentStatus;
  amountPiasters: number | null;
  currency: string | null;
  /** Our merchant_order_id as Cashly kept it: proves which order or checkout the page was made for */
  merchantOrderId: string | null;
  /** TEST or LIVE, as Cashly states it (null when it doesn't) */
  mode: string | null;
};

/** The authoritative state of a payment page, from Cashly's authenticated API */
export async function getPayment(token: string): Promise<ProviderPayment> {
  const body = await requestJson(NAME, `${base()}/api/v1/intention/${encodeURIComponent(token)}`, {
    headers: auth(),
  });
  const session = sessionOf(body);
  const detail = isObject(body) && isObject(body.intention_detail) ? body.intention_detail : {};
  return {
    status: paymentStatus(session.status ?? detail.status),
    amountPiasters: amountPiastersOf(session),
    currency: currencyOf(session, detail),
    merchantOrderId: str(session.merchantOrderId, session.merchant_order_id, detail.merchant_order_id),
    mode: modeOf(session, detail),
  };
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
  /** What the webhook claims: only a hint, the payment is always checked with getPayment */
  amountPiasters: number | null;
  currency: string | null;
  status: PaymentStatus;
  /** TEST or LIVE, as the webhook states it (null when it doesn't) */
  mode: string | null;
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
    amountPiasters: amountPiastersOf(data),
    currency: currencyOf(data),
    status,
    mode: modeOf(data),
  };
}
