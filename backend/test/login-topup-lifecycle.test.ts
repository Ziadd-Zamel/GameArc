import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import { runFulfillmentRound } from '../src/modules/orders/orders.fulfillment';
import {
  LOGIN_MISSING,
  PASSWORD_RETENTION_MS,
  forgetOldPasswords,
} from '../src/modules/orders/orders.offers';
import { customerView, orderDraft, retry } from '../src/modules/orders/orders.service';
import { sealCode } from '../src/lib/code-vault';
import {
  createCatalog,
  createOrder,
  createProvider,
  createUser,
  createZone,
  prisma,
  resetDb,
  setSettings,
  signedIn,
} from './helpers/db';
import { fakeAdapter, result } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake'],
}));

const PW = 'S3cret pass ';
let fake: ReturnType<typeof fakeAdapter>;
let ids: { userId: string; zoneId: string; packageId: string; productId: string; directPackageId: string };

/** A paid login order whose stored fields are `data` */
async function loginOrder(data: Record<string, string>, status: 'PAID' | 'FAILED' = 'PAID') {
  const order = await createOrder({
    userId: ids.userId,
    zoneId: ids.zoneId,
    packageId: ids.packageId,
    productId: ids.productId,
    status,
    paidAt: new Date(),
  });
  return prisma.order.update({ where: { id: order.id }, data: { checkoutData: data } });
}
const reload = (id: string) => prisma.order.findUniqueOrThrow({ where: { id }, include: { attempts: true } });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  fake = fakeAdapter();
  adapters.set('fake', fake.adapter);
  const zone = await createZone('EG', 'EGP');
  const user = await createUser({ zoneId: zone.id });
  const provider = await createProvider('fake');
  const login = await createCatalog({
    kind: 'TOPUP',
    checkoutFields: [
      { kind: 'EMAIL', required: true },
      { kind: 'PASSWORD', required: true },
    ],
    prices: [{ zoneId: zone.id, price: '250.00' }],
    offers: [{ providerId: provider.id, priceUsd: '4.00' }],
  });
  const direct = await createCatalog({
    kind: 'TOPUP',
    checkoutFields: [{ kind: 'PLAYER_ID', required: true }],
    prices: [{ zoneId: zone.id, price: '250.00' }],
    offers: [{ providerId: provider.id, priceUsd: '4.00' }],
  });
  ids = {
    userId: user.id,
    zoneId: zone.id,
    packageId: login.pack.id,
    productId: login.product.id,
    directPackageId: direct.pack.id,
  };
  await setSettings({
    autoFulfill: true,
    tryNextProvider: true,
    testMode: false,
    ordersEnabled: true,
    maintenanceMode: false,
  });
});

