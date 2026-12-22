import { createHmac, randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import {
  createCatalog,
  createProvider,
  createUser,
  createZone,
  PASSWORD,
  prisma,
  resetDb,
  setSettings,
  signedIn,
  seedSignupCode,
  SIGNUP_CODE,
} from './helpers/db';
import { fakeAdapter } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake', 'fake-cheap', 'fake-dear'],
}));

const mail = vi.hoisted(() => ({ sent: [] as { to: string; text: string }[] }));
vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn(),
  sendMailInBackground: (m: { to: string; text: string }) => mail.sent.push(m),
}));

/**
 * Cashly, faked: a payment page per order (the same one for the same order, as Cashly's Idempotency-Key does),
 * a switch to make it fail, and what its API says about each page.
 */
const cashly = vi.hoisted(() => ({
  fail: false,
  unique: false,
  created: 0,
  pages: new Map<string, unknown>(),
}));
vi.mock('../src/modules/payments/cashly', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/cashly')>();
  return {
    ...real,
    createPaymentPage: vi.fn(async (input: { for: { id: string } }) => {
      if (cashly.fail) throw new Error('Cashly timed out');
      cashly.created++;
      // unique: a new page every call (Cashly's idempotency key changes every minute)
      const id = cashly.unique ? `${input.for.id}_${cashly.created}` : input.for.id;
      return {
        token: `ps_${id}`,
        payUrl: `https://pay.test.invalid/ps_${id}`,
        currency: 'EGP',
      };
    }),
    getPayment: vi.fn(async (token: string) => {
      const page = cashly.pages.get(token);
      if (!page) return { status: 'unpaid', amountPiasters: null, currency: null, merchantOrderId: null };
      return page;
    }),
  };
});

let eg: { id: string };
let sa: { id: string };
let providerId = '';
let packageId = '';
const savedKey = env.CASHLY_SECRET_KEY;

const details = (over: Record<string, unknown> = {}) => ({
  name: 'Nour Ali',
  email: 'nour@test.invalid',
  phone: '+201001234567',
  password: 'Strong-Password-1',
  emailCode: SIGNUP_CODE,
  acceptTerms: true,
  packageId,
  quantity: 2,
  ...over,
});

const checkout = (body: Record<string, unknown>, key: string = randomUUID()) =>
  http('post', '/api/v1/checkout').set('Idempotency-Key', key).send(body);
const me = (token: string) => http('get', '/api/v1/users/me', { token });

beforeEach(async () => {
  await resetDb();
  mail.sent.length = 0;
  cashly.fail = false;
  cashly.created = 0;
  cashly.pages.clear();
  env.CASHLY_SECRET_KEY = 'sk_live_test_only_dummy'; // online payment on (Cashly itself is faked)
  adapters.clear();
  adapters.set('fake', fakeAdapter().adapter);
  eg = await createZone('EG', 'EGP');
  sa = await createZone('SA', 'SAR');
  providerId = (await createProvider('fake')).id;
  await setSettings({ testMode: false, ordersEnabled: true, maintenanceMode: false, maxOrderQuantity: 10 });
  const { pack } = await createCatalog({
    prices: [
      { zoneId: eg.id, price: '250.00' },
      { zoneId: sa.id, price: '20.00' },
    ],
    offers: [{ providerId, priceUsd: '4.00' }],
  });
  packageId = pack.id;
  await seedSignupCode('nour@test.invalid');
});

afterEach(() => {
  env.CASHLY_SECRET_KEY = savedKey;
});

