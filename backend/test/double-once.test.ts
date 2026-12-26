import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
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
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake'],
}));
vi.mock('../src/lib/mailer', () => ({ sendMail: vi.fn(), sendMailInBackground: vi.fn() }));

let zoneId: string;
let cat: Awaited<ReturnType<typeof createCatalog>>;

const customer = async () => (await signedIn({ zoneId })).accessToken;
const order = (token: string, id: string, body: Record<string, unknown> = {}) =>
  http('post', '/api/v1/orders', { token }).send({
    packageId: cat.pack.id,
    fields: { PLAYER_ID: id },
    ...body,
  });
const taken = async (id: string, token?: string, body: Record<string, unknown> = {}) =>
  (
    await http('post', '/api/v1/orders/quote', { token }).send({
      packageId: cat.pack.id,
      fields: { PLAYER_ID: id },
      ...body,
    })
  ).body.doubleTaken;
const set = (id: string, status: 'COMPLETED' | 'REFUNDED' | 'CANCELED') =>
  prisma.order.update({ where: { id }, data: { status, paidAt: new Date() } });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  adapters.set('fake', fakeAdapter().adapter);
  zoneId = (await createZone('EG', 'EGP')).id;
  cat = await createCatalog({
    kind: 'TOPUP',
    prices: [{ zoneId, price: '450.00' }],
    offers: [{ providerId: (await createProvider('fake')).id, priceUsd: '4.00' }],
    checkoutFields: [{ kind: 'PLAYER_ID', required: true }],
  });
  await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { deliverTimes: 2 } });
  await setSettings({ testMode: false, ordersEnabled: true, maintenanceMode: false });
});

describe('a double is once per account', () => {
  it('refuses a customer who had it, for any player, and names their order', async () => {
    const token = await customer();
    expect(await taken('111', token)).toBeNull();
    const first = await order(token, '111');
    expect(first.status).toBe(201);
    await set(first.body.id, 'COMPLETED');
    expect(await taken('222', token)).toEqual({
      reason: 'USED',
      order: { id: first.body.id, number: first.body.number },
    });
    const again = await order(token, '222');
    expect(again.status).toBe(409);
    expect(again.body.error.details.code).toBe('DOUBLE_USED');
    expect(await prisma.order.count()).toBe(1);
  });

  it('refuses another customer, or nobody yet, for a player who had it, without naming the order', async () => {
    const first = await order(await customer(), 'ABC');
    await set(first.body.id, 'COMPLETED');
    expect(await taken('abc')).toEqual({ reason: 'GAME_ACCOUNT', order: null });
    const again = await order(await customer(), ' abc ');
    expect(again.status).toBe(409);
    expect(again.body.error.details.code).toBe('DOUBLE_GAME_ACCOUNT');
  });

  it('makes no account when a new customer checks out for a player who had it', async () => {
    const first = await order(await customer(), '777');
    await set(first.body.id, 'COMPLETED');
    await prisma.order.update({ where: { id: first.body.id }, data: { isTest: true } });
    await setSettings({ testMode: true });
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
      });
    expect(res.status).toBe(409);
    expect(res.body.error.details.code).toBe('DOUBLE_GAME_ACCOUNT');
    expect(await prisma.user.count({ where: { email: 'new@test.invalid' } })).toBe(0);
  });

  it('an unpaid order holds it until it is cancelled or replaced', async () => {
    const token = await customer();
    const first = await order(token, '111');
    expect(await taken('111', token)).toMatchObject({ reason: 'UNPAID', order: { id: first.body.id } });
    expect((await order(token, '111')).body.error.details.code).toBe('DOUBLE_UNPAID');
    expect(await taken('111', token, { replacesOrderId: first.body.id })).toBeNull();
    await set(first.body.id, 'CANCELED');
    expect((await order(token, '111')).status).toBe(201);
  });

  it('comes back after a refund, unless one of the two arrived', async () => {
    const token = await customer();
    const first = await order(token, '111');
    await set(first.body.id, 'REFUNDED');
    expect(await taken('111', token)).toBeNull();
    const provider = await prisma.provider.findFirstOrThrow();
    await prisma.orderAttempt.create({
      data: {
        orderId: first.body.id,
        providerId: provider.id,
        providerSku: 'x',
        itemName: 'x',
        transactionId: randomUUID(),
        status: 'COMPLETED',
      },
    });
    expect(await taken('111', token)).toMatchObject({ reason: 'USED' });
  });

  it('two orders at once: one wins', async () => {
    const [a, b] = await Promise.all([customer(), customer()]);
    const same = await Promise.all([order(a, '111'), order(b, '111')]);
    expect(same.map((r) => r.status).sort()).toEqual([201, 409]);
    const c = await customer();
    const mine = await Promise.all([order(c, '333'), order(c, '444')]);
    expect(mine.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it('is one per order, and leaves other packages and staff alone', async () => {
    const token = await customer();
    expect((await order(token, '111', { quantity: 2 })).status).toBe(400);
    const staff = (await signedIn({ role: 'ADMIN', zoneId })).accessToken;
    expect((await order(staff, '111')).status).toBe(201);
    expect((await order(staff, '111')).status).toBe(201);
    await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { deliverTimes: 1 } });
    expect((await order(token, '111')).status).toBe(201);
    expect((await order(token, '111')).status).toBe(201);
  });
});
