import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import {
  createCatalog,
  createProvider,
  createZone,
  prisma,
  resetDb,
  setSettings,
  signedIn,
} from './helpers/db';
import { fakeAdapter } from './helpers/fake-provider';
import { http } from './helpers/http';

// A supplier that has the item in stock (the real adapters would call the suppliers' APIs)
const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake', 'fake-cheap', 'fake-dear'],
}));

let eg: { id: string };
let sa: { id: string };
let providerId = '';

const place = (token: string, body: Record<string, unknown>) =>
  http('post', '/api/v1/orders', { token }).send(body);

/** A package at 250.00 EGP in Egypt and 20.00 SAR in Saudi Arabia, in stock at one supplier */
const catalog = (extra: Partial<Parameters<typeof createCatalog>[0]> = {}) =>
  createCatalog({
    prices: [
      { zoneId: eg.id, price: '250.00' },
      { zoneId: sa.id, price: '20.00' },
    ],
    offers: [{ providerId, priceUsd: '4.00' }],
    ...extra,
  });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  adapters.set('fake', fakeAdapter().adapter);
  eg = await createZone('EG', 'EGP');
  sa = await createZone('SA', 'SAR');
  providerId = (await createProvider('fake')).id;
  await setSettings({ testMode: false, ordersEnabled: true, maintenanceMode: false, maxOrderQuantity: 10 });
});

describe('server-side price', () => {
  it('the order is priced from the package price in the customer country, times the quantity', async () => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    const res = await place(accessToken, { packageId: pack.id, quantity: 3 });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('PENDING_PAYMENT');
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.unitPrice.toFixed(2)).toBe('250.00');
    expect(order.totalPrice.toFixed(2)).toBe('750.00');
    expect(order.currency).toBe('EGP');
    expect(order.isTest).toBe(false);
  });

  it('a later price change does not change an order already placed', async () => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    await place(accessToken, { packageId: pack.id });
    await prisma.packagePrice.updateMany({ where: { packageId: pack.id }, data: { price: '1.00' } });
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.totalPrice.toFixed(2)).toBe('250.00');
  });
});

describe('client-side price manipulation', () => {
  it.each([
    ['unitPrice', { unitPrice: 1 }],
    ['totalPrice', { totalPrice: '0.01' }],
    ['currency', { currency: 'USD' }],
    ['status', { status: 'PAID' }],
    ['isTest', { isTest: true }],
  ])('a request carrying %s is refused and no order is made', async (_name, extra) => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    const res = await place(accessToken, { packageId: pack.id, ...extra });
    expect(res.status).toBe(400);
    expect(await prisma.order.count({ where: { userId: user.id } })).toBe(0);
  });

  it.each([0, -1, 1.5, 101])('quantity %s is refused', async (quantity) => {
    const { pack } = await catalog();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id, quantity })).status).toBe(400);
  });

  it('more than the store maximum per order is refused', async () => {
    await setSettings({ maxOrderQuantity: 2 });
    const { pack } = await catalog();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id, quantity: 3 })).status).toBe(400);
  });
});

describe('regional pricing', () => {
  it('a Saudi customer pays the SAR price in SAR', async () => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: sa.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(201);
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.totalPrice.toFixed(2)).toBe('20.00');
    expect(order.currency).toBe('SAR');
  });

  it('a package with no price in the customer country cannot be bought there', async () => {
    const { pack } = await createCatalog({
      prices: [{ zoneId: eg.id, price: '250.00' }],
      offers: [{ providerId, priceUsd: '4.00' }],
    });
    const { accessToken } = await signedIn({ zoneId: sa.id });
    const res = await place(accessToken, { packageId: pack.id });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/not sold in your country/);
  });

  it('a customer with no country buys in the one they pick, which is saved on the account', async () => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn();
    expect((await place(accessToken, { packageId: pack.id, zoneId: sa.id })).status).toBe(201);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).zoneId).toBe(sa.id);
    expect((await prisma.order.findFirstOrThrow({ where: { userId: user.id } })).currency).toBe('SAR');
  });

  it('a customer who has a country cannot switch to a cheaper one per order', async () => {
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id, zoneId: sa.id })).status).toBe(201);
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.currency).toBe('EGP');
    expect(order.totalPrice.toFixed(2)).toBe('250.00');
  });

  it('a country that is switched off cannot be bought in', async () => {
    const { pack } = await catalog();
    await prisma.zone.update({ where: { id: eg.id }, data: { isActive: false } });
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(400);
  });
});