describe('taking a login order', () => {
  it('stores the password encrypted and marks the order as a login order', async () => {
    const { draft } = await orderDraft(
      { id: ids.zoneId, currencyCode: 'EGP' },
      { packageId: ids.packageId, quantity: 1, fields: { EMAIL: 'a@b.co', PASSWORD: PW } },
    );
    const data = draft.checkoutData as Record<string, string>;
    expect(data.PASSWORD).toMatch(/^enc:v1:/);
    expect(JSON.stringify(data)).not.toContain('S3cret');
    expect(data.loginTopup).toBe('required');
  });

  it('refuses a password for a product that is not set up for login top-ups', async () => {
    const { accessToken } = await signedIn({ zoneId: ids.zoneId });
    const res = await http('post', '/api/v1/orders', { token: accessToken }).send({
      packageId: ids.directPackageId,
      fields: { PLAYER_ID: '12345', PASSWORD: PW },
    });
    expect(res.status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
  });

  it('never accepts a password in a player check', async () => {
    const { accessToken } = await signedIn({ zoneId: ids.zoneId });
    const res = await http('post', '/api/v1/orders/verify-player', { token: accessToken }).send({
      packageId: ids.directPackageId,
      fields: { PLAYER_ID: '12345', PASSWORD: PW },
    });
    expect(res.status).toBe(400);
  });
});

describe('fulfilling a login order', () => {
  it('sends the decrypted password once, then wipes it and keeps it hidden from the customer', async () => {
    const order = await loginOrder({ EMAIL: 'a@b.co', PASSWORD: sealCode(PW), loginTopup: 'required' });
    expect(customerView(order).fields.PASSWORD).toBe('********');
    await runFulfillmentRound();
    expect(fake.placeOrder).toHaveBeenCalledTimes(1);
    expect(fake.placeOrder.mock.calls[0]![1].fields.password).toBe(PW);
    const now = await reload(order.id);
    expect(now.status).toBe('COMPLETED');
    expect(now.checkoutData).toEqual({ EMAIL: 'a@b.co', loginTopup: 'required' });
    expect(customerView(now)).toMatchObject({ loginTopup: true, fields: { EMAIL: 'a@b.co' } });
    expect(customerView({ ...now, checkoutData: { PLAYER_ID: '1' } }).loginTopup).toBe(false);
  });

  it.each([
    ['wiped', { EMAIL: 'a@b.co', loginTopup: 'required' }],
    ['unreadable', { EMAIL: 'a@b.co', PASSWORD: 'enc:v1:AAAA:BBBB:CCCC', loginTopup: 'required' }],
  ])('a paid order whose password is %s is held for support, never sent', async (_name, data) => {
    const order = await loginOrder(data);
    await runFulfillmentRound();
    expect(fake.placeOrder).not.toHaveBeenCalled();
    let now = await reload(order.id);
    expect(now.status).toBe('FAILED');
    expect(now.failureReason).toBe(LOGIN_MISSING);
    expect(now.attempts).toHaveLength(0);
    // An admin retry can't send it either, and creates no supplier order
    await retry(order.id);
    await runFulfillmentRound();
    now = await reload(order.id);
    expect(fake.placeOrder).not.toHaveBeenCalled();
    expect(now.status).toBe('FAILED');
    expect(now.attempts).toHaveLength(0);
  });

  it('a cancelled unpaid order revived by a late payment is held, not sent without its password', async () => {
    const order = await loginOrder({ EMAIL: 'a@b.co', loginTopup: 'required' });
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'CANCELED', failureReason: 'Not paid in time', paidAt: null },
    });
    await prisma.order.update({ where: { id: order.id }, data: { status: 'PAID', paidAt: new Date() } });
    await runFulfillmentRound();
    expect(fake.placeOrder).not.toHaveBeenCalled();
    expect((await reload(order.id)).failureReason).toBe(LOGIN_MISSING);
  });

  it('takes the password out of a supplier error before saving it', async () => {
    fake.answerPlace((input) => result('REJECTED', { error: `bad login ${input.fields.password}` }));
    const order = await loginOrder({ EMAIL: 'a@b.co', PASSWORD: sealCode(PW), loginTopup: 'required' });
    await runFulfillmentRound();
    const now = await reload(order.id);
    expect(now.status).toBe('FAILED');
    expect(JSON.stringify(now)).not.toContain('S3cret');
    expect(now.attempts[0]!.error).toBe('bad login ********');
  });
});

describe('password retention', () => {
  it('a failed order keeps its password for a retry, until the retention limit', async () => {
    const fresh = await loginOrder({ PASSWORD: sealCode(PW), loginTopup: 'required' }, 'FAILED');
    const old = await loginOrder({ PASSWORD: sealCode(PW), loginTopup: 'required' }, 'FAILED');
    await prisma.order.update({
      where: { id: old.id },
      data: { createdAt: new Date(Date.now() - PASSWORD_RETENTION_MS - 60_000) },
    });
    await forgetOldPasswords();
    expect((await reload(fresh.id)).checkoutData).toHaveProperty('PASSWORD');
    expect((await reload(old.id)).checkoutData).toEqual({ loginTopup: 'required' });
  });

  it('a guest checkout loses its copy of the password once it is an order, or past the limit', async () => {
    const draft = { checkoutData: { EMAIL: 'a@b.co', PASSWORD: sealCode(PW), loginTopup: 'required' } };
    const base = {
      name: 'N',
      email: 'n@test.invalid',
      phone: '+201000000000',
      passwordHash: 'x',
      orderDraft: draft,
      totalPrice: '250.00',
      currency: 'EGP',
      expiresAt: new Date(Date.now() + 3_600_000),
    };
    const held = await prisma.checkoutSession.create({
      data: {
        ...base,
        idempotencyKey: 'held',
        paidAt: new Date(),
        createdAt: new Date(Date.now() - PASSWORD_RETENTION_MS - 60_000),
      },
    });
    const open = await prisma.checkoutSession.create({ data: { ...base, idempotencyKey: 'open' } });
    await forgetOldPasswords();
    const drafts = await prisma.checkoutSession.findMany({ select: { id: true, orderDraft: true } });
    const of = (id: string) => (drafts.find((d) => d.id === id)!.orderDraft as typeof draft).checkoutData;
    expect(of(held.id)).toEqual({ EMAIL: 'a@b.co', loginTopup: 'required' });
    expect(of(open.id)).toHaveProperty('PASSWORD');
  });
});