describe('live supplier check before payment', () => {
  /** The supplier with a live price check that passes until the test says otherwise */
  function quoting() {
    const quoteOrder = vi.fn(async () => {});
    adapters.set('fake', { ...fakeAdapter().adapter, quoteOrder });
    return quoteOrder;
  }
  const order = (token: string, key: string = randomUUID()) =>
    http('post', '/api/v1/orders', { token })
      .set('Idempotency-Key', key)
      .send({ packageId, quantity: 1, fields: {} });

  it('asks the supplier once for a new order, signed in or signing up', async () => {
    const quoteOrder = quoting();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    const placed = await order(accessToken);
    expect(placed.status).toBe(201);
    expect(placed.body.paymentUrl).toContain('https://pay.test.invalid/');
    expect(quoteOrder).toHaveBeenCalledTimes(1);

    const joined = await checkout(details());
    expect(joined.status).toBe(201);
    expect(joined.body.payment.status).toBe('READY');
    expect(quoteOrder).toHaveBeenCalledTimes(2);
  });

  it('refuses a new order the supplier cannot fill: nothing saved, no payment page', async () => {
    quoting().mockRejectedValue(new Error('Wallet balance is too low'));
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await order(accessToken)).status).toBe(409);
    expect(await prisma.order.count()).toBe(0);
    expect(cashly.created).toBe(0);
  });

  it('asks again when an unpaid order is paid later, by its pay link or a repeated request', async () => {
    const quoteOrder = quoting();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    const key = randomUUID();
    cashly.fail = true;
    const placed = await order(accessToken, key);
    expect(placed.body.paymentUrl).toBeNull();
    cashly.fail = false;
    const pay = () => http('post', `/api/v1/orders/me/${placed.body.id}/pay`, { token: accessToken });

    quoteOrder.mockRejectedValue(new Error('Price went up'));
    expect((await pay()).status).toBe(409);
    expect((await order(accessToken, key)).status).toBe(409);
    expect(cashly.created).toBe(0);

    quoteOrder.mockResolvedValue(undefined);
    expect((await pay()).status).toBe(200);
    expect(quoteOrder).toHaveBeenCalledTimes(4);
    expect(cashly.created).toBe(1);
  });
});

describe('offer eligibility before payment', () => {
  it.each([false, true])('rejects incompatible suppliers on both paths (testMode=%s)', async (testMode) => {
    await setSettings({ testMode });
    adapters.set('fake', fakeAdapter(testMode ? { noTestMode: true } : { testOnly: true }).adapter);
    const { accessToken } = await signedIn({ zoneId: eg.id });
    const signed = await http('post', '/api/v1/orders', { token: accessToken }).send({ packageId });
    const combined = await checkout(details());
    for (const response of [signed, combined]) {
      expect(response.status).toBe(409);
      expect(response.body.error.message).toBe('Out of stock right now');
    }
    expect(cashly.created).toBe(0);
    expect(await prisma.order.count()).toBe(0);
  });

  it('opens a payment page for an eligible real supplier', async () => {
    const { accessToken } = await signedIn({ zoneId: eg.id });
    const response = await http('post', '/api/v1/orders', { token: accessToken }).send({ packageId });
    expect(response.status).toBe(201);
    expect(cashly.created).toBe(1);
  });
});

