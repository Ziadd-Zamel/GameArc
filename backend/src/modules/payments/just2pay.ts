import { env } from '../../config/env';
import { logger } from '../../lib/logger';
import { isObject, pickArray, str } from '../providers/adapters/utils';
import { timestampedSignatureValid } from './signature';

/**
 * Just2Pay (ecomm.j2p.me): the customer pays by card on its hosted page. Only its test provider exists for now:
 * every payment is simulated, so it runs on test keys only and never where real purchases are possible.
 * Reference: https://ecomm.j2p.me/user/hosted-checkout/docs (behind the merchant login)
 *
 *   POST /api/v1/checkout/sessions             {amount (piastres), currency, merchant_reference, success_url, …}
 *   GET  /api/v1/checkout/sessions/{id}        the authoritative answer: every payment is checked here
 *   POST /api/v1/checkout/sessions/{id}/expire
 *   GET  /api/v1/payments[/{id}], /api/v1/payment-methods
 *   Webhook: {event_id, type, livemode, simulated, data}, signed in Just2Pay-Signature (see signature.ts)
 *
 * The reference shows no sample of a session or payment answer. Fields are therefore read by their documented names,
 * and one that is missing or unclear never counts in the customer's favour: the payment just isn't accepted.
 */

/** Real purchases are impossible here: a computer, or the development deployment (it sets CASHLY_SANDBOX) */
const sandboxServer = () => env.NODE_ENV !== 'production' || env.CASHLY_SANDBOX;

export const just2payConfigured = () =>
  env.JUST2PAY_ENABLED &&
  env.JUST2PAY_SANDBOX &&
  sandboxServer() &&
  Boolean(env.JUST2PAY_API_KEY?.startsWith('j2p_test_') && env.JUST2PAY_WEBHOOK_SECRET);

/** What Just2Pay takes in one payment, in piastres */
export const MIN_PIASTERS = 100;
export const MAX_PIASTERS = 100_000_000;

export class Just2PayError extends Error {
  constructor(
    /** Their `error` code, or ours: network, rate_limited, bad_answer */
    readonly code: string,
    readonly status: number,
    message: string,
    readonly retryAfterS = 0,
  ) {
    super(message);
    this.name = 'Just2PayError';
  }
  /** Refused for good: the same request would be refused again. Anything else may have gone through */
  get final() {
    // A 409 may only mean the first of two equal requests is still being answered
    if (this.status === 409) return this.code === 'idempotency_conflict';
    return this.status >= 400 && this.status < 500 && ![408, 425, 429].includes(this.status);
  }
}

// 60 requests a minute for the key. Background checks leave a third of it to customers opening their page
const PER_MINUTE = 60;
const BACKGROUND_PER_MINUTE = 40;
const TIMEOUT_MS = 8_000;
const DEFAULT_RETRY_AFTER_S = 10;
/** A customer waits this long at most for a busy Just2Pay; longer, they are asked to try again */
const MAX_WAIT_S = 4;
let sent: number[] = [];
let blockedUntil = 0;

/** For tests: forgets earlier requests */
export function resetJust2PayLimits() {
  sent = [];
  blockedUntil = 0;
}

function takeSlot(background: boolean) {
  const now = Date.now();
  sent = sent.filter((at) => now - at < 60_000);
  const wait =
    blockedUntil > now
      ? blockedUntil - now
      : sent.length >= (background ? BACKGROUND_PER_MINUTE : PER_MINUTE)
        ? 60_000 - (now - sent[0]!)
        : 0;
  if (wait > 0)
    throw new Just2PayError('rate_limited', 429, 'Too many requests to Just2Pay', Math.ceil(wait / 1000));
  sent.push(now);
}

type CallOptions = { body?: string; idempotencyKey?: string; background?: boolean };

