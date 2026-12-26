import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { amountOff } from '../src/modules/discounts/discounts.pricing';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import type { FirstPurchaseLevel } from '../src/modules/settings/settings.schema';
import {
  createCatalog,
  createProvider,
  createZone,
  prisma,
  resetDb,
  seedSignupCode,
  setSettings,
  SIGNUP_CODE,
  signedIn,
} from './helpers/db';
import { fakeAdapter } from './helpers/fake-provider';
import { http, nextIp } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake'],
}));
vi.mock('../src/lib/mailer', () => ({ sendMail: vi.fn(), sendMailInBackground: vi.fn() }));
// 50 EGP a dollar: the package (250 EGP, 4 USD) costs 200 EGP
vi.mock('../src/modules/exchange-rates/exchange-rates.service', () => ({
  getRates: async () => ({ base: 'USD', rates: { EGP: 50, USD: 1 }, updatedAt: new Date() }),
}));

let zoneId: string;
let admin: string;
let cat: Awaited<ReturnType<typeof createCatalog>>;

/** 15 EGP off any order, unless told otherwise */
const level = (l: Partial<FirstPurchaseLevel> = {}): FirstPurchaseLevel => ({
  from: 0,
  to: null,
  type: 'FIXED',
  value: 15,
  maxDiscount: null,
  ...l,
});
const D = (v: number | string) => new Prisma.Decimal(v);
const customer = async () => signedIn({ zoneId });
const order = (token: string, body: Record<string, unknown> = {}) =>
  http('post', '/api/v1/orders', { token }).send({
    packageId: cat.pack.id,
    fields: { PLAYER_ID: randomUUID().slice(0, 12) },
    ...body,
  });
const quote = (body: Record<string, unknown> = {}, token?: string, ip?: string) =>
  http('post', '/api/v1/orders/quote', { token, ip }).send({ packageId: cat.pack.id, ...body });
const coupon = (body: Record<string, unknown> = {}) =>
  http('post', '/api/v1/coupons', { token: admin }).send({
    code: 'SAVE10',
    type: 'FIXED',
    value: 10,
    ...body,
  });
const pay = (id: string) =>
  prisma.order.update({ where: { id }, data: { status: 'COMPLETED', paidAt: new Date() } });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  adapters.set('fake', fakeAdapter().adapter);
  zoneId = (await createZone('EG', 'EGP')).id;
  const provider = await createProvider('fake');
  cat = await createCatalog({
    kind: 'TOPUP',
    prices: [{ zoneId, price: '250.00' }],
    offers: [{ providerId: provider.id, priceUsd: '4.00' }],
    checkoutFields: [{ kind: 'PLAYER_ID', required: false }],
  });
  await setSettings({
    testMode: false,
    ordersEnabled: true,
    maintenanceMode: false,
    firstPurchaseEnabled: false,
    firstPurchaseLevels: [level({ from: 250 })],
    firstPurchaseTopupsOnly: true,
  });
  admin = (await signedIn({ role: 'ADMIN' })).accessToken;
});

describe('amountOff', () => {
  const rule = (type: 'FIXED' | 'PERCENT', value: number, max: number | null = null) => ({
    type,
    value: D(value),
    maxDiscount: max === null ? null : D(max),
  });
  it('takes an amount or a percentage off, to whole pounds, rounded up', () => {
    expect(amountOff(rule('FIXED', 10), D(250))!.total.toNumber()).toBe(240);
    expect(amountOff(rule('PERCENT', 5), D(259))!.total.toNumber()).toBe(247); // 246.05
    expect(amountOff(rule('PERCENT', 50, 30), D(500))!.amount.toNumber()).toBe(30);
  });
  it('is nothing when it rounds away or would be free', () => {
    expect(amountOff(rule('PERCENT', 1), D(50))).toBeNull();
    expect(amountOff(rule('FIXED', 300), D(250))).toBeNull();
  });
});