describe('new customer: account created and signed in at checkout', () => {
  it('one request creates the account, signs it in, creates the order and opens the payment page', async () => {
    const res = await checkout(details());
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'nour@test.invalid', role: 'USER', emailVerified: true });
    expect(res.body.user).not.toHaveProperty('password');
    expect(typeof res.body.accessToken).toBe('string');
    expect(typeof res.body.refreshToken).toBe('string');
    // The tokens work at once: no login needed (the emailed code already proved the email)
    expect((await me(res.body.accessToken)).status).toBe(200);
    expect(res.body.payment).toMatchObject({ status: 'READY', amount: '500' });
    expect(res.body.payment.paymentUrl).toMatch(/^https:\/\/pay\.test\.invalid\//);
    // No token ever travels in the payment link
    expect(res.body.payment.paymentUrl).not.toContain(res.body.accessToken);
    expect(res.body.payment.paymentUrl).not.toContain(res.body.refreshToken);

    const order = await prisma.order.findUniqueOrThrow({ where: { id: res.body.order.id } });
    expect(order.userId).toBe(res.body.user.id);
    expect(order.status).toBe('PENDING_PAYMENT');
    expect(order.totalPrice.toFixed(2)).toBe('500.00'); // 250.00 × 2, priced by the server
    expect(order.paymentCurrency).toBe('EGP');
    // The sign-up code was used up: it can't create a second account
    const code = await prisma.signupEmailCode.findUniqueOrThrow({ where: { email: 'nour@test.invalid' } });
    expect(code.codeHash).toBe('void');
  });

  it("needs the emailed sign-up code: none, a wrong one or another email's code creates nothing", async () => {
    expect((await checkout(details({ emailCode: undefined }))).status).toBe(400);
    expect((await checkout(details({ emailCode: '000000' }))).status).toBe(400);
    await seedSignupCode('other@test.invalid', '135790');
    expect((await checkout(details({ emailCode: '135790' }))).status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
    expect(await prisma.order.count()).toBe(0);
  });

  it('the price can never come from the client: extra fields (price, user id, role) are refused', async () => {
    for (const extra of [
      { totalPrice: '1' },
      { unitPrice: '1' },
      { userId: randomUUID() },
      { role: 'ADMIN' },
    ]) {
      expect((await checkout(details(extra))).status).toBe(400);
    }
    expect(await prisma.user.count()).toBe(0);
  });

  it('the terms must be accepted', async () => {
    expect((await checkout(details({ acceptTerms: false }))).status).toBe(400);
    expect((await checkout(details({ acceptTerms: undefined }))).status).toBe(400);
  });

  it('an unknown or not-for-sale package creates no account', async () => {
    expect((await checkout(details({ packageId: randomUUID() }))).status).toBeGreaterThanOrEqual(400);
    const { pack } = await createCatalog({
      prices: [{ zoneId: sa.id, price: '20.00' }],
      offers: [{ providerId, priceUsd: '4.00' }],
    });
    // Priced only in Saudi Arabia: not sold in Egypt
    expect((await checkout(details({ packageId: pack.id }))).status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
    expect(await prisma.order.count()).toBe(0);
  });

  it('online payment off and not test mode: refused before any account is made', async () => {
    env.CASHLY_SECRET_KEY = '';
    expect((await checkout(details())).status).toBe(503);
    expect(await prisma.user.count()).toBe(0);
  });

  it('in test mode the order is paid at once, still signed in', async () => {
    await setSettings({ testMode: true });
    env.CASHLY_SECRET_KEY = '';
    const res = await checkout(details());
    expect(res.status).toBe(201);
    expect(res.body.payment.status).toBe('PAID');
    expect((await me(res.body.accessToken)).status).toBe(200);
  });
});

describe('payment failure and recovery', () => {
  it('the payment page failing keeps the account, the session and the order: retried signed in', async () => {
    cashly.fail = true;
    const res = await checkout(details());
    expect(res.status).toBe(201);
    expect(res.body.payment).toMatchObject({ status: 'UNAVAILABLE', paymentUrl: null });
    expect(res.body.payment.retryPath).toBe(`/api/v1/orders/me/${res.body.order.id}/pay`);
    expect((await me(res.body.accessToken)).status).toBe(200);

    cashly.fail = false;
    const pay = await http('post', res.body.payment.retryPath, { token: res.body.accessToken });
    expect(pay.status).toBe(200);
    expect(pay.body.paymentUrl).toMatch(/^https:\/\//);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.order.count()).toBe(1);
  });

  it('parallel "Pay" requests keep one payment page: every answer shows the same page', async () => {
    cashly.fail = true;
    const res = await checkout(details());
    cashly.fail = false;
    cashly.unique = true;
    const before = cashly.created;
    const pays = await Promise.all(
      Array.from({ length: 4 }, () =>
        http('post', res.body.payment.retryPath, { token: res.body.accessToken }),
      ),
    );
    cashly.unique = false;
    expect(pays.every((p) => p.status === 200)).toBe(true);
    const order = await prisma.order.findUniqueOrThrow({ where: { id: res.body.order.id } });
    expect(new Set(pays.map((p) => p.body.paymentUrl))).toEqual(new Set([order.paymentUrl]));
    expect(cashly.created - before).toBeGreaterThanOrEqual(1);
  });

  it('the same checkout sent again after a failure retries the page on the same order and account', async () => {
    const key = randomUUID();
    cashly.fail = true;
    const first = await checkout(details(), key);
    cashly.fail = false;
    const again = await checkout(details(), key);
    expect(again.status).toBe(201);
    expect(again.body.order.id).toBe(first.body.order.id);
    expect(again.body.payment.status).toBe('READY');
    expect(await prisma.user.count()).toBe(1);
  });

  it('abandoned or cancelled payment: the account stays, the order can be cancelled and the customer buys again', async () => {
    const res = await checkout(details());
    const token = res.body.accessToken;
    const cancel = await http('post', `/api/v1/orders/me/${res.body.order.id}/cancel`, { token });
    expect(cancel.status).toBe(200);
    expect(cancel.body.status).toBe('CANCELED');
    const next = await http('post', '/api/v1/orders', { token })
      .set('Idempotency-Key', randomUUID())
      .send({ packageId, quantity: 1 });
    expect(next.status).toBe(201);
    expect(next.body.paymentUrl).toMatch(/^https:\/\//);
    expect(await prisma.user.count()).toBe(1);
  });
});

describe('duplicate and concurrent checkouts', () => {
  it('the same request again returns the same order and account, with one payment page', async () => {
    const key = randomUUID();
    const first = await checkout(details(), key);
    const second = await checkout(details(), key);
    expect(second.status).toBe(201);
    expect(second.body.order.id).toBe(first.body.order.id);
    expect(second.body.user.id).toBe(first.body.user.id);
    expect(second.body.payment.paymentUrl).toBe(first.body.payment.paymentUrl);
    expect((await me(second.body.accessToken)).status).toBe(200);
    expect(cashly.created).toBe(1);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.order.count()).toBe(1);
  });

  it('a key replayed with another email or a wrong password is refused and signs no one in', async () => {
    const key = randomUUID();
    await checkout(details(), key);
    const wrongPassword = await checkout(details({ password: 'Not-The-Password-1' }), key);
    expect(wrongPassword.status).toBe(409);
    expect(wrongPassword.body).not.toHaveProperty('accessToken');
    const otherEmail = await checkout(details({ email: 'other@test.invalid', phone: '+201009999999' }), key);
    expect(otherEmail.status).toBe(409);
    expect(otherEmail.body).not.toHaveProperty('accessToken');
  });

  it('a replayed key never signs in an account that became staff', async () => {
    const key = randomUUID();
    const first = await checkout(details(), key);
    await prisma.user.update({ where: { id: first.body.user.id }, data: { role: 'ADMIN' } });
    const again = await checkout(details(), key);
    expect(again.status).toBe(409);
    expect(again.body).not.toHaveProperty('accessToken');
  });

  it('five parallel copies of one checkout: one account, one order, one invoice', async () => {
    const key = randomUUID();
    const results = await Promise.all(Array.from({ length: 5 }, () => checkout(details(), key)));
    expect(results.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
    expect(new Set(results.map((r) => r.body.order.id)).size).toBe(1);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.order.count()).toBe(1);
    const order = await prisma.order.findFirstOrThrow();
    expect(order.paymentInvoiceId).toBe(`ps_${order.id}`);
  });

  it('parallel checkouts with the same email but different keys: one account, the others told to log in', async () => {
    const results = await Promise.all(Array.from({ length: 4 }, () => checkout(details())));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    for (const r of results.filter((x) => x.status !== 201)) {
      expect(r.status).toBe(409);
      expect(r.body.error.details).toEqual({ code: 'ACCOUNT_EXISTS' });
    }
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.order.count()).toBe(1);
  });
});

describe('existing customer, not signed in', () => {
  it('an email or phone with an account: 409 ACCOUNT_EXISTS, no account, password untouched, no tokens', async () => {
    const existing = await createUser({ email: 'nour@test.invalid' });
    const res = await checkout(details());
    expect(res.status).toBe(409);
    expect(res.body.error.details).toEqual({ code: 'ACCOUNT_EXISTS' });
    expect(res.body).not.toHaveProperty('accessToken');
    const after = await prisma.user.findUniqueOrThrow({ where: { id: existing.id } });
    expect(after.password).toBe(existing.password);
    expect(await prisma.order.count()).toBe(0);

    await prisma.user.update({
      where: { id: existing.id },
      data: { phone: '+201001234567', email: 'x@test.invalid' },
    });
    const byPhone = await checkout(details());
    expect(byPhone.status).toBe(409);
    // The same answer for email and phone: it doesn't say which one is registered
    expect(byPhone.body.error.message).toBe(res.body.error.message);
  });

  it('logs in inline and orders signed in: the order belongs to the existing account', async () => {
    const existing = await createUser({ email: 'nour@test.invalid', zoneId: eg.id });
    const wrong = await http('post', '/api/v1/auth/login').send({
      email: 'nour@test.invalid',
      password: 'nope-nope-1',
    });
    expect(wrong.status).toBe(401);
    const login = await http('post', '/api/v1/auth/login').send({
      email: 'nour@test.invalid',
      password: PASSWORD,
    });
    expect(login.status).toBe(200);
    const order = await http('post', '/api/v1/orders', { token: login.body.accessToken })
      .set('Idempotency-Key', randomUUID())
      .send({ packageId, quantity: 1 });
    expect(order.status).toBe(201);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.body.id } })).userId).toBe(existing.id);
  });
});

