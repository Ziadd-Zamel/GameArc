import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashToken, generateToken } from '../src/lib/tokens';
import { sealCode } from '../src/lib/code-vault';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import { runFulfillmentRound } from '../src/modules/orders/orders.fulfillment';
import { checkUnpaidInvoices } from '../src/modules/payments/payments.service';
import {
  createCatalog,
  createOrder,
  createProvider,
  createUser,
  createZone,
  PASSWORD,
  prisma,
  resetDb,
  setSettings,
  signedIn,
} from './helpers/db';
import { fakeAdapter, result } from './helpers/fake-provider';
import { http } from './helpers/http';

/** One regression test (at least) per problem found in the 2026-12 security audit; the ids are the report's */

vi.mock('../src/lib/mailer', () => ({ sendMail: vi.fn(), sendMailInBackground: vi.fn() }));

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake-cheap', 'fake-dear', 'g2bulk'],
}));

/** Cashly, faked: pages it made, and what it says about each */
const cashly = vi.hoisted(() => ({ made: 0, pages: new Map<string, unknown>() }));
vi.mock('../src/modules/payments/cashly', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/modules/payments/cashly')>();
  return {
    ...real,
    cashlyConfigured: () => true,
    cashlySandbox: () => false,
    getPayment: vi.fn(async (token: string) => {
      const page = cashly.pages.get(token);
      if (!page) throw new Error('unknown page');
      return page;
    }),
    createPaymentPage: vi.fn(async () => {
      const token = `ps_new_${++cashly.made}`;
      cashly.pages.set(token, {
        status: 'unpaid',
        amountPiasters: null,
        currency: null,
        merchantOrderId: null,
      });
      await new Promise((r) => setTimeout(r, 30));
      return { token, payUrl: `https://pay.test.invalid/${token}`, currency: 'EGP' };
    }),
  };
});

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60_000;
let zoneId = '';
let cheap: ReturnType<typeof fakeAdapter>;
let dear: ReturnType<typeof fakeAdapter>;

beforeEach(async () => {
  await resetDb();
  cashly.pages.clear();
  cashly.made = 0;
  adapters.clear();
  cheap = fakeAdapter();
  dear = fakeAdapter();
  adapters.set('fake-cheap', cheap.adapter);
  adapters.set('fake-dear', dear.adapter);
  zoneId = (await createZone('EG', 'EGP')).id;
  await setSettings({ autoFulfill: true, tryNextProvider: true, testMode: false });
});

async function catalog(price = '250.00', cheapSlug = 'fake-cheap') {
  const a = await createProvider(cheapSlug);
  const b = await createProvider('fake-dear');
  return createCatalog({
    prices: [{ zoneId, price }],
    offers: [
      { providerId: a.id, priceUsd: '4.00' },
      { providerId: b.id, priceUsd: '5.00' },
    ],
  });
}

describe('GA-SEC-01: changing an account email', () => {
  it('kills a reset link already sent to the old address', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const user = await createUser({ email: 'old@test.invalid' });
    const token = generateToken();
    await prisma.token.create({
      data: {
        tokenHash: hashToken(token),
        type: 'RESET_PASSWORD',
        userId: user.id,
        expiresAt: new Date(Date.now() + 30 * MINUTE_MS),
      },
    });
    const change = await http('patch', `/api/v1/users/${user.id}`, { token: admin.accessToken }).send({
      email: 'new@test.invalid',
    });
    expect(change.status).toBe(200);
    const res = await http('post', '/api/v1/auth/reset-password').send({
      token,
      password: 'Taken-Over-Pass-1',
    });
    expect(res.status).toBe(400);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after.emailVerifiedAt).toBeNull();
    expect(after.password).toBe(user.password);
  });
});

describe('GA-SEC-02: the longest a sign-in lasts', () => {
  it.each([
    ['USER', 179, 181],
    ['ADMIN', 29, 31],
  ] as const)('%s: works on day %i, not on day %i', async (role, before, after) => {
    const { accessToken, refreshToken, user } = await signedIn({ role });
    const age = (days: number) =>
      prisma.userSession.updateMany({
        where: { userId: user.id },
        data: { createdAt: new Date(Date.now() - days * DAY_MS) },
      });
    const me = () => http('get', '/api/v1/users/me', { token: accessToken });
    await age(before);
    expect((await me()).status).toBe(200);
    await age(after);
    expect((await me()).status).toBe(401);
    expect((await http('post', '/api/v1/auth/refresh').send({ refreshToken })).status).toBe(401);
    await age(before);
    expect((await http('post', '/api/v1/auth/refresh').send({ refreshToken })).status).toBe(200);
  });
});