describe('invalid package selection', () => {
  it('an id that is not a uuid is a validation error', async () => {
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: 'not-a-uuid' })).status).toBe(400);
  });

  it('a package that does not exist is not found', async () => {
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: '00000000-0000-4000-8000-000000000000' })).status).toBe(
      404,
    );
  });

  it.each([
    ['package', { packageActive: false }],
    ['product', { productActive: false }],
    ['category', { categoryActive: false }],
    ['region', { regionActive: false }],
  ])('a hidden %s cannot be bought by a customer', async (_name, hidden) => {
    const { pack } = await catalog(hidden);
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(404);
    expect(await prisma.order.count({ where: { userId: user.id } })).toBe(0);
  });

  it('a package no supplier has in stock is refused', async () => {
    const { pack } = await catalog({ offers: [{ providerId, priceUsd: '4.00', inStock: false }] });
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(409);
  });

  it('a package whose only supplier is switched off is refused', async () => {
    const { pack } = await catalog();
    await prisma.provider.update({ where: { id: providerId }, data: { isActive: false } });
    const { accessToken } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(409);
  });

  it('missing required checkout fields are refused; fields the product does not ask for are dropped', async () => {
    const { pack } = await catalog({ checkoutFields: [{ kind: 'PLAYER_ID', required: true }] });
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    const missing = await place(accessToken, { packageId: pack.id });
    expect(missing.status).toBe(400);
    expect(missing.body.error.details.missing).toEqual(['PLAYER_ID']);

    const ok = await place(accessToken, {
      packageId: pack.id,
      fields: { PLAYER_ID: '5123456789', USERNAME: 'not-asked-for' },
    });
    expect(ok.status).toBe(201);
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.checkoutData).toEqual({ PLAYER_ID: '5123456789' });
  });

  it('a player ID with characters outside the allowed set is refused', async () => {
    const { pack } = await catalog({ checkoutFields: [{ kind: 'PLAYER_ID', required: true }] });
    const { accessToken } = await signedIn({ zoneId: eg.id });
    const res = await place(accessToken, { packageId: pack.id, fields: { PLAYER_ID: '<script>' } });
    expect(res.status).toBe(400);
  });
});

describe('store state and account limits', () => {
  it('orders are refused while the store is in maintenance or orders are paused', async () => {
    const { pack } = await catalog();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    await setSettings({ maintenanceMode: true });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(503);
    await setSettings({ maintenanceMode: false, ordersEnabled: false });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(503);
  });

  it('a customer with 5 unpaid orders must pay or cancel before placing more', async () => {
    const { pack } = await catalog();
    const { accessToken } = await signedIn({ zoneId: eg.id });
    for (let i = 0; i < 5; i++) expect((await place(accessToken, { packageId: pack.id })).status).toBe(201);
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(409);
  });

  it('in test mode an order is marked as a test and paid at once (no money)', async () => {
    await setSettings({ testMode: true });
    const { pack } = await catalog();
    const { accessToken, user } = await signedIn({ zoneId: eg.id });
    expect((await place(accessToken, { packageId: pack.id })).status).toBe(201);
    const order = await prisma.order.findFirstOrThrow({ where: { userId: user.id } });
    expect(order.isTest).toBe(true);
    expect(order.status).toBe('PAID');
    expect(order.paymentMethod).toBe('TEST');
  });
});