describe('signed-in customer checkout (POST /orders)', () => {
  it('uses the account in the token, never a user id from the body', async () => {
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    const victim = await createUser({ zoneId: eg.id });
    const forged = await http('post', '/api/v1/orders', { token: accessToken }).send({
      packageId,
      userId: victim.id,
    });
    expect(forged.status).toBe(400);
    const res = await http('post', '/api/v1/orders', { token: accessToken }).send({ packageId });
    expect(res.status).toBe(201);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: res.body.id } })).userId).toBe(user.id);
  });

  it('an Idempotency-Key makes a retried or parallel order one order, only for its owner', async () => {
    const a = await signedIn({ zoneId: eg.id });
    const b = await signedIn({ zoneId: eg.id });
    const key = randomUUID();
    const send = (token: string) =>
      http('post', '/api/v1/orders', { token }).set('Idempotency-Key', key).send({ packageId });
    const results = await Promise.all([send(a.accessToken), send(a.accessToken), send(a.accessToken)]);
    expect(new Set(results.map((r) => r.body.id)).size).toBe(1);
    expect(await prisma.order.count()).toBe(1);
    expect((await send(b.accessToken)).status).toBe(409);
  });

  it('a blocked customer cannot check out with an old token', async () => {
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    expect((await http('post', '/api/v1/orders', { token: accessToken }).send({ packageId })).status).toBe(
      401,
    );
  });
});

