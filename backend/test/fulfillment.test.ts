import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import { runFulfillmentRound } from '../src/modules/orders/orders.fulfillment';
import { customerView } from '../src/modules/orders/orders.service';
import {
  createCatalog,
  createOrder,
  createProvider,
  createUser,
  createZone,
  prisma,
  resetDb,
  setSettings,
} from './helpers/db';
import { fakeAdapter, result } from './helpers/fake-provider';

// The real adapters call the suppliers' APIs: replaced by fakes the tests control
const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake', 'fake-cheap', 'fake-dear'],
}));

let cheap: ReturnType<typeof fakeAdapter>;
let dear: ReturnType<typeof fakeAdapter>;
let ids: {
  userId: string;
  zoneId: string;
  packageId: string;
  productId: string;
  cheapId: string;
  dearId: string;
};

/** A paid order for the package two fake suppliers sell: "cheap" at 4 USD, "dear" at 5 USD */
const paidOrder = (extra: Partial<Parameters<typeof createOrder>[0]> = {}) =>
  createOrder({
    userId: ids.userId,
    zoneId: ids.zoneId,
    packageId: ids.packageId,
    productId: ids.productId,
    status: 'PAID',
    paidAt: new Date(),
    ...extra,
  });

const reload = (id: string) =>
  prisma.order.findUniqueOrThrow({ where: { id }, include: { attempts: { orderBy: { createdAt: 'asc' } } } });

beforeEach(async () => {
  await resetDb();
  adapters.clear();
  cheap = fakeAdapter();
  dear = fakeAdapter();
  adapters.set('fake-cheap', cheap.adapter);
  adapters.set('fake-dear', dear.adapter);

  const zone = await createZone('EG', 'EGP');
  const user = await createUser({ zoneId: zone.id });
  const cheapProvider = await createProvider('fake-cheap');
  const dearProvider = await createProvider('fake-dear');
  const catalog = await createCatalog({
    prices: [{ zoneId: zone.id, price: '250.00' }],
    offers: [
      { providerId: dearProvider.id, priceUsd: '5.00' },
      { providerId: cheapProvider.id, priceUsd: '4.00' },
    ],
  });
  ids = {
    userId: user.id,
    zoneId: zone.id,
    packageId: catalog.pack.id,
    productId: catalog.product.id,
    cheapId: cheapProvider.id,
    dearId: dearProvider.id,
  };
  await setSettings({ autoFulfill: true, tryNextProvider: true, testMode: false });
});

describe('a paid order', () => {
  it('is bought from the cheapest supplier once and completed, with its codes stored encrypted', async () => {
    cheap.answerPlace(() => result('COMPLETED', { codes: ['ABCD-1234'], price: '4.00', currency: 'USD' }));
    const order = await paidOrder();
    await runFulfillmentRound();

    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();
    const done = await reload(order.id);
    expect(done.status).toBe('COMPLETED');
    expect(done.deliveredCodes).toHaveLength(1);
    expect(done.deliveredCodes[0]).toMatch(/^enc:v1:/);
    expect(done.deliveredCodes[0]).not.toContain('ABCD-1234');
    expect(customerView(done).codes).toEqual(['ABCD-1234']);
  });

  it('records the attempt before calling the supplier, with a unique transaction id', async () => {
    let attemptsSeenDuringCall = -1;
    cheap.answerPlace(async () => {
      attemptsSeenDuringCall = await prisma.orderAttempt.count();
      return result('COMPLETED', { codes: ['X'] });
    });
    const order = await paidOrder();
    await runFulfillmentRound();
    expect(attemptsSeenDuringCall).toBe(1);
    const { attempts } = await reload(order.id);
    expect(attempts[0]!.transactionId).toBe(`GA${order.number}-1`);
  });

  it('a quantity of 2 is bought twice and both codes delivered', async () => {
    let n = 0;
    cheap.answerPlace(() => result('COMPLETED', { codes: [`CODE-${++n}`] }));
    const order = await paidOrder({ quantity: 2 });
    await runFulfillmentRound();
    expect(cheap.placeOrder).toHaveBeenCalledTimes(2);
    expect(customerView(await reload(order.id)).codes).toEqual(['CODE-1', 'CODE-2']);
  });
});

