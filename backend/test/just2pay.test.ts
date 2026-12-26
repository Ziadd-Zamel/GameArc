import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PaymentAttempt } from '@prisma/client';
import { env } from '../src/config/env';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import { getSession, just2payConfigured, resetJust2PayLimits } from '../src/modules/payments/just2pay';
import { checkCardPayments, forgetWhatWorks } from '../src/modules/payments/just2pay.service';
import {
  SIGNUP_CODE,
  createCatalog,
  createOrder,
  createProvider,
  createZone,
  prisma,
  resetDb,
  seedSignupCode,
  setSettings,
  signedIn,
} from './helpers/db';
import { KEY, SECRET, fakeJust2Pay, sign } from './helpers/fake-just2pay';
import { fakeAdapter } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake'],
}));
vi.mock('../src/lib/mailer', () => ({ sendMail: vi.fn(), sendMailInBackground: vi.fn() }));

const cashly = vi.hoisted(() => ({ status: 'unpaid', made: 0 }));
vi.mock('../src/modules/payments/cashly', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/cashly')>();
  return {
    ...real,
    createPaymentPage: vi.fn(async (input: { for: { id: string } }) => {
      cashly.made++;
      return {
        token: `ps_${input.for.id}`,
        payUrl: `https://pay.test.invalid/${input.for.id}`,
        currency: 'EGP',
      };
    }),
    getPayment: vi.fn(async (token: string) => ({
      status: cashly.status,
      amountPiasters: 1_000_000,
      currency: 'EGP',
      merchantOrderId: `o_${token.slice(3)}`,
      mode: null,
    })),
  };
});
const fulfil = vi.hoisted(() => ({ wakes: 0 }));
vi.mock('../src/modules/orders/orders.fulfillment', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/orders/orders.fulfillment')>();
  return { ...real, wakeFulfillment: () => void fulfil.wakes++ };
});

const saved = { ...env };
let j2p: ReturnType<typeof fakeJust2Pay>;
let zoneId = '';
let packageId = '';
let buyer: Awaited<ReturnType<typeof signedIn>>;

const WEBHOOK = '/api/v1/webhooks/just2pay';
const hook = (raw: string, signature: string | null = sign(raw)) => {
  const req = http('post', WEBHOOK).set('Content-Type', 'application/json');
  return (signature === null ? req : req.set('Just2Pay-Signature', signature)).send(raw);
};
const placeBody = (over = {}) => ({ packageId, quantity: 1, paymentProvider: 'JUST2PAY', ...over });
const place = (over = {}, key: string = randomUUID(), token = buyer.accessToken) =>
  http('post', '/api/v1/orders', { token }).set('Idempotency-Key', key).send(placeBody(over));
const pay = (id: string, body: object = {}, token = buyer.accessToken) =>
  http('post', `/api/v1/orders/me/${id}/pay`, { token }).send(body);
const orderOf = (id: string) => prisma.order.findUniqueOrThrow({ where: { id } });
const attemptsOf = (orderId: string) =>
  prisma.paymentAttempt.findMany({ where: { orderId }, orderBy: { createdAt: 'asc' } });
/** Makes every open page due and runs one round of the check */
async function check() {
  await prisma.paymentAttempt.updateMany({ data: { checkedAt: new Date(Date.now() - 60 * 60_000) } });
  await checkCardPayments({ now: true });
}
const settled = <T>(fn: () => Promise<T>) => vi.waitFor(fn, { timeout: 4000, interval: 25 });

/** An order placed by card, waiting on its page */
async function cardOrder(over = {}) {
  const res = await place(over);
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  const [attempt] = await attemptsOf(res.body.id);
  return {
    order: res.body as { id: string; paymentUrl: string },
    attempt: attempt as PaymentAttempt & { sessionId: string },
  };
}

beforeEach(async () => {
  j2p = fakeJust2Pay();
  resetJust2PayLimits();
  forgetWhatWorks();
  cashly.status = 'unpaid';
  cashly.made = 0;
  fulfil.wakes = 0;
  Object.assign(env, {
    JUST2PAY_ENABLED: true,
    JUST2PAY_SANDBOX: true,
    JUST2PAY_API_KEY: KEY,
    JUST2PAY_WEBHOOK_SECRET: SECRET,
    CASHLY_SECRET_KEY: 'sk_test_dummy',
  });
  await resetDb();
  await setSettings({
    testMode: false,
    ordersEnabled: true,
    maintenanceMode: false,
    just2payEnabled: true,
  });
  zoneId = (await createZone('EG', 'EGP')).id;
  buyer = await signedIn({ zoneId });
  adapters.set('fake', fakeAdapter().adapter);
  const providerId = (await createProvider('fake')).id;
  const { pack } = await createCatalog({
    prices: [{ zoneId, price: '149.50' }],
    offers: [{ providerId, priceUsd: '2.00' }],
  });
  packageId = pack.id;
});
afterEach(() => {
  Object.assign(env, saved);
  vi.unstubAllGlobals();
});