describe('GA-SEC-03: the activity log', () => {
  it.each(['/api/v1/users/ID/', '/api/v1/Users/ID'])('records a change made through %s', async (path) => {
    const admin = await signedIn({ role: 'ADMIN' });
    const user = await createUser();
    const res = await http('patch', path.replace('ID', user.id), { token: admin.accessToken }).send({
      isActive: false,
    });
    expect(res.status).toBe(200);
    await vi.waitFor(async () =>
      expect(await prisma.activityLog.count({ where: { action: 'user.blocked', targetId: user.id } })).toBe(
        1,
      ),
    );
  });

  it('records an account made through /api/v1/users//', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const res = await http('post', '/api/v1/users//', { token: admin.accessToken }).send({
      email: 'quiet@test.invalid',
      password: 'Quiet-Account-1',
    });
    expect(res.status).toBe(201);
    await vi.waitFor(async () =>
      expect(await prisma.activityLog.count({ where: { targetId: res.body.id } })).toBe(1),
    );
  });
});

describe('GA-SEC-04: unsigned payment webhooks', () => {
  it('cannot fill the activity log', async () => {
    for (let i = 0; i < 25; i++) {
      const res = await http('post', '/api/v1/payments/cashly/webhook')
        .set('X-Cashly-Signature', 't=1,v1=00')
        .send('{}');
      expect(res.status).toBe(401);
    }
    await new Promise((r) => setTimeout(r, 200));
    expect(
      await prisma.activityLog.count({ where: { action: 'payment.bad_signature' } }),
    ).toBeLessThanOrEqual(1);
  });
});

describe('GA-SEC-05: a new payment page for an old order', () => {
  async function oldOrder(cat: Awaited<ReturnType<typeof catalog>>) {
    const buyer = await signedIn({ zoneId });
    const order = await createOrder({
      userId: buyer.user.id,
      zoneId,
      packageId: cat.pack.id,
      productId: cat.product.id,
      totalPrice: '250.00',
    });
    return {
      order,
      pay: () => http('post', `/api/v1/orders/me/${order.id}/pay`, { token: buyer.accessToken }).send({}),
    };
  }

  it('is made while the package is still sold at that price', async () => {
    const { pay } = await oldOrder(await catalog());
    expect((await pay()).status).toBe(200);
  });

  it('is refused once the price went up', async () => {
    const cat = await catalog();
    const { pay } = await oldOrder(cat);
    await prisma.packagePrice.updateMany({ where: { packageId: cat.pack.id }, data: { price: '900.00' } });
    const res = await pay();
    expect(res.status).toBe(409);
    expect(res.body.error.details.code).toBe('PRICE_CHANGED');
    expect(cashly.made).toBe(0);
  });

  it('is refused once the package or its product is off sale', async () => {
    const cat = await catalog();
    const { pay } = await oldOrder(cat);
    await prisma.product.update({ where: { id: cat.product.id }, data: { isActive: false } });
    expect((await pay()).body.error.details.code).toBe('OUT_OF_STOCK');
    await prisma.product.update({ where: { id: cat.product.id }, data: { isActive: true } });
    await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { isActive: false } });
    expect((await pay()).body.error.details.code).toBe('OUT_OF_STOCK');
    expect(cashly.made).toBe(0);
  });

  it('asks the supplier about both units of a double', async () => {
    const quoteOrder = vi.fn(async () => undefined);
    cheap.adapter.quoteOrder = quoteOrder;
    const { order, pay } = await oldOrder(await catalog());
    await prisma.order.update({
      where: { id: order.id },
      data: { deliverTimes: 2, checkoutData: { liveSupplierQuote: 'required' } },
    });
    expect((await pay()).status).toBe(200);
    expect(quoteOrder).toHaveBeenCalledWith(expect.anything(), 2, expect.anything());
  });

  it('parallel requests after the page expired all get the same new page (GA-SEC-07)', async () => {
    const { order, pay } = await oldOrder(await catalog());
    cashly.pages.set('ps_old', { status: 'cancelled' });
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentInvoiceId: 'ps_old', paymentUrl: 'https://pay.test.invalid/old' },
    });
    const urls = (await Promise.all([pay(), pay(), pay(), pay()])).map((r) => r.body.paymentUrl);
    expect(new Set(urls).size).toBe(1);
    expect(urls[0]).toBe((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).paymentUrl);
  });
});