describe('a coupon', () => {
  it('lowers what the order costs, never its unit price, whatever case it is typed in', async () => {
    expect((await coupon()).status).toBe(201);
    const { accessToken } = await customer();
    const res = await order(accessToken, { couponCode: ' save10 ', expectedTotal: 240 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      unitPrice: '250',
      totalPrice: '240',
      discountAmount: '10',
      discountKind: 'COUPON',
      couponCode: 'SAVE10',
    });
  });

  it('refuses the order instead of charging the full price when the code does not work', async () => {
    const { accessToken } = await customer();
    const res = await order(accessToken, { couponCode: 'NOPE' });
    expect(res.status).toBe(409);
    expect(res.body.error.details.code).toBe('COUPON_INVALID');
    expect(await prisma.order.count()).toBe(0);
  });

  it.each([
    ['off', { isActive: false }, 'INVALID'],
    ['not started', { startsAt: new Date(Date.now() + 60_000).toISOString() }, 'INVALID'],
    ['ended', { endsAt: new Date(Date.now() - 60_000).toISOString() }, 'EXPIRED'],
    ['above the order', { minOrder: 300 }, 'MIN_ORDER'],
    ['for another product', { productIds: [randomUUID()] }, 'NOT_FOR_THIS'],
  ])('that is %s is not applied', async (_name, body, status) => {
    await coupon(body);
    const res = await quote({ couponCode: 'SAVE10' });
    expect(res.body).toMatchObject({ total: '250', discount: null, coupon: { status } });
  });

  it('never works on a double, shown or ordered', async () => {
    await coupon({ packageIds: [cat.pack.id] });
    await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { deliverTimes: 2 } });
    expect((await quote({ couponCode: 'SAVE10' })).body).toMatchObject({
      total: '250',
      discount: null,
      coupon: { status: 'NOT_FOR_THIS' },
    });
    const { accessToken } = await customer();
    const res = await order(accessToken, { couponCode: 'SAVE10' });
    expect(res.status).toBe(409);
    expect(await prisma.order.count()).toBe(0);
  });

  it('may sell below what the supplier charges: the owner decides', async () => {
    await coupon({ value: 100 });
    expect((await quote({ couponCode: 'SAVE10' })).body.total).toBe('150');
  });

  it.each(['categoryIds', 'productIds', 'packageIds'] as const)('works on its %s', async (key) => {
    const id = { categoryIds: cat.category.id, productIds: cat.product.id, packageIds: cat.pack.id }[key];
    await coupon({ [key]: [id] });
    expect((await quote({ couponCode: 'SAVE10' })).body.coupon.status).toBe('APPLIED');
  });

  it('the last use goes to one of two orders placed together', async () => {
    await coupon({ maxUses: 1 });
    const buyers = await Promise.all([customer(), customer(), customer()]);
    const done = await Promise.all(buyers.map((b) => order(b.accessToken, { couponCode: 'SAVE10' })));
    expect(done.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    expect(await prisma.order.count({ where: { discountKind: 'COUPON' } })).toBe(1);
  });

  it('a cancelled order gives its use back', async () => {
    await coupon({ maxUses: 1 });
    const { accessToken } = await customer();
    const first = await order(accessToken, { couponCode: 'SAVE10' });
    expect((await quote({ couponCode: 'SAVE10' })).body.coupon.status).toBe('USED_UP');
    await http('post', `/api/v1/orders/me/${first.body.id}/cancel`, { token: accessToken });
    expect((await quote({ couponCode: 'SAVE10' })).body.coupon.status).toBe('APPLIED');
  });

  it('counts uses per customer', async () => {
    await coupon({ maxUsesPerUser: 1 });
    const [a, b] = await Promise.all([customer(), customer()]);
    await order(a.accessToken, { couponCode: 'SAVE10' });
    expect((await quote({ couponCode: 'SAVE10' }, a.accessToken)).body.coupon.status).toBe('USED_BY_YOU');
    expect((await quote({ couponCode: 'SAVE10' }, b.accessToken)).body.coupon.status).toBe('APPLIED');
  });

  it('guessing codes is cut off; asking the price without a code is not', async () => {
    const ip = nextIp();
    for (let i = 0; i < 30; i++) await quote({ couponCode: `GUESS${i}` }, undefined, ip);
    expect((await quote({ couponCode: 'GUESS99' }, undefined, ip)).status).toBe(429);
    expect((await quote({}, undefined, ip)).status).toBe(200);
  });

  it('is refused above 100 percent, twice, or ending before it starts', async () => {
    expect((await coupon({ type: 'PERCENT', value: 101 })).status).toBe(400);
    const now = Date.now();
    const dates = { startsAt: new Date(now).toISOString(), endsAt: new Date(now - 1000).toISOString() };
    expect((await coupon(dates)).status).toBe(400);
    await coupon();
    expect((await coupon({ code: 'save10' })).status).toBe(409);
  });

  it('lists its uses and money given; deleting it keeps them on the order', async () => {
    const { id } = (await coupon({ productIds: [cat.product.id] })).body;
    const { accessToken } = await customer();
    const placed = await order(accessToken, { couponCode: 'SAVE10' });
    const list = await http('get', '/api/v1/coupons', { token: admin });
    expect(list.body.data[0]).toMatchObject({ uses: 1, discountGiven: 10, targets: [{ type: 'PRODUCT' }] });
    await http('delete', `/api/v1/coupons/${id}`, { token: admin });
    const kept = await prisma.order.findUniqueOrThrow({ where: { id: placed.body.id } });
    expect(kept).toMatchObject({ couponId: null, couponCode: 'SAVE10' });
  });
});