describe('opening the card page', () => {
  it('prices on the server, in piastres, with our own reference and key, and sends no customer data', async () => {
    const { order, attempt } = await cardOrder();
    expect(order.paymentUrl).toBe(`https://ecomm.j2p.me/checkout/${attempt.sessionId}`);
    const [sent] = j2p.created();
    const body = JSON.parse(sent!.body!);
    expect(body).toEqual({
      amount: 14950,
      currency: 'EGP',
      merchant_reference: attempt.merchantReference,
      description: expect.stringMatching(/^GameArc order #\d+$/),
      success_url: `${env.APP_URL}/orders/${order.id}`,
      cancel_url: `${env.APP_URL}/orders/${order.id}`,
      expires_in: 1800,
    });
    expect(sent!.key).toBe(attempt.idempotencyKey);
    expect(sent!.body).not.toContain(buyer.user.email);
    expect(await orderOf(order.id)).toMatchObject({ status: 'PENDING_PAYMENT', paidAt: null });
  });

  it('refuses a price sent by the browser', async () => {
    expect((await place({ amount: 1 })).status).toBe(400);
  });

  it('a duplicate request makes one order and one page', async () => {
    const key = randomUUID();
    const answers = await Promise.all([place({}, key), place({}, key), place({}, key)]);
    expect(answers.map((a) => a.status)).toEqual([201, 201, 201]);
    expect(new Set(answers.map((a) => a.body.id)).size).toBe(1);
    expect(j2p.state.sessions.size).toBe(1);
    expect(await prisma.paymentAttempt.count()).toBe(1);
  });

  it('pressing pay twice at once opens the same page', async () => {
    const { order, attempt } = await cardOrder();
    const [a, b] = await Promise.all([pay(order.id), pay(order.id)]);
    expect(a.body.paymentUrl).toBe(attempt.checkoutUrl);
    expect(b.body.paymentUrl).toBe(attempt.checkoutUrl);
    expect(j2p.state.sessions.size).toBe(1);
  });

  it('a lost answer is asked again with the same key and body: one page only', async () => {
    j2p.state.next.push('lost-answer');
    const { order } = await cardOrder();
    const [first, second] = j2p.created();
    expect(second).toEqual(first);
    expect(j2p.state.sessions.size).toBe(1);
    expect(order.paymentUrl).toBeTruthy();
  });

  it('"still working on that request" is asked again, not given up', async () => {
    j2p.state.next.push({ status: 409, error: 'request_in_progress' });
    const { order } = await cardOrder();
    expect(order.paymentUrl).toBeTruthy();
    expect(j2p.state.sessions.size).toBe(1);
  });

  it('Just2Pay down: the order waits, and paying again reuses the same key', async () => {
    j2p.state.next.push('network', 'network');
    const res = await place();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ status: 'PENDING_PAYMENT', paymentUrl: null });
    const again = await pay(res.body.id);
    expect(again.status).toBe(200);
    expect(new Set(j2p.created().map((r) => r.key)).size).toBe(1);
    expect(await prisma.paymentAttempt.count()).toBe(1);
  });

  it('waits a short Retry-After, then sends the same request again', async () => {
    j2p.state.next.push({ status: 429, error: 'rate_limited', retryAfter: '1' });
    const { order } = await cardOrder();
    expect(order.paymentUrl).toBeTruthy();
    const [first, second] = j2p.created();
    expect(second).toEqual(first);
  });

  it('respects a long Retry-After: nothing more is sent meanwhile', async () => {
    j2p.state.next.push({ status: 429, error: 'rate_limited', retryAfter: '30' });
    const res = await place();
    expect(res.body.paymentUrl).toBeNull();
    expect((await pay(res.body.id)).status).toBe(502);
    expect(j2p.created()).toHaveLength(1);
  });

  it('never sends more than 60 requests in a minute, and background checks stop at 40', async () => {
    const { attempt } = await cardOrder();
    resetJust2PayLimits();
    const before = j2p.state.requests.length;
    const many = await Promise.allSettled(
      Array.from({ length: 50 }, () => getSession(attempt.sessionId, true)),
    );
    expect(many.filter((r) => r.status === 'fulfilled')).toHaveLength(40);
    const more = await Promise.allSettled(Array.from({ length: 30 }, () => getSession(attempt.sessionId)));
    expect(more.filter((r) => r.status === 'fulfilled')).toHaveLength(20);
    expect(j2p.state.requests.length - before).toBe(60);
  });

  it.each([
    ['another site', { checkout_url: 'https://evil.example/pay' }],
    ['a lookalike domain', { checkout_url: 'https://notj2p.me/pay' }],
    ['no https', { checkout_url: 'http://ecomm.j2p.me/pay' }],
    ['a script', { checkout_url: 'javascript:alert(1)' }],
    ['another amount', { amount: 100 }],
    ['another currency', { currency: 'USD' }],
    ['another reference', { merchant_reference: 'someone-else' }],
    ['live mode', { livemode: true, simulated: false }],
    ['no word on being a test', { simulated: undefined }],
  ])('refuses a page with %s', async (_name, twist) => {
    j2p.state.twist = twist;
    const res = await place();
    expect(res.body.paymentUrl).toBeNull();
    expect((await attemptsOf(res.body.id))[0]).toMatchObject({ status: 'FAILED', reason: 'bad_answer' });
  });

  it('a refused request starts afresh the next time', async () => {
    j2p.state.next.push({ status: 422, error: 'invalid_request' });
    const res = await place();
    expect(res.body.paymentUrl).toBeNull();
    expect((await pay(res.body.id)).status).toBe(200);
    expect(new Set(j2p.created().map((r) => r.key)).size).toBe(2);
  });
});