describe('GA-SEC-06: supplier purchases without a clear answer', () => {
  async function paidOrder(cheapSlug?: string) {
    const cat = await catalog('250.00', cheapSlug);
    const user = await createUser({ zoneId });
    return createOrder({
      userId: user.id,
      zoneId,
      packageId: cat.pack.id,
      productId: cat.product.id,
      status: 'PAID',
      paidAt: new Date(),
    });
  }
  const attempts = () => prisma.orderAttempt.findMany({ orderBy: { createdAt: 'asc' } });
  const age = (minutes: number) =>
    prisma.orderAttempt.updateMany({
      data: {
        createdAt: new Date(Date.now() - minutes * MINUTE_MS),
        checkedAt: new Date(Date.now() - 6 * MINUTE_MS),
      },
    });

  it('"no such order" soon after a timeout is not trusted: nothing is bought elsewhere', async () => {
    cheap.answerPlace(() => result('UNKNOWN', { error: 'timed out' }));
    cheap.answerCheck(() => ({ ...result('REJECTED', { error: 'no such order' }), providerOrderId: null }));
    await paidOrder();
    await runFulfillmentRound();
    await age(1);
    await runFulfillmentRound();
    expect(cheap.checkOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();
    expect((await attempts())[0]!.status).toBe('UNKNOWN');

    // Ten minutes on, the same answer is final: the next supplier delivers
    await age(11);
    await runFulfillmentRound();
    expect(dear.placeOrder).toHaveBeenCalledTimes(1);
  });

  it('support cannot fail a purchase whose call is still running', async () => {
    const admin = await signedIn({ role: 'ADMIN' });
    const order = await paidOrder();
    let status = 0;
    cheap.answerPlace(async () => {
      const [a] = await attempts();
      const res = await http('post', `/api/v1/orders/${order.id}/attempts/${a!.id}/mark-failed`, {
        token: admin.accessToken,
      }).send({});
      status = res.status;
      return result('COMPLETED', { codes: ['ONCE'] });
    });
    await runFulfillmentRound();
    expect(status).toBe(409);
    const done = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(done.status).toBe('COMPLETED');
    expect(done.deliveredCodes).toHaveLength(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();
  });

  it('a purchase already recorded by another round is never sent again (G2Bulk ids are fixed too)', async () => {
    const g2 = fakeAdapter();
    adapters.set('g2bulk', g2.adapter);
    const order = await paidOrder('g2bulk');
    await runFulfillmentRound();
    const [first] = await attempts();
    expect(first!.transactionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/);
    // The same purchase of the same order again: refused by the unique id, before any supplier call
    const other = await createUser();
    const elsewhere = await createOrder({
      userId: other.id,
      zoneId,
      status: 'COMPLETED',
      paidAt: new Date(),
    });
    await prisma.orderAttempt.update({ where: { id: first!.id }, data: { orderId: elsewhere.id } });
    await prisma.order.update({ where: { id: order.id }, data: { status: 'PAID' } });
    await runFulfillmentRound();
    expect(g2.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();
  });

  it('a Cashly outage never holds up the delivery of a paid order', async () => {
    const order = await paidOrder();
    await createOrder({ userId: order.userId, zoneId, paymentInvoiceId: 'ps_slow' });
    let answer = () => {};
    cashly.pages.set('ps_slow', new Promise((r) => (answer = () => r({ status: 'unpaid' }))));
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 5 * MINUTE_MS); // past the check's own pacing
    await runFulfillmentRound().finally(() => vi.useRealTimers());
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe('COMPLETED');
    answer();
    await new Promise((r) => setTimeout(r, 100));
  });

  it('test orders use supplier ids of their own', async () => {
    const order = await paidOrder();
    await prisma.order.update({ where: { id: order.id }, data: { isTest: true } });
    await runFulfillmentRound();
    expect((await attempts())[0]!.transactionId).toBe(`GAT${order.number}-1`);
  });

  it('a password echoed by a status check is masked', async () => {
    cheap.answerPlace(() => result('UNKNOWN'));
    cheap.answerCheck(() => result('UNKNOWN', { error: 'bad login Secret-Game-Pass' }));
    const order = await paidOrder();
    await prisma.order.update({
      where: { id: order.id },
      data: { checkoutData: { PASSWORD: sealCode('Secret-Game-Pass') } },
    });
    await runFulfillmentRound();
    await age(1);
    await runFulfillmentRound();
    expect((await attempts())[0]!.error).toBe('bad login ********');
  });
});

describe('GA-SEC-08: unpaid order limit', () => {
  it('parallel orders cannot pass it', async () => {
    const cat = await catalog();
    const buyer = await signedIn({ zoneId });
    const res = await Promise.all(
      Array.from({ length: 9 }, () =>
        http('post', '/api/v1/orders', { token: buyer.accessToken }).send({
          packageId: cat.pack.id,
          quantity: 1,
          fields: {},
        }),
      ),
    );
    expect(res.filter((r) => r.status === 201)).toHaveLength(5);
    expect(await prisma.order.count({ where: { userId: buyer.user.id } })).toBe(5);
  });

  it('a double click on the last order it allows answers both with that order', async () => {
    const cat = await catalog();
    const buyer = await signedIn({ zoneId });
    for (let i = 0; i < 4; i++) await createOrder({ userId: buyer.user.id, zoneId });
    const send = () =>
      http('post', '/api/v1/orders', { token: buyer.accessToken })
        .set('Idempotency-Key', '7b0c1f0e-3f55-4d7e-9a51-0d6f2f1c9a10')
        .send({ packageId: cat.pack.id, quantity: 1, fields: {} });
    const [a, b] = await Promise.all([send(), send()]);
    expect([a.status, b.status]).toEqual([201, 201]);
    expect(a.body.id).toBe(b.body.id);
  });
});

describe('GA-SEC-09: a page paid just before the customer cancelled, its webhook lost', () => {
  it('is found by the status check and noted for support, once', async () => {
    const user = await createUser({ zoneId });
    const order = await createOrder({
      userId: user.id,
      zoneId,
      status: 'CANCELED',
      paymentInvoiceId: 'ps_paid',
      paymentAmount: '150',
    });
    cashly.pages.set('ps_paid', {
      status: 'paid',
      amountPiasters: 15000,
      currency: null,
      merchantOrderId: `o_${order.id}`,
    });
    // The check paces itself: later on the clock than any check before
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 10 * MINUTE_MS);
    await checkUnpaidInvoices().finally(() => vi.useRealTimers());
    const now = await prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(now.status).toBe('CANCELED');
    expect(now.adminNote).toMatch(/after it was cancelled/);
    expect(now.paymentUrl).toBeNull();
  });
});

describe('GA-SEC-10: a package saved with price 0', () => {
  it('is not sold', async () => {
    const cat = await catalog('0');
    const buyer = await signedIn({ zoneId });
    const res = await http('post', '/api/v1/orders', { token: buyer.accessToken }).send({
      packageId: cat.pack.id,
      quantity: 1,
      fields: {},
    });
    expect(res.status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
  });
});

describe('GA-SEC-11: wrong passwords on the store login', () => {
  it('never lock staff out of the dashboard', async () => {
    const admin = await createUser({ role: 'ADMIN', email: 'boss@test.invalid' });
    const last = [];
    for (let i = 0; i < 22; i++) {
      last.push(
        (await http('post', '/api/v1/auth/login').send({ email: admin.email, password: 'wrong-Pass-1' }))
          .status,
      );
    }
    expect(last.at(-1)).toBe(429);
    const res = await http('post', '/api/v1/auth/admin/login').send({
      email: admin.email,
      password: PASSWORD,
    });
    expect(res.status).toBe(200);
  });
});