describe('the price the customer saw', () => {
  it('an order that would cost more is refused', async () => {
    const { accessToken } = await customer();
    const res = await order(accessToken, { expectedTotal: 235 });
    expect(res.status).toBe(409);
    expect(res.body.error.details.code).toBe('PRICE_CHANGED');
  });
});

describe('the first-purchase discount', () => {
  beforeEach(() => setSettings({ firstPurchaseEnabled: true }));

  it('comes by itself at the sign-up checkout and shows before it', async () => {
    expect((await quote()).body).toMatchObject({ total: '235', discount: { kind: 'FIRST_PURCHASE' } });
    // The public settings tell shoppers about it
    expect((await http('get', '/api/v1/settings/public')).body.firstPurchase).toMatchObject({
      levels: [{ from: 250, value: 15 }],
    });
    await setSettings({ testMode: true }); // no online payment in tests: a test order is paid at once
    await seedSignupCode('new@test.invalid');
    const res = await http('post', '/api/v1/checkout')
      .set('Idempotency-Key', randomUUID())
      .send({
        name: 'Nour Ali',
        email: 'new@test.invalid',
        phone: '+201001234567',
        password: 'Strong-Password-1',
        emailCode: SIGNUP_CODE,
        acceptTerms: true,
        packageId: cat.pack.id,
        fields: { PLAYER_ID: '777' },
        expectedTotal: 235,
      });
    expect(res.status).toBe(201);
    expect(res.body.order).toMatchObject({ totalPrice: '235', discountKind: 'FIRST_PURCHASE' });
  });

  it('is gone after a paid order, back after a refund', async () => {
    const { accessToken } = await customer();
    const first = await order(accessToken);
    expect(first.body.totalPrice).toBe('235');
    await pay(first.body.id);
    expect((await quote({}, accessToken)).body.total).toBe('250');
    await prisma.order.update({ where: { id: first.body.id }, data: { status: 'REFUNDED' } });
    expect((await quote({}, accessToken)).body.total).toBe('235');
  });

  it('is not given to another account for a player who bought before', async () => {
    const [a, b] = await Promise.all([customer(), customer()]);
    const first = await order(a.accessToken, { fields: { PLAYER_ID: 'ABC123' } });
    await pay(first.body.id);
    expect((await order(b.accessToken, { fields: { PLAYER_ID: 'abc123' } })).body.totalPrice).toBe('250');
  });

  it('one unpaid order holds it, and the customer is told which', async () => {
    const { accessToken } = await customer();
    const first = await order(accessToken);
    expect((await quote({}, accessToken)).body).toMatchObject({
      total: '250',
      firstPurchaseHeldBy: { id: first.body.id },
    });
    // The checkout is about to cancel it for this one
    const replacing = { replacesOrderId: first.body.id };
    expect((await quote(replacing, accessToken)).body.total).toBe('235');
    await http('post', `/api/v1/orders/me/${first.body.id}/cancel`, { token: accessToken });
    expect((await quote({}, accessToken)).body.total).toBe('235');
  });

  it('two accounts ordering together for one player: one gets it', async () => {
    const buyers = await Promise.all([customer(), customer(), customer()]);
    const done = await Promise.all(
      buyers.map((b) => order(b.accessToken, { fields: { PLAYER_ID: 'SAME-1' } })),
    );
    expect(done.map((r) => r.body.totalPrice).sort()).toEqual(['235', '250', '250']);
  });

  it('needs a level for the order, a top-up and a customer', async () => {
    await setSettings({ firstPurchaseLevels: [level({ from: 251 })] });
    expect((await quote()).body.total).toBe('250');
    await setSettings({ firstPurchaseLevels: [level({ to: 250 })] });
    expect((await quote()).body.total).toBe('250');
    await setSettings({ firstPurchaseLevels: [level()] });
    expect((await quote({}, admin)).body.total).toBe('250');
    await prisma.product.update({ where: { id: cat.product.id }, data: { kind: 'GIFT_CARD' } });
    expect((await quote()).body.total).toBe('250');
  });

  it('gives each order size its own discount', async () => {
    await setSettings({
      firstPurchaseLevels: [
        level({ from: 200, to: 500, value: 50 }),
        level({ to: 200, type: 'PERCENT', value: 5 }),
      ],
    });
    const at = async (price: number) => {
      await prisma.packagePrice.updateMany({ where: { packageId: cat.pack.id }, data: { price } });
      return (await quote()).body.total as string;
    };
    expect(await at(100)).toBe('95');
    expect(await at(199)).toBe('190'); // 189.05, up to a whole pound
    expect(await at(200)).toBe('150');
    expect(await at(499)).toBe('449');
    expect(await at(500)).toBe('500');
  });

  it('refuses levels that overlap, end before they start or take more than 100%', async () => {
    const save = (levels: FirstPurchaseLevel[]) =>
      http('put', '/api/v1/settings', { token: admin }).send({ firstPurchaseLevels: levels });
    expect((await save([level({ to: 200 }), level({ from: 199 })])).status).toBe(400);
    expect((await save([level(), level({ from: 300 })])).status).toBe(400);
    expect((await save([level({ from: 200, to: 200 })])).status).toBe(400);
    expect((await save([level({ type: 'PERCENT', value: 101 })])).status).toBe(400);
    expect((await save([level({ to: 200 }), level({ from: 200 })])).status).toBe(200);
  });

  it('never adds up with a coupon: the bigger one counts', async () => {
    await coupon();
    await coupon({ code: 'SAVE20', value: 20 });
    expect((await quote({ couponCode: 'SAVE10' })).body).toMatchObject({
      total: '235',
      coupon: { status: 'BEATEN' },
    });
    expect((await quote({ couponCode: 'SAVE20' })).body).toMatchObject({
      total: '230',
      coupon: { status: 'APPLIED' },
    });
  });
});