describe('every test outcome', () => {
  it('success: paid once, as a test order, with the payment id', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await check();
    expect(await orderOf(order.id)).toMatchObject({
      status: 'PAID',
      paymentMethod: 'JUST2PAY',
      paymentRef: attempt.sessionId,
      isTest: true,
    });
    expect((await attemptsOf(order.id))[0]).toMatchObject({
      status: 'PAID',
      paymentId: `pay_${attempt.sessionId}`,
    });
    expect(fulfil.wakes).toBe(1);
  });

  it.each([
    ['declined', 'FAILED', 'provider_declined'],
    ['3ds_failed', 'FAILED', 'authentication_failed'],
    ['cancelled', 'FAILED', 'customer_cancelled'],
    ['expire', 'EXPIRED', null],
  ] as const)(
    '%s: not paid, and the customer can try again on a new page',
    async (outcome, status, reason) => {
      const { order, attempt } = await cardOrder();
      j2p.outcome(attempt.sessionId, outcome);
      await check();
      expect((await attemptsOf(order.id))[0]).toMatchObject({ status, reason });
      const mine = await http('get', `/api/v1/orders/me/${order.id}`, { token: buyer.accessToken });
      expect(mine.body).toMatchObject({ status: 'PENDING_PAYMENT', paymentFailed: true, paymentUrl: null });
      const again = await pay(order.id);
      expect(again.status).toBe(200);
      expect(again.body.paymentUrl).not.toBe(attempt.checkoutUrl);
      expect(fulfil.wakes).toBe(0);
    },
  );

  it('an open page, or one under review, is no problem to report', async () => {
    const { order, attempt } = await cardOrder();
    await check();
    expect((await attemptsOf(order.id))[0]).toMatchObject({ status: 'OPEN', issue: null });
    j2p.state.sessions.get(attempt.sessionId)!.status = 'under_review';
    await check();
    expect((await attemptsOf(order.id))[0]).toMatchObject({ status: 'PROCESSING', issue: null });
    expect(await orderOf(order.id)).toMatchObject({ paidAt: null, paymentIssue: null });
  });

  it('pending: still payable, then paid; or it ends when its time is up', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'pending');
    await check();
    expect((await attemptsOf(order.id))[0]!.status).toBe('PROCESSING');
    expect((await orderOf(order.id)).status).toBe('PENDING_PAYMENT');
    await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { expiresAt: new Date(0) } });
    await check();
    expect((await attemptsOf(order.id))[0]!.status).toBe('EXPIRED');
    expect((await orderOf(order.id)).paidAt).toBeNull();
  });
});

