import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runFulfillmentRound } from '../src/modules/orders/orders.fulfillment';
import { retry } from '../src/modules/orders/orders.service';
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
import { fakeAdapter, result } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake-cheap', 'fake-dear'],
}));

let cheap: ReturnType<typeof fakeAdapter>;
let dear: ReturnType<typeof fakeAdapter>;
let cat: Awaited<ReturnType<typeof createCatalog>>;
let zoneId: string;
let cheapId: string;
let token: string;

/** A paid order of the double package, placed through the API */
async function paid(quantity = 1) {
  const res = await http('post', '/api/v1/orders', { token }).send({ packageId: cat.pack.id });
  expect(res.status).toBe(201);
  await prisma.order.update({
    where: { id: res.body.id },
    data: { status: 'PAID', paidAt: new Date(), quantity },
  });
  return res.body as { id: string; deliverTimes: number; totalPrice: string };
}
const reload = (id: string) =>
  prisma.order.findUniqueOrThrow({ where: { id }, include: { attempts: { orderBy: { createdAt: 'asc' } } } });
const quantities = (a: ReturnType<typeof fakeAdapter>) => a.placeOrder.mock.calls.map(([, i]) => i.quantity);
const ok = () => result('COMPLETED', { price: '4.00', currency: 'USD' });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  cheap = fakeAdapter();
  dear = fakeAdapter();
  cheap.adapter.topupQuantity = true;
  cheap.answerPlace(ok);
  dear.answerPlace(ok);
  adapters.set('fake-cheap', cheap.adapter);
  adapters.set('fake-dear', dear.adapter);
  zoneId = (await createZone('EG', 'EGP')).id;
  cheapId = (await createProvider('fake-cheap')).id;
  cat = await createCatalog({
    kind: 'TOPUP',
    prices: [{ zoneId, price: '450.00' }],
    offers: [
      { providerId: cheapId, priceUsd: '4.00' },
      { providerId: (await createProvider('fake-dear')).id, priceUsd: '5.00' },
    ],
  });
  await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { deliverTimes: 2 } });
  await setSettings({ autoFulfill: true, tryNextProvider: true, testMode: false });
  token = (await signedIn({ zoneId })).accessToken;
});

describe('a double', () => {
  it('is one price, one supplier order of 2, and costs twice', async () => {
    const o = await paid();
    expect(o).toMatchObject({ deliverTimes: 2, totalPrice: '450' });
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2]);
    const done = await reload(o.id);
    expect(done.status).toBe('COMPLETED');
    expect(Number(done.costUsd)).toBe(8);
  });

  it('two doubles are two supplier orders of 2, one after the other', async () => {
    cheap.answerPlace(() => result('PROCESSING'));
    const o = await paid(2);
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2]);
    await prisma.orderAttempt.updateMany({ data: { status: 'COMPLETED' } });
    cheap.answerPlace(ok);
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2, 2]);
    expect((await reload(o.id)).status).toBe('COMPLETED');
  });

  it('goes as two single orders where the supplier takes no quantity, the second after the first arrived', async () => {
    cheap.adapter.topupQuantity = false;
    cheap.answerPlace(() => result('PROCESSING'));
    const o = await paid();
    await runFulfillmentRound();
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([1]);
    await prisma.orderAttempt.updateMany({ data: { status: 'COMPLETED' } });
    cheap.answerPlace(ok);
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([1, 1]);
    expect((await reload(o.id)).status).toBe('COMPLETED');
  });

  it('a supplier that refuses 2 at once gets two orders of 1', async () => {
    cheap.answerPlace((i) => (i.quantity === 2 ? result('REJECTED', { error: 'max 1' }) : ok()));
    const o = await paid();
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2, 1, 1]);
    expect(dear.placeOrder).not.toHaveBeenCalled();
    const done = await reload(o.id);
    expect(done.status).toBe('COMPLETED');
    expect(new Set(done.attempts.map((a) => a.transactionId)).size).toBe(3);
  });

  it('no clear answer: nothing more is bought', async () => {
    cheap.answerPlace(() => result('UNKNOWN'));
    const o = await paid();
    await runFulfillmentRound();
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2]);
    expect(dear.placeOrder).not.toHaveBeenCalled();
    expect((await reload(o.id)).status).toBe('PROCESSING');
  });

  it('only one of the two arrived: support is told, and a retry buys just the other', async () => {
    cheap.answerPlace(() => ({ ...ok(), delivered: 1, error: 'delivered 1 of 2' }));
    const o = await paid();
    await runFulfillmentRound();
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2]);
    const half = await reload(o.id);
    expect(half.status).toBe('FAILED');
    expect(half.failureReason).toContain('Only 1 of 2 delivered');
    expect(Number(half.costUsd)).toBe(4);
    const mine = await http('get', `/api/v1/orders/me/${o.id}`, { token });
    expect(mine.body).toMatchObject({ deliveredUnits: 1, deliverTimes: 2 });

    cheap.answerPlace(ok);
    await retry(o.id);
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2, 1]);
    expect((await reload(o.id)).status).toBe('COMPLETED');
  });

  it('the second one failing leaves the first counted', async () => {
    cheap.adapter.topupQuantity = false;
    let n = 0;
    cheap.answerPlace(() => (++n === 1 ? ok() : result('REJECTED', { error: 'no' })));
    dear.answerPlace(() => result('REJECTED', { error: 'no' }));
    const o = await paid();
    await runFulfillmentRound();
    expect((await reload(o.id)).failureReason).toContain('Only 1 of 2 delivered');
  });

  it('starts at a supplier whose balance pays for both', async () => {
    await prisma.provider.update({
      where: { id: cheapId },
      data: { balance: 5, balanceCurrency: 'USD', balanceCheckedAt: new Date() },
    });
    await paid();
    await runFulfillmentRound();
    // The one left fits the cheap supplier's balance again
    expect(quantities(dear)).toEqual([1]);
    expect(quantities(cheap)).toEqual([1]);
  });

  it('an order keeps what it was sold as when the switch is turned off later', async () => {
    const o = await paid();
    await prisma.productPackage.update({ where: { id: cat.pack.id }, data: { deliverTimes: 1 } });
    await runFulfillmentRound();
    expect(quantities(cheap)).toEqual([2]);
    expect((await reload(o.id)).status).toBe('COMPLETED');
  });

  it('is for top-ups only', async () => {
    const admin = (await signedIn({ role: 'ADMIN' })).accessToken;
    const url = `/api/v1/products/${cat.product.id}/packages/${cat.pack.id}`;
    expect((await http('patch', url, { token: admin }).send({ deliverTimes: 3 })).status).toBe(400);
    await prisma.product.update({ where: { id: cat.product.id }, data: { kind: 'GIFT_CARD' } });
    expect((await http('patch', url, { token: admin }).send({ deliverTimes: 2 })).status).toBe(400);
  });
});