describe('duplicate purchase prevention', () => {
  it('later rounds never buy a completed order again', async () => {
    const order = await paidOrder();
    await runFulfillmentRound();
    await runFulfillmentRound();
    await runFulfillmentRound();
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });

  it('rounds started at the same time buy the order once', async () => {
    cheap.answerPlace(async () => {
      await new Promise((r) => setTimeout(r, 200)); // a slow supplier
      return result('COMPLETED', { codes: ['ONLY-ONE'] });
    });
    const order = await paidOrder();
    await Promise.all([runFulfillmentRound(), runFulfillmentRound(), runFulfillmentRound()]);
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect((await reload(order.id)).attempts).toHaveLength(1);
  });

  it('while another process holds the fulfilment lock, this one buys nothing', async () => {
    const order = await paidOrder();
    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7314001::bigint)`; // what another API container would hold
      await runFulfillmentRound();
    });
    expect(cheap.placeOrder).not.toHaveBeenCalled();
    expect((await reload(order.id)).status).toBe('PAID');

    await runFulfillmentRound(); // the lock is free again
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
  });
});

describe('unknown supplier answers', () => {
  it('a timeout stops all buying for the order until the supplier is asked about it', async () => {
    cheap.answerPlace(() => {
      throw new Error('socket hang up');
    });
    const order = await paidOrder();
    await runFulfillmentRound();

    let now = await reload(order.id);
    expect(now.status).toBe('PROCESSING');
    expect(now.attempts.map((a) => a.status)).toEqual(['UNKNOWN']);
    expect(dear.placeOrder).not.toHaveBeenCalled(); // never the next supplier: the first may have gone through

    await runFulfillmentRound(); // too soon to ask again: still nothing bought
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();

    // A minute later the supplier says it did go through
    // Checks are 30 s apart at first: move the attempt and its last check back a minute
    await prisma.orderAttempt.updateMany({
      data: { createdAt: new Date(Date.now() - 60_000), checkedAt: new Date(Date.now() - 60_000) },
    });
    cheap.answerCheck(() => result('COMPLETED', { codes: ['LATE-CODE'] }));
    await runFulfillmentRound();

    now = await reload(order.id);
    expect(cheap.checkOrder).toHaveBeenCalledTimes(1);
    expect(now.status).toBe('COMPLETED');
    expect(customerView(now).codes).toEqual(['LATE-CODE']);
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).not.toHaveBeenCalled();
  });

  it('a check that still has no answer keeps the order waiting, never buying elsewhere', async () => {
    cheap.answerPlace(() => result('UNKNOWN', { error: 'timeout' }));
    cheap.answerCheck(() => result('UNKNOWN', { error: 'still unknown' }));
    const order = await paidOrder();
    await runFulfillmentRound();
    // Checks are 30 s apart at first: move the attempt and its last check back a minute
    await prisma.orderAttempt.updateMany({
      data: { createdAt: new Date(Date.now() - 60_000), checkedAt: new Date(Date.now() - 60_000) },
    });
    await runFulfillmentRound();
    expect(cheap.checkOrder).toHaveBeenCalledTimes(1);
    const now = await reload(order.id);
    expect(now.status).toBe('PROCESSING');
    expect(now.attempts.map((a) => a.status)).toEqual(['UNKNOWN']);
    expect(dear.placeOrder).not.toHaveBeenCalled();
  });
});

describe('failed supplier requests', () => {
  it('a supplier that refuses is skipped for the next cheapest one', async () => {
    cheap.answerPlace(() => result('REJECTED', { error: 'Out of stock' }));
    dear.answerPlace(() => result('COMPLETED', { codes: ['FROM-DEAR'] }));
    const order = await paidOrder();
    await runFulfillmentRound();
    const now = await reload(order.id);
    expect(now.status).toBe('COMPLETED');
    expect(now.attempts.map((a) => a.status)).toEqual(['REJECTED', 'COMPLETED']);
    expect(customerView(now).codes).toEqual(['FROM-DEAR']);
  });

  it('with "try the next supplier" off, the first refusal fails the order', async () => {
    await setSettings({ tryNextProvider: false });
    cheap.answerPlace(() => result('REJECTED', { error: 'Price went up' }));
    const order = await paidOrder();
    await runFulfillmentRound();
    expect(dear.placeOrder).not.toHaveBeenCalled();
    const now = await reload(order.id);
    expect(now.status).toBe('FAILED');
    expect(now.failureReason).toMatch(/Price went up/);
  });

  it('when every supplier fails, the order fails with the reason and no codes', async () => {
    cheap.answerPlace(() => result('FAILED', { error: 'Cheap failed' }));
    dear.answerPlace(() => result('REJECTED', { error: 'Dear refused' }));
    const order = await paidOrder();
    await runFulfillmentRound();
    const now = await reload(order.id);
    expect(now.status).toBe('FAILED');
    expect(now.failureReason).toBe('Dear refused');
    expect(now.deliveredCodes).toEqual([]);
    await runFulfillmentRound(); // a failed order is left for support, not retried by itself
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder).toHaveBeenCalledTimes(1);
  });

  it('a supplier whose known balance is too low is skipped', async () => {
    await prisma.provider.update({
      where: { id: ids.cheapId },
      data: { balance: '1.00', balanceCurrency: 'USD', balanceCheckedAt: new Date() },
    });
    const order = await paidOrder();
    await runFulfillmentRound();
    expect(cheap.placeOrder).not.toHaveBeenCalled();
    expect(dear.placeOrder).toHaveBeenCalledTimes(1);
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });
});

describe('test mode isolation', () => {
  it('a test order is placed with testMode on and never charged to the known balance', async () => {
    await prisma.provider.update({
      where: { id: ids.cheapId },
      data: { balance: '100.00', balanceCurrency: 'USD', balanceCheckedAt: new Date() },
    });
    cheap.answerPlace(() => result('COMPLETED', { codes: ['TEST-KEY'], price: '4.00', currency: 'USD' }));
    const order = await paidOrder({ isTest: true });
    await runFulfillmentRound();
    expect(cheap.placeOrder.mock.calls[0]![1].testMode).toBe(true);
    expect(
      (await prisma.provider.findUniqueOrThrow({ where: { id: ids.cheapId } })).balance?.toString(),
    ).toBe('100');
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });

  it('a real order is placed with testMode off and charged to the known balance', async () => {
    await prisma.provider.update({
      where: { id: ids.cheapId },
      data: { balance: '100.00', balanceCurrency: 'USD', balanceCheckedAt: new Date() },
    });
    cheap.answerPlace(() => result('COMPLETED', { codes: ['REAL'], price: '4.00', currency: 'USD' }));
    await paidOrder({ isTest: false });
    await runFulfillmentRound();
    expect(cheap.placeOrder.mock.calls[0]![1].testMode).toBe(false);
    expect(
      (await prisma.provider.findUniqueOrThrow({ where: { id: ids.cheapId } })).balance?.toString(),
    ).toBe('96');
  });

  it('a test order skips suppliers that have no test mode (they would buy for real)', async () => {
    adapters.set('fake-cheap', fakeAdapter({ noTestMode: true }).adapter);
    const noTest = adapters.get('fake-cheap')!;
    const order = await paidOrder({ isTest: true });
    await runFulfillmentRound();
    expect(noTest.placeOrder).not.toHaveBeenCalled();
    expect(dear.placeOrder).toHaveBeenCalledTimes(1);
    expect(dear.placeOrder.mock.calls[0]![1].testMode).toBe(true);
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });

  it('a test order fails rather than use a supplier without a test mode', async () => {
    adapters.set('fake-cheap', fakeAdapter({ noTestMode: true }).adapter);
    adapters.set('fake-dear', fakeAdapter({ noTestMode: true }).adapter);
    const order = await paidOrder({ isTest: true });
    await runFulfillmentRound();
    expect(adapters.get('fake-cheap')!.placeOrder).not.toHaveBeenCalled();
    expect(adapters.get('fake-dear')!.placeOrder).not.toHaveBeenCalled();
    expect((await reload(order.id)).status).toBe('FAILED');
  });
});

describe('a supplier in mock-only mode (FOXRELOAD_TEST_MODE)', () => {
  it('a real order never goes to it: the next supplier delivers', async () => {
    const mockOnly = fakeAdapter({ testOnly: true });
    adapters.set('fake-cheap', mockOnly.adapter);
    const order = await paidOrder({ isTest: false });
    await runFulfillmentRound();
    expect(mockOnly.placeOrder).not.toHaveBeenCalled();
    expect(dear.placeOrder.mock.calls[0]![1].testMode).toBe(false);
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });

  it('a real order fails rather than be filled with mock codes when it is the only supplier', async () => {
    adapters.set('fake-cheap', fakeAdapter({ testOnly: true }).adapter);
    adapters.set('fake-dear', fakeAdapter({ testOnly: true }).adapter);
    const order = await paidOrder({ isTest: false });
    await runFulfillmentRound();
    expect(adapters.get('fake-cheap')!.placeOrder).not.toHaveBeenCalled();
    expect(adapters.get('fake-dear')!.placeOrder).not.toHaveBeenCalled();
    expect((await reload(order.id)).status).toBe('FAILED');
  });

  it('a test order goes to it, in test mode, and is not charged to the known balance', async () => {
    const mockOnly = fakeAdapter({ testOnly: true });
    mockOnly.answerPlace(() => result('COMPLETED', { codes: ['MOCK'], price: '4.00', currency: 'USD' }));
    adapters.set('fake-cheap', mockOnly.adapter);
    await prisma.provider.update({
      where: { id: ids.cheapId },
      data: { balance: '100.00', balanceCurrency: 'USD', balanceCheckedAt: new Date() },
    });
    const order = await paidOrder({ isTest: true });
    await runFulfillmentRound();
    expect(mockOnly.placeOrder.mock.calls[0]![1].testMode).toBe(true);
    expect(
      (await prisma.provider.findUniqueOrThrow({ where: { id: ids.cheapId } })).balance?.toString(),
    ).toBe('100');
    expect((await reload(order.id)).status).toBe('COMPLETED');
  });
});

describe('automatic fulfilment switched off', () => {
  it('paid orders wait for an admin; test orders still go', async () => {
    await setSettings({ autoFulfill: false });
    const real = await paidOrder({ isTest: false });
    const test = await paidOrder({ isTest: true });
    await runFulfillmentRound();
    expect((await reload(real.id)).status).toBe('PAID');
    expect((await reload(test.id)).status).toBe('COMPLETED');
    expect(cheap.placeOrder).toHaveBeenCalledTimes(1);
    expect(cheap.placeOrder.mock.calls[0]![1].testMode).toBe(true);
  });

  it('orders that are not paid are never sent to a supplier', async () => {
    for (const status of ['PENDING_PAYMENT', 'CANCELED', 'REFUNDED'] as const) {
      await paidOrder({ status, paidAt: null });
    }
    await runFulfillmentRound();
    expect(cheap.placeOrder).not.toHaveBeenCalled();
    expect(dear.placeOrder).not.toHaveBeenCalled();
  });
});