describe('saved game accounts', () => {
  it("lists the customer's own delivered ones, never a password, and forgets one", async () => {
    const [a, b] = await Promise.all([customer(), customer()]);
    const list = (token: string) =>
      http('get', `/api/v1/orders/me/accounts?productId=${cat.product.id}`, { token });
    for (const id of ['111', '222', '111']) {
      const o = await order(a.accessToken, { fields: { PLAYER_ID: id } });
      await pay(o.body.id);
    }
    await order(a.accessToken, { fields: { PLAYER_ID: '333' } }); // never paid
    await prisma.order.updateMany({
      where: { accountKey: '222' },
      data: { checkoutData: { PLAYER_ID: '222', PASSWORD: 'x' }, playerName: 'Nour' },
    });
    expect((await list(a.accessToken)).body).toEqual([
      { key: '111', fields: { PLAYER_ID: '111' }, playerName: null },
      { key: '222', fields: { PLAYER_ID: '222' }, playerName: 'Nour' },
    ]);
    expect((await list(b.accessToken)).body).toEqual([]);

    const forget = (token: string) =>
      http('post', '/api/v1/orders/me/accounts/remove', { token }).send({
        productId: cat.product.id,
        key: '111',
      });
    await forget(b.accessToken); // someone else's: nothing happens
    expect((await list(a.accessToken)).body).toHaveLength(2);
    expect((await forget(a.accessToken)).status).toBe(204);
    expect((await list(a.accessToken)).body).toHaveLength(1);
  });
});

describe('reviews', () => {
  const review = (id: string, token: string, body: object = { rating: 5, comment: 'Fast' }) =>
    http('post', `/api/v1/orders/me/${id}/review`, { token }).send(body);
  const shown = () => http('get', `/api/v1/store/products/${cat.product.slug}/reviews?limit=${limit++}`);
  let limit = 1; // the store's answers are cached for a few seconds, per page size

  it('only the buyer, only once delivered, only once; public after approval with the first name', async () => {
    const [a, b] = await Promise.all([customer(), customer()]);
    const { id } = (await order(a.accessToken)).body;
    expect((await review(id, a.accessToken)).status).toBe(409);
    await pay(id);
    expect((await review(id, b.accessToken)).status).toBe(404);
    expect((await review(id, a.accessToken, { rating: 6 })).status).toBe(400);
    expect((await review(id, a.accessToken)).status).toBe(201);
    expect((await review(id, a.accessToken)).status).toBe(409);
    expect((await shown()).body.count).toBe(0);

    const waiting = await http('get', '/api/v1/reviews?status=PENDING', { token: admin });
    expect(waiting.body.pending).toBe(1);
    await http('patch', `/api/v1/reviews/${waiting.body.data[0].id}`, { token: admin }).send({
      status: 'APPROVED',
    });
    const res = await shown();
    expect(res.body).toMatchObject({ count: 1, average: 5, data: [{ authorName: 'Test', comment: 'Fast' }] });
    expect(JSON.stringify(res.body)).not.toMatch(/User|orderId|@/);
  });

  it("a test order's review never shows in a real store", async () => {
    const { user } = await customer();
    const o = await prisma.order.create({
      data: {
        userId: user.id,
        zoneId,
        productId: cat.product.id,
        kind: 'TOPUP',
        productNameEn: 'P',
        productNameAr: 'P',
        packageNameEn: 'P',
        packageNameAr: 'P',
        regionCode: 'GLB',
        unitPrice: 1,
        totalPrice: 1,
        currency: 'EGP',
        status: 'COMPLETED',
        isTest: true,
        review: { create: { rating: 5, status: 'APPROVED' } },
      },
    });
    expect(o.isTest).toBe(true);
    expect((await shown()).body.count).toBe(0);
  });
});