describe('coming back from the page', () => {
  it('is no proof of payment, but makes the server ask', async () => {
    const { order, attempt } = await cardOrder();
    const look = () =>
      http('get', `/api/v1/orders/me/${order.id}?payment=success`, { token: buyer.accessToken });
    expect((await look()).body.status).toBe('PENDING_PAYMENT');
    j2p.outcome(attempt.sessionId, 'success');
    // Looked at a moment ago: not asked again within 10 seconds
    await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { checkedAt: null } });
    await look();
    await settled(async () => expect((await orderOf(order.id)).status).toBe('PAID'));
  });

  it('asks at most every 10 seconds, however often the page is read', async () => {
    const { order } = await cardOrder();
    const before = j2p.state.requests.length;
    for (let i = 0; i < 5; i++)
      await http('get', `/api/v1/orders/me/${order.id}`, { token: buyer.accessToken });
    await new Promise((r) => setTimeout(r, 100));
    expect(j2p.state.requests.length - before).toBe(1);
  });
});

describe('webhook', () => {
  it('test.ping is saved and answered', async () => {
    expect((await hook(j2p.event('test.ping', null))).status).toBe(200);
    const [row] = await prisma.paymentEvent.findMany();
    expect(row).toMatchObject({ type: 'test.ping', note: 'Test event' });
    expect(row!.processedAt).not.toBeNull();
  });

  it('payment.succeeded pays the order after asking Just2Pay', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    expect((await hook(j2p.event('payment.succeeded', attempt.sessionId))).status).toBe(200);
    await settled(async () => expect((await orderOf(order.id)).status).toBe('PAID'));
  });

  it("a signed 'succeeded' that Just2Pay's API doesn't confirm pays nothing", async () => {
    const { order, attempt } = await cardOrder();
    await hook(j2p.event('payment.succeeded', attempt.sessionId));
    await settled(async () => expect((await prisma.paymentEvent.findFirst())!.processedAt).not.toBeNull());
    expect((await orderOf(order.id)).paidAt).toBeNull();
  });

  it.each([
    ['payment.failed', 'declined', 'FAILED'],
    ['payment.expired', 'expire', 'EXPIRED'],
  ] as const)('%s ends the page', async (type, outcome, status) => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, outcome);
    await hook(j2p.event(type, attempt.sessionId));
    await settled(async () => expect((await attemptsOf(order.id))[0]!.status).toBe(status));
  });

  it.each([
    ['no signature', () => null],
    ['a garbage header', () => 'nonsense'],
    ['another secret', (raw: string) => sign(raw, { secret: 'guess' })],
    ['a signature over 300 seconds old', (raw: string) => sign(raw, { at: Date.now() - 302_000 })],
    ['a signature from the future', (raw: string) => sign(raw, { at: Date.now() + 303_000 })],
    ['a missing timestamp', (raw: string) => sign(raw).replace(/^t=\d+,/, '')],
    ['a changed timestamp', (raw: string) => sign(raw).replace(/^t=(\d+)/, (_m, t) => `t=${Number(t) - 1}`)],
  ])('refuses %s and saves nothing', async (_name, signature) => {
    const { attempt } = await cardOrder();
    const raw = j2p.event('payment.succeeded', attempt.sessionId);
    expect((await hook(raw, signature(raw))).status).toBe(401);
    expect(await prisma.paymentEvent.count()).toBe(0);
  });

  it('refuses a body changed after it was signed', async () => {
    const raw = j2p.event('test.ping', null);
    expect((await hook(raw.replace('test.ping', 'test.pong'), sign(raw))).status).toBe(401);
  });

  it.each([
    ['not JSON', '{nope'],
    ['no event id', JSON.stringify({ type: 'test.ping', livemode: false, simulated: true })],
    ['no livemode', JSON.stringify({ event_id: 'evt_1', type: 'test.ping', simulated: true })],
    ['a list', '[]'],
  ])('answers 400 to a signed body that is %s', async (_name, raw) => {
    expect((await hook(raw)).status).toBe(400);
  });

  it('the same event many times at once pays and delivers once', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    const raw = j2p.event('payment.succeeded', attempt.sessionId);
    const answers = await Promise.all(Array.from({ length: 6 }, () => hook(raw)));
    expect(answers.every((a) => a.status === 200)).toBe(true);
    await settled(async () => expect((await attemptsOf(order.id))[0]!.status).toBe('PAID'));
    expect(await prisma.paymentEvent.count()).toBe(1);
    expect(fulfil.wakes).toBe(1);
  });

  it('different events and the check at once still pay once', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await Promise.all([
      ...Array.from({ length: 5 }, () => hook(j2p.event('payment.succeeded', attempt.sessionId))),
      check(),
    ]);
    await settled(async () =>
      expect(await prisma.paymentEvent.count({ where: { processedAt: null } })).toBe(0),
    );
    expect((await orderOf(order.id)).status).toBe('PAID');
    expect(fulfil.wakes).toBe(1);
    expect((await orderOf(order.id)).paymentIssue).toBeNull();
  });

  it('a late failure after success changes nothing', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await check();
    await hook(j2p.event('payment.failed', attempt.sessionId));
    await settled(async () =>
      expect(await prisma.paymentEvent.count({ where: { processedAt: null } })).toBe(0),
    );
    expect((await orderOf(order.id)).status).toBe('PAID');
    expect((await attemptsOf(order.id))[0]!.status).toBe('PAID');
  });

  it('Just2Pay unreachable: the event is kept and followed by the check', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.next.push('network');
    expect((await hook(j2p.event('payment.succeeded', attempt.sessionId))).status).toBe(200);
    await settled(async () => expect(j2p.state.next).toHaveLength(0));
    expect((await orderOf(order.id)).paidAt).toBeNull();
    await checkCardPayments({ now: true });
    expect((await orderOf(order.id)).status).toBe('PAID');
  });

  it('a payment of no order of ours is acknowledged and noted', async () => {
    await hook(j2p.event('payment.succeeded', null, { data: { session_id: 'cs_unknown' } }));
    await settled(async () => expect((await prisma.paymentEvent.findFirst())!.note).toBe('Matches no order'));
  });

  it("one order's session with another order's reference moves neither", async () => {
    const a = await cardOrder();
    const b = await cardOrder();
    j2p.outcome(a.attempt.sessionId, 'success');
    await hook(
      j2p.event('payment.succeeded', null, {
        data: { session_id: a.attempt.sessionId, merchant_reference: b.attempt.merchantReference },
      }),
    );
    await settled(async () => expect((await prisma.paymentEvent.findFirst())!.processedAt).not.toBeNull());
    expect((await orderOf(a.order.id)).paidAt).toBeNull();
    expect((await orderOf(b.order.id)).paidAt).toBeNull();
  });
});