async function call(method: 'GET' | 'POST', path: string, opts: CallOptions = {}): Promise<unknown> {
  takeSlot(opts.background ?? false);
  let res: Response;
  let text: string;
  try {
    res = await fetch(`${env.JUST2PAY_API_URL.replace(/\/+$/, '')}/api/v1${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${env.JUST2PAY_API_KEY ?? ''}`,
        ...(opts.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(opts.idempotencyKey && { 'Idempotency-Key': opts.idempotencyKey }),
      },
      body: opts.body,
      // The key is never carried on to another address
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    text = await res.text();
  } catch {
    throw new Just2PayError('network', 0, "Just2Pay couldn't be reached");
  }
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    // An error page: the status says enough
  }
  if (res.ok) return body;
  const code = (isObject(body) && str(body.error)) || `http_${res.status}`;
  const requestId = res.headers.get('just2pay-request-id') ?? (isObject(body) ? str(body.request_id) : null);
  let retryAfterS = 0;
  if (res.status === 429) {
    const asked = Number(res.headers.get('retry-after'));
    retryAfterS =
      Number.isFinite(asked) && asked > 0 ? Math.min(Math.ceil(asked), 300) : DEFAULT_RETRY_AFTER_S;
    blockedUntil = Date.now() + retryAfterS * 1000;
  }
  logger.warn(
    { status: res.status, code, requestId, path: path.split('/')[1] },
    'Just2Pay refused a request',
  );
  throw new Just2PayError(code, res.status, `Just2Pay: ${res.status} ${code}`, retryAfterS);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type SessionStatus = 'open' | 'processing' | 'paid' | 'failed' | 'expired' | 'unknown';
export type Just2PaySession = {
  id: string | null;
  status: SessionStatus;
  checkoutUrl: string | null;
  amountPiasters: number | null;
  currency: string | null;
  merchantReference: string | null;
  livemode: boolean | null;
  simulated: boolean | null;
  reason: string | null;
};

const STATUS: Record<string, SessionStatus> = {
  // The names its dashboard shows; the others are likely spellings of the same
  requires_payment: 'open',
  open: 'open',
  created: 'open',
  pending: 'open',
  processing: 'processing',
  under_review: 'processing',
  succeeded: 'paid',
  success: 'paid',
  paid: 'paid',
  failed: 'failed',
  declined: 'failed',
  cancelled: 'failed',
  canceled: 'failed',
  expired: 'expired',
};

/** The object itself, or inside the one wrapper an API may put around it */
function unwrap(body: unknown, keys: string[]): Record<string, unknown> {
  if (!isObject(body)) return {};
  if (body.id !== undefined) return body;
  for (const key of keys) if (isObject(body[key])) return body[key];
  return body;
}

const flag = (v: unknown) => (typeof v === 'boolean' ? v : null);
/** Money is a whole number of piastres: a decimal or a text is not guessed at */
const piasters = (v: unknown) => (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null);

function facts(o: Record<string, unknown>) {
  const status = STATUS[(str(o.status) ?? '').toLowerCase()] ?? 'unknown';
  return {
    id: str(o.id),
    status,
    amountPiasters: piasters(o.amount),
    currency: str(o.currency)?.toUpperCase() ?? null,
    merchantReference: str(o.merchant_reference),
    livemode: flag(o.livemode),
    simulated: flag(o.simulated),
    reason: str(o.reason, o.failure_reason, o.failure_code)?.slice(0, 100) ?? null,
  };
}

/** Only https, and only on Just2Pay's own domain: the customer is sent there */
function safeCheckoutUrl(value: string | null) {
  if (!value || value.length > 1000) return null;
  try {
    const url = new URL(value);
    const domain = new URL(env.JUST2PAY_API_URL).hostname.split('.').slice(-2).join('.');
    const ours = url.hostname === domain || url.hostname.endsWith(`.${domain}`);
    if (url.protocol === 'https:' && !url.username && ours) return url.href;
    logger.error({ host: url.hostname }, 'Just2Pay gave a payment page on an unexpected address: not used');
  } catch {
    // Not an address
  }
  return null;
}

function toSession(body: unknown): Just2PaySession {
  const o = unwrap(body, ['data', 'session', 'checkout_session']);
  const session = { ...facts(o), checkoutUrl: safeCheckoutUrl(str(o.checkout_url)) };
  // Names only, never values: enough to see what changed in their API
  if (!session.id || session.status === 'unknown')
    logger.error(
      { fields: Object.keys(o).slice(0, 40), status: str(o.status)?.slice(0, 40) },
      'Unexpected Just2Pay session answer',
    );
  return session;
}

/** The exact body to send, kept with the attempt so a retry repeats it byte for byte */
export const sessionBody = (input: {
  amountPiasters: number;
  merchantReference: string;
  description: string;
  returnUrl: string;
  expiresInS: number;
}) =>
  JSON.stringify({
    amount: input.amountPiasters,
    currency: 'EGP',
    merchant_reference: input.merchantReference,
    description: input.description,
    success_url: input.returnUrl,
    cancel_url: input.returnUrl,
    expires_in: input.expiresInS,
  });

/** Safe to repeat: the same key and body always answer with the same session */
export async function createSession(idempotencyKey: string, body: string): Promise<Just2PaySession> {
  for (let attempt = 0; ; attempt++) {
    try {
      return toSession(await call('POST', '/checkout/sessions', { body, idempotencyKey }));
    } catch (err) {
      const wait = err instanceof Just2PayError && err.retryAfterS ? err.retryAfterS : 1;
      if (attempt >= 1 || !(err instanceof Just2PayError) || err.final || wait > MAX_WAIT_S) throw err;
      await sleep(wait * 1000);
    }
  }
}

export const getSession = async (id: string, background = false) =>
  toSession(await call('GET', `/checkout/sessions/${encodeURIComponent(id)}`, { background }));

export const expireSession = (id: string, background = false) =>
  call('POST', `/checkout/sessions/${encodeURIComponent(id)}/expire`, { background });

export type Just2PayPayment = ReturnType<typeof facts> & { sessionId: string | null };
const toPayment = (o: Record<string, unknown>): Just2PayPayment => ({
  ...facts(o),
  sessionId: str(o.session_id, o.checkout_session_id),
});

/** The payments of one session, newest first */
export async function listPayments(sessionId: string, background = false): Promise<Just2PayPayment[]> {
  const query = new URLSearchParams({ session_id: sessionId, limit: '10' });
  return pickArray(await call('GET', `/payments?${query}`, { background }), ['payments', 'items']).map(
    toPayment,
  );
}

export const getPayment = async (id: string, background = false) =>
  toPayment(
    unwrap(await call('GET', `/payments/${encodeURIComponent(id)}`, { background }), ['data', 'payment']),
  );

export type PayWith = 'CARD' | 'WALLET' | 'INSTAPAY';
const PAY_WITH: [PayWith, RegExp][] = [
  ['INSTAPAY', /insta_?pay/],
  ['WALLET', /^(e_?|mobile_?)?wallets?$|vodafone_?cash|orange_?(cash|money)|etisalat_?cash|we_?pay/],
  ['CARD', /^(credit_?|debit_?|bank_?)?cards?$/],
];

/**
 * What a shopper can pay with on its page now, in its own words. Apple Pay and the like are left out: its page groups
 * them under wallets, but they are not what the store calls an e-wallet. Wallets and InstaPay count only when it clearly says
 * yes; a card it lists without saying counts as yes. null when the answer names none of them.
 */
export async function payableWith(): Promise<PayWith[] | null> {
  const methods = pickArray(await call('GET', '/payment-methods'), ['payment_methods', 'methods', 'items']);
  const found = new Map<PayWith, boolean>();
  for (const m of methods) {
    const names = [m.id, m.code, m.method, m.key, m.type].map((v) =>
      str(v)
        ?.toLowerCase()
        .replace(/[\s-]+/g, '_'),
    );
    if (names.some((n) => n && /apple|google|samsung/.test(n))) continue;
    const kind = names.map((n) => n && PAY_WITH.find(([, re]) => re.test(n))?.[0]).find(Boolean);
    if (!kind) continue;
    const said = ['payable', 'available', 'can_pay', 'enabled', 'active'].map((k) => m[k]);
    const on = said.find((v) => typeof v === 'boolean') ?? kind === 'CARD';
    found.set(kind, found.get(kind) === true || on === true);
  }
  if (found.size === 0) return null;
  return (['CARD', 'WALLET', 'INSTAPAY'] as const).filter((k) => found.get(k));
}

export const just2paySignatureValid = (rawBody: Buffer, header: string | undefined, nowMs = Date.now()) =>
  timestampedSignatureValid(rawBody, header, env.JUST2PAY_WEBHOOK_SECRET, nowMs);

export type Just2PayEvent = {
  eventId: string;
  type: string;
  livemode: boolean;
  simulated: boolean;
  /** What finds the payment. Hints only: the payment itself is always read from Just2Pay */
  sessionId: string | null;
  merchantReference: string | null;
};

/** null when it isn't an event as documented */
export function parseEvent(body: unknown): Just2PayEvent | null {
  if (!isObject(body)) return null;
  const eventId = str(body.event_id);
  const type = str(body.type);
  if (!eventId || !/^[\w.-]{1,100}$/.test(eventId) || !type || !/^[\w.]{1,60}$/.test(type)) return null;
  if (typeof body.livemode !== 'boolean' || typeof body.simulated !== 'boolean') return null;
  const data = isObject(body.data) ? body.data : {};
  const inner = [data, data.session, data.checkout_session, data.payment, data.object].filter(isObject);
  const find = (...keys: string[]) => {
    for (const o of inner) {
      const value = str(...keys.map((k) => o[k]));
      if (value && value.length <= 100) return value;
    }
    return null;
  };
  const session = [data.session, data.checkout_session].find(isObject);
  return {
    eventId,
    type,
    livemode: body.livemode,
    simulated: body.simulated,
    sessionId: find('session_id', 'checkout_session_id') ?? str(session?.id, data.id)?.slice(0, 100) ?? null,
    merchantReference: find('merchant_reference')?.slice(0, 64) ?? null,
  };
}