describe('payment and ownership', () => {
  function webhook(token: string, orderId: string) {
    const raw = JSON.stringify({
      event: 'payment.confirmed',
      data: { sessionToken: token, merchantOrderId: `o_${orderId}`, expectedAmountPiasters: 50000 },
    });
    const t = Math.floor(Date.now() / 1000);
    const v1 = createHmac('sha256', process.env.CASHLY_WEBHOOK_SECRET!).update(`${t}.${raw}`).digest('hex');
    return http('post', '/api/v1/payments/cashly/webhook')
      .set('Content-Type', 'application/json')
      .set('X-Cashly-Signature', `t=${t},v1=${v1}`)
      .send(raw);
  }

  it('paid without email verification; only the buyer sees the order', async () => {
    const res = await checkout(details());
    const orderId = res.body.order.id;
    cashly.pages.set(`ps_${orderId}`, {
      status: 'paid',
      amountPiasters: 50000,
      currency: null,
      merchantOrderId: `o_${orderId}`,
    });
    expect((await webhook(`ps_${orderId}`, orderId)).status).toBe(200);
    const mine = await http('get', `/api/v1/orders/me/${orderId}`, { token: res.body.accessToken });
    expect(mine.status).toBe(200);
    expect(mine.body.status).toBe('PAID');
    expect(mine.body.paidAt).not.toBeNull();

    const stranger = await signedIn({ zoneId: eg.id });
    expect((await http('get', `/api/v1/orders/me/${orderId}`, { token: stranger.accessToken })).status).toBe(
      404,
    );
    expect((await http('get', '/api/v1/orders/me', { token: stranger.accessToken })).body.data).toHaveLength(
      0,
    );
  });
});