describe('a payment that does not match is never accepted', () => {
  it.each([
    ['a smaller amount', { amount: 14949 }],
    ['a larger amount', { amount: 14951 }],
    ['pounds instead of piastres', { amount: 149.5 }],
    ['an amount in text', { amount: '14950' }],
    ['no amount', { amount: undefined }],
    ['another currency', { currency: 'USD' }],
    ['no currency', { currency: undefined }],
    ['another reference', { merchant_reference: 'GA1-other' }],
    ['no reference', { merchant_reference: undefined }],
    ['another session', { id: 'cs_other' }],
    ['a live payment', { livemode: true, simulated: false }],
    ['no livemode', { livemode: undefined }],
    ['no simulated', { simulated: undefined }],
    ['a status it never documented', { status: 'settled_maybe' }],
  ])('%s', async (_name, twist) => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.twist = twist;
    await check();
    const now = await orderOf(order.id);
    expect(now).toMatchObject({ status: 'PENDING_PAYMENT', paidAt: null });
    expect(now.paymentIssue).toBeTruthy();
    expect(fulfil.wakes).toBe(0);
  });

  it.each([
    ['a failed payment', { status: 'failed', amount: 14950, currency: 'EGP' }],
    ['a payment for less', { status: 'succeeded', amount: 100, currency: 'EGP' }],
  ])('the payment list showing %s stops it', async (_name, row) => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.payments = [{ id: 'pay_1', session_id: attempt.sessionId, ...row }];
    await check();
    expect((await orderOf(order.id)).paidAt).toBeNull();
  });
});

