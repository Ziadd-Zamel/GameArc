import { createHmac, randomUUID } from 'node:crypto';
import { vi } from 'vitest';

/**
 * Just2Pay as its reference describes it, in memory: sessions, idempotency, test outcomes, errors and rate limits.
 * Only its address is faked; any other request goes on to the real fetch (which the tests' network block refuses).
 */
export const KEY = 'j2p_test_dummy';
export const SECRET = 'just2pay-test-secret';

type Session = Record<string, unknown> & { id: string; status: string };

export function fakeJust2Pay() {
  const state = {
    sessions: new Map<string, Session>(),
    byKey: new Map<string, { body: string; id: string }>(),
    requests: [] as { method: string; path: string; key: string | null; body: string | null }[],
    /** Answers for the next requests, before the normal ones: a status, or a dropped connection */
    next: [] as ({ status: number; error?: string; retryAfter?: string } | 'network' | 'lost-answer')[],
    /** null: the list has no card row */
    cardPayable: true as boolean | null,
    /** Other methods it lists, as it lists them */
    methods: [] as Record<string, unknown>[],
    /** Replaces what GET /payments answers */
    payments: null as Record<string, unknown>[] | null,
    /** Changes what GET /payments/{id} answers */
    paymentTwist: {} as Record<string, unknown>,
    /** GET /payments answers this error */
    failPayments: 0,
    /** Changes every session answer */
    twist: {} as Record<string, unknown>,
  };

  const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  const refuse = (status: number, error: string, headers = {}) =>
    json(status, { error, message: error, param: null, request_id: 'req_test' }, headers);
  const show = (s: Session) => json(200, { ...s, ...state.twist });

  function answer(method: string, path: string, headers: Headers, body: string | null): Response {
    if (headers.get('authorization') !== `Bearer ${KEY}`) return refuse(401, 'unauthorized');
    const url = new URL(path, 'https://x.invalid');
    if (state.failPayments && url.pathname.startsWith('/payments'))
      return refuse(state.failPayments, 'error');
    if (method === 'POST' && url.pathname === '/checkout/sessions') {
      const key = headers.get('idempotency-key');
      if (!key || !body) return refuse(400, 'idempotency_key_required');
      const again = state.byKey.get(key);
      if (again)
        return again.body === body
          ? show(state.sessions.get(again.id)!)
          : refuse(409, 'idempotency_conflict');
      const asked = JSON.parse(body) as Record<string, unknown>;
      const id = `cs_test_${randomUUID().slice(0, 12)}`;
      const session: Session = {
        id,
        status: 'requires_payment',
        amount: asked.amount,
        currency: asked.currency,
        merchant_reference: asked.merchant_reference,
        checkout_url: `https://ecomm.j2p.me/checkout/${id}`,
        livemode: false,
        simulated: true,
        reason: null,
      };
      state.sessions.set(id, session);
      state.byKey.set(key, { body, id });
      return show(session);
    }
    const one = /^\/checkout\/sessions\/([^/]+)(\/expire)?$/.exec(url.pathname);
    if (one) {
      const session = state.sessions.get(one[1]!);
      if (!session) return refuse(404, 'not_found');
      if (one[2]) {
        if (!['requires_payment', 'processing'].includes(session.status))
          return refuse(409, 'session_not_open');
        session.status = 'expired';
      }
      return show(session);
    }
    const payment = /^\/payments\/([^/]+)$/.exec(url.pathname);
    if (payment) {
      const s = state.sessions.get(payment[1]!.replace('pay_', ''));
      return s
        ? json(200, { ...s, id: payment[1], session_id: s.id, ...state.paymentTwist })
        : refuse(404, 'not_found');
    }
    if (url.pathname === '/payments') {
      const s = state.sessions.get(url.searchParams.get('session_id') ?? '');
      const rows =
        state.payments ??
        (s?.status === 'succeeded'
          ? [{ ...s, id: `pay_${s.id}`, session_id: s.id, status: 'succeeded', checkout_url: undefined }]
          : []);
      return json(200, { data: rows });
    }
    if (url.pathname === '/payment-methods')
      return json(200, {
        data: [
          ...(state.cardPayable === null ? [] : [{ id: 'card', available: state.cardPayable }]),
          ...state.methods,
        ],
      });
    return refuse(404, 'not_found');
  }

  const real = globalThis.fetch;
  vi.stubGlobal('fetch', async (input: string | URL | Request, init: RequestInit = {}) => {
    const href = input instanceof Request ? input.url : String(input);
    const base = 'https://ecomm.j2p.me/api/v1';
    if (!href.startsWith(base)) return real(input, init);
    const path = href.slice(base.length);
    const headers = new Headers(init.headers);
    const body = typeof init.body === 'string' ? init.body : null;
    const method = init.method ?? 'GET';
    state.requests.push({ method, path, key: headers.get('idempotency-key'), body });
    const forced = path === '/payment-methods' ? undefined : state.next.shift();
    if (forced === 'network') throw new TypeError('fetch failed');
    if (forced === 'lost-answer') {
      answer(method, path, headers, body);
      throw new TypeError('fetch failed');
    }
    if (forced)
      return refuse(
        forced.status,
        forced.error ?? 'error',
        forced.retryAfter ? { 'Retry-After': forced.retryAfter } : {},
      );
    return answer(method, path, headers, body);
  });

  return {
    ...state,
    state,
    created: () => state.requests.filter((r) => r.method === 'POST' && r.path === '/checkout/sessions'),
    /** What the shopper picks on the test page */
    outcome(id: string, outcome: 'success' | 'declined' | '3ds_failed' | 'cancelled' | 'pending' | 'expire') {
      const session = state.sessions.get(id)!;
      Object.assign(
        session,
        {
          success: { status: 'succeeded' },
          declined: { status: 'failed', reason: 'provider_declined' },
          '3ds_failed': { status: 'failed', reason: 'authentication_failed' },
          cancelled: { status: 'failed', reason: 'customer_cancelled' },
          pending: { status: 'processing' },
          expire: { status: 'expired' },
        }[outcome],
      );
    },
    event(type: string, id: string | null, over: Record<string, unknown> = {}) {
      const s = id ? state.sessions.get(id) : undefined;
      return JSON.stringify({
        event_id: `evt_${randomUUID()}`,
        type,
        created_at: new Date().toISOString(),
        livemode: false,
        simulated: true,
        data: s ? { session_id: s.id, merchant_reference: s.merchant_reference, amount: s.amount } : {},
        ...over,
      });
    },
  };
}

export function sign(raw: string, { secret = SECRET, at = Date.now() } = {}) {
  const t = Math.floor(at / 1000);
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}`;
}