describe('what Just2Pay itself must confirm', () => {
  it('the payment read by its id saying otherwise stops it', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.paymentTwist = { amount: 100 };
    await check();
    expect((await orderOf(order.id)).paidAt).toBeNull();
    // A problem that stays is asked about every 30 minutes once the page has ended, not every round
    await prisma.paymentAttempt.update({
      where: { id: attempt.id },
      data: { expiresAt: new Date(0), checkedAt: new Date(Date.now() - 5 * 60_000) },
    });
    const before = j2p.state.requests.length;
    await checkCardPayments({ now: true });
    expect(j2p.state.requests.length).toBe(before);
  });

  it('a payment list refused to our key leaves the session its word: the customer is served', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.failPayments = 403;
    await check();
    expect((await orderOf(order.id)).status).toBe('PAID');
  });

  it('a payment list that is down is asked again, and support sees it meanwhile', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    j2p.state.failPayments = 503;
    await check();
    expect((await orderOf(order.id)).paidAt).toBeNull();
    expect((await attemptsOf(order.id))[0]!.issue).toContain('could not be read');
    j2p.state.failPayments = 0;
    await check();
    expect((await orderOf(order.id)).status).toBe('PAID');
    expect((await attemptsOf(order.id))[0]).toMatchObject({ status: 'PAID', issue: null });
  });

  it('a page that keeps failing goes to the back of the queue', async () => {
    const { attempt } = await cardOrder();
    await prisma.paymentAttempt.update({ where: { id: attempt.id }, data: { expiresAt: new Date(0) } });
    j2p.state.next.push({ status: 500 });
    await check();
    const { checkedAt } = await prisma.paymentAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
    expect(Date.now() - checkedAt!.getTime()).toBeLessThan(10_000);
  });
});

describe('late and double payments', () => {
  it('paid after the customer cancelled: never delivered, support is told', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await http('post', `/api/v1/orders/me/${order.id}/cancel`, { token: buyer.accessToken });
    await check();
    const now = await orderOf(order.id);
    expect(now).toMatchObject({ status: 'CANCELED', paidAt: null });
    expect(now.adminNote).toContain('Paid through Just2Pay');
    expect(fulfil.wakes).toBe(0);
  });

  it("a cancelled order's page is closed at Just2Pay", async () => {
    const { order, attempt } = await cardOrder();
    await http('post', `/api/v1/orders/me/${order.id}/cancel`, { token: buyer.accessToken });
    await check();
    expect(j2p.state.sessions.get(attempt.sessionId)!.status).toBe('expired');
    expect((await attemptsOf(order.id))[0]!.status).toBe('EXPIRED');
  });

  it('cancelled for lack of payment, then paid: brought back, like Cashly', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'CANCELED', failureReason: 'Not paid in time' },
    });
    await check();
    expect((await orderOf(order.id)).status).toBe('PAID');
  });

  it('paid by Cashly meanwhile: delivered once, the second payment is noted for a refund', async () => {
    const { order, attempt } = await cardOrder();
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'PAID', paidAt: new Date(), paymentMethod: 'CASHLY', paymentRef: 'ps_x' },
    });
    j2p.outcome(attempt.sessionId, 'success');
    await check();
    const now = await orderOf(order.id);
    expect(now).toMatchObject({ paymentMethod: 'CASHLY', paymentRef: 'ps_x' });
    expect(now.paymentIssue).toContain('Paid twice through Just2Pay');
    expect(fulfil.wakes).toBe(0);
  });
});

describe('two providers, one order', () => {
  it('Cashly works as before when it is the one', async () => {
    await setSettings({ cashlyEnabled: true });
    const res = await place({ paymentProvider: undefined });
    expect(res.body.paymentUrl).toBe(`https://pay.test.invalid/${res.body.id}`);
    expect(res.body.paymentProvider).toBe('CASHLY');
    expect(j2p.created()).toHaveLength(0);
  });

  it('from card to Cashly: the card page is closed first', async () => {
    const { order, attempt } = await cardOrder();
    await setSettings({ cashlyEnabled: true });
    const res = await pay(order.id, { paymentProvider: 'CASHLY' });
    expect(res.body.paymentUrl).toBe(`https://pay.test.invalid/${order.id}`);
    expect(j2p.state.sessions.get(attempt.sessionId)!.status).toBe('expired');
    expect((await orderOf(order.id)).paymentProvider).toBe('CASHLY');
  });

  it('from card to Cashly when the card was just paid: no second page', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    await setSettings({ cashlyEnabled: true });
    expect((await pay(order.id, { paymentProvider: 'CASHLY' })).status).toBe(409);
    expect(cashly.made).toBe(0);
    expect((await orderOf(order.id)).status).toBe('PAID');
  });

  it('back to a card page that could not be closed: the order follows it again', async () => {
    const { order, attempt } = await cardOrder();
    j2p.state.next.push('network');
    await setSettings({ cashlyEnabled: true });
    await pay(order.id, { paymentProvider: 'CASHLY' });
    expect((await orderOf(order.id)).paymentProvider).toBe('CASHLY');
    await setSettings({ just2payEnabled: true });
    const res = await pay(order.id, { paymentProvider: 'JUST2PAY' });
    expect(res.body.paymentUrl).toBe(attempt.checkoutUrl);
    expect((await orderOf(order.id)).paymentProvider).toBe('JUST2PAY');
  });

  it('from Cashly to card', async () => {
    await setSettings({ cashlyEnabled: true });
    const placed = await place({ paymentProvider: 'CASHLY' });
    await setSettings({ just2payEnabled: true });
    const res = await pay(placed.body.id, { paymentProvider: 'JUST2PAY' });
    expect(res.body).toMatchObject({ paymentUrl: expect.stringContaining('ecomm.j2p.me'), amount: '149.5' });
  });

  it("another customer can't open, pay or see the order", async () => {
    const { order } = await cardOrder();
    const other = await signedIn({ zoneId });
    const before = j2p.state.requests.length;
    expect((await pay(order.id, { paymentProvider: 'JUST2PAY' }, other.accessToken)).status).toBe(404);
    expect((await http('get', `/api/v1/orders/me/${order.id}`, { token: other.accessToken })).status).toBe(
      404,
    );
    expect(j2p.state.requests.length).toBe(before);
  });

  it('a new customer pays by card at checkout', async () => {
    await seedSignupCode('nour@test.invalid');
    const res = await http('post', '/api/v1/checkout')
      .set('Idempotency-Key', randomUUID())
      .send({
        ...placeBody(),
        name: 'Nour Ali',
        email: 'nour@test.invalid',
        phone: '+201001234567',
        password: 'Strong-Password-1',
        emailCode: SIGNUP_CODE,
        acceptTerms: true,
      });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.body.payment).toMatchObject({ status: 'READY', amount: '149.5' });
    expect(res.body.payment.paymentUrl).toContain('ecomm.j2p.me');
  });
});

describe('offered only where it works', () => {
  const methods = async () =>
    (await http('get', '/api/v1/settings/public')).body.paymentMethods.map(
      (m: { provider: string }) => m.provider,
    );

  it('never two at once: switching one on switches the other off', async () => {
    expect(await methods()).toEqual(['JUST2PAY']);
    await setSettings({ cashlyEnabled: true });
    expect(await methods()).toEqual(['CASHLY']);
    expect((await place({ paymentProvider: 'JUST2PAY' })).status).toBe(400);
    await setSettings({ just2payEnabled: true });
    expect(await methods()).toEqual(['JUST2PAY']);
    await setSettings({ just2payEnabled: false });
    expect(await methods()).toEqual(['CASHLY']);
    await expect(setSettings({ just2payEnabled: true, cashlyEnabled: true })).rejects.toThrow('Exactly one');
    await expect(setSettings({ just2payEnabled: false, cashlyEnabled: false })).rejects.toThrow(
      'Exactly one',
    );
  });

  it('both on in the database, from before this rule: Cashly only', async () => {
    await setSettings({ just2payEnabled: false });
    const { cashlyEnabled } = await prisma.storeSetting.update({
      where: { id: 'store' },
      data: { just2payEnabled: true },
    });
    expect(cashlyEnabled).toBe(true);
    await setSettings({ testMode: false }); // refreshes the kept copy
    expect(await methods()).toEqual(['CASHLY']);
  });
  it.each([
    ['the dashboard switch is off', () => setSettings({ just2payEnabled: false })],
    ['the server setting is off', () => void (env.JUST2PAY_ENABLED = false)],
    ['the key is missing', () => void (env.JUST2PAY_API_KEY = undefined)],
    ['the key is a live one', () => void (env.JUST2PAY_API_KEY = 'j2p_live_x')],
    ['this is Production', () => void Object.assign(env, { NODE_ENV: 'production', CASHLY_SANDBOX: false })],
  ])('Cashly alone, and Just2Pay refused, when %s', async (_name, change) => {
    await change();
    forgetWhatWorks();
    // Just2Pay's own answer arrives in the background: the shopper never waits for it
    await settled(async () => expect(await methods()).toEqual(['CASHLY']));
    expect((await place()).status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
  });

  it.each<[string, boolean | null, Record<string, unknown>[], string[]]>([
    ['a wallet it can take', true, [{ id: 'mobile_wallets', available: true }], ['CARD', 'WALLET']],
    [
      'InstaPay too',
      true,
      [
        { code: 'instapay', payable: true },
        { id: 'pm_1', type: 'wallet', enabled: true },
      ],
      ['CARD', 'WALLET', 'INSTAPAY'],
    ],
    ['only a wallet', false, [{ method: 'Vodafone Cash', active: true }], ['WALLET']],
    ['a wallet that is off', true, [{ id: 'wallet', available: false }], ['CARD']],
    ['a wallet it says nothing about', true, [{ id: 'wallet' }], ['CARD']],
    ['Apple Pay, no e-wallet', true, [{ id: 'apple_pay', type: 'wallet', available: true }], ['CARD']],
    ['nothing we know', null, [{ id: 'valu', available: true }], ['CARD']],
  ])('offers what Just2Pay takes: %s', async (_name, card, more, expected) => {
    j2p.state.cardPayable = card;
    j2p.state.methods = more;
    forgetWhatWorks();
    await settled(async () => {
      const { paymentMethods } = (await http('get', '/api/v1/settings/public')).body;
      expect(paymentMethods).toEqual([{ provider: 'JUST2PAY', sandbox: true, accepts: expected }]);
    });
  });

  it('with Just2Pay on, Cashly is refused and orders go to Just2Pay', async () => {
    expect((await place({ paymentProvider: 'CASHLY' })).status).toBe(400);
    const res = await place({ paymentProvider: undefined });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect((await prisma.order.findFirstOrThrow()).paymentProvider).toBe('JUST2PAY');
  });

  it('with Just2Pay on but taking nothing, no order is made', async () => {
    j2p.state.cardPayable = false;
    forgetWhatWorks();
    await settled(async () => expect(await methods()).toEqual([]));
    expect((await place({ paymentProvider: undefined })).status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
  });

  it('Production refuses simulated payments even when everything else is set', async () => {
    const { order, attempt } = await cardOrder();
    j2p.outcome(attempt.sessionId, 'success');
    Object.assign(env, { NODE_ENV: 'production', CASHLY_SANDBOX: false });
    expect(just2payConfigured()).toBe(false);
    expect((await hook(j2p.event('payment.succeeded', attempt.sessionId))).status).toBe(404);
    await check();
    expect((await orderOf(order.id)).paidAt).toBeNull();
  });

  it('the dashboard switch cannot be turned on where it is not set up', async () => {
    env.JUST2PAY_ENABLED = false;
    await expect(setSettings({ just2payEnabled: true })).rejects.toThrow('not set up');
    await expect(setSettings({ cashlyEnabled: false })).rejects.toThrow('not set up');
  });
});

describe('dashboard', () => {
  it('shows the providers without any key, the payments, and asks again on request', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const { order, attempt } = await cardOrder();
    await hook(j2p.event('test.ping', null));
    const providers = await http('get', '/api/v1/payment-providers', { token: admin.accessToken });
    expect(providers.body.just2pay).toMatchObject({
      configured: true,
      enabled: true,
      open: 1,
      waitingEvents: 0,
    });
    expect(providers.body.just2pay.lastPingAt).toBeTruthy();
    expect(JSON.stringify(providers.body)).not.toMatch(new RegExp(`${KEY}|${SECRET}`));
    j2p.outcome(attempt.sessionId, 'success');
    const checked = await http('post', `/api/v1/payment-providers/payments/${attempt.id}/check`, {
      token: admin.accessToken,
    });
    expect(checked.body).toMatchObject({ status: 'PAID', amount: '149.50' });
    const detail = await http('get', `/api/v1/orders/${order.id}`, { token: admin.accessToken });
    expect(detail.body.payments).toHaveLength(1);
    expect(JSON.stringify(detail.body.payments)).not.toContain('requestBody');
    const list = await http('get', '/api/v1/payment-providers/payments?status=PAID', {
      token: admin.accessToken,
    });
    expect(list.body.data[0]).toMatchObject({ id: attempt.id, order: { id: order.id } });
    const test = await http('post', '/api/v1/payment-providers/just2pay/test', { token: admin.accessToken });
    expect(test.body).toEqual({ ok: true, accepts: ['CARD'], error: null });
  });

  it('is for staff only', async () => {
    const { attempt } = await cardOrder();
    for (const [method, path] of [
      ['get', '/api/v1/payment-providers'],
      ['get', '/api/v1/payment-providers/payments'],
      ['post', '/api/v1/payment-providers/just2pay/test'],
      ['post', `/api/v1/payment-providers/payments/${attempt.id}/check`],
    ] as const) {
      expect((await http(method, path)).status).toBe(401);
      expect((await http(method, path, { token: buyer.accessToken })).status).toBe(403);
    }
  });
});

it('an order below 1 pound is not offered to cards', async () => {
  const order = await createOrder({ userId: buyer.user.id, zoneId, packageId, totalPrice: '0.50' });
  expect((await pay(order.id, { paymentProvider: 'JUST2PAY' })).status).toBe(400);
});
