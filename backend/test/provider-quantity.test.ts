import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { foxreload } from '../src/modules/providers/adapters/foxreload';
import { gamesdrop } from '../src/modules/providers/adapters/gamesdrop';
import { galaxylink } from '../src/modules/providers/adapters/galaxylink';
import type { CheckOrderInput, PlaceOrderInput } from '../src/modules/providers/adapters/types';

/** A double as one order of 2: what each supplier is sent and paid, and the unit price kept. fetch is faked. */
vi.mock('../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/config/env')>();
  return {
    ...actual,
    env: { ...actual.env, GALAXYLINK_CLIENT_ID: '1', GALAXYLINK_API_KEY: 'unit-test-key' },
  };
});

let calls: { path: string; body: Record<string, unknown> }[] = [];
let answers: Record<string, (body: Record<string, unknown>) => unknown> = {};

const saved = { fox: env.FOXRELOAD_TEST_MODE, drop: env.GAMESDROP_TEST_MODE };
beforeEach(() => {
  calls = [];
  answers = {};
  env.FOXRELOAD_TEST_MODE = 'false';
  env.GAMESDROP_TEST_MODE = 'false';
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname;
      const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
      calls.push({ path, body });
      return Response.json(answers[path]?.(body) ?? {});
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  env.FOXRELOAD_TEST_MODE = saved.fox;
  env.GAMESDROP_TEST_MODE = saved.drop;
});

const config = { apiBaseUrl: 'https://supplier.example.test', settings: {} };
const order: PlaceOrderInput = {
  kind: 'topup',
  sku: '123',
  transactionId: '5f0b1d3e-6c0a-4f7e-9d43-0a4c2f1b9e21',
  fields: { playerId: '5123456' },
  quantity: 2,
  expectedPrice: '4.10',
  maxIncreasePct: 0,
  testMode: false,
};
const check: CheckOrderInput = {
  kind: 'topup',
  transactionId: order.transactionId,
  providerOrderId: 'X1',
  quantity: 2,
  testMode: false,
};
const sent = (path: string) => calls.find((c) => c.path === path)?.body;

describe('FoxReload', () => {
  const stock = (quantity: number) => () => ({ id: '123', price: '4.10', currency: 'USD', quantity });

  it('buys 2 at twice the unit price, and keeps the unit price', async () => {
    answers['/api/products/123'] = stock(10);
    answers['/api/orders/'] = () => ({ id: 'X1', status: 'active', isMock: false, price: '8.20' });
    answers['/api/orders/X1'] = () => ({ id: 'X1', status: 'completed', isMock: false, price: '8.20' });
    const res = await foxreload.placeOrder!(config, order);
    expect(JSON.stringify(sent('/api/orders/'))).toContain('"quantity":2');
    expect(JSON.stringify(sent('/api/orders/'))).toContain('8.2');
    expect(res.state).toBe('COMPLETED');
    expect(Number(res.price)).toBe(4.1);
    expect((await foxreload.checkOrder!(config, check)).price ?? null).toBeNull();
  });

  it('mixed answers about 2 units: unknown, so nothing is bought again', async () => {
    answers['/api/orders/X1'] = () => ({
      id: 'X1',
      status: 'completed',
      items: [{ quantity: 2, error: 'one unit failed' }],
    });
    expect((await foxreload.checkOrder!(config, check)).state).toBe('UNKNOWN');
    answers['/api/orders/X1'] = () => ({
      id: 'X1',
      status: 'refunded',
      items: [{ status: 'completed' }, { status: 'failed' }],
    });
    expect((await foxreload.checkOrder!(config, check)).state).toBe('UNKNOWN');
  });

  it('with one left in stock: refused before anything is bought', async () => {
    answers['/api/products/123'] = stock(1);
    expect((await foxreload.placeOrder!(config, order)).state).toBe('REJECTED');
    expect(sent('/api/orders/')).toBeUndefined();
  });
});

describe('GalaxyLink', () => {
  const token = () => ({
    code: 0,
    token: 't',
    valid_thru: new Date(Date.now() + 3_600_000).toISOString(),
  });

  it('buys 2, and never takes the order total for the unit price', async () => {
    vi.mocked(fetch)
      .mockImplementationOnce(async () => Response.json(token()))
      .mockImplementationOnce(async () =>
        Response.json({
          code: 0,
          products: [
            { code: '123', type: 'topup', category: { forms: ['user_id'] }, price: '4.10', in_stock: 1 },
          ],
        }),
      );
    answers['/orders/topup'] = () => ({ code: 0, order_id: 'X1', status: 'pending', price: '8.20' });
    const res = await galaxylink.placeOrder!(config, order);
    expect(sent('/orders/topup')).toMatchObject({ quantity: 2, user_id: '5123456' });
    expect(res.state).toBe('PROCESSING');
    expect(res.price ?? null).not.toBe('8.20');
  });

  it('partly delivered: one arrived, with a note for support', async () => {
    vi.mocked(fetch).mockImplementation(async () =>
      Response.json({ ...token(), order: { order_id: 'X1', status: 'partial' } }),
    );
    const res = await galaxylink.checkOrder!(config, check);
    expect(res).toMatchObject({ state: 'COMPLETED', delivered: 1 });
    expect(res.error).toContain('1 of 2');
  });
});

describe('GamesDrop', () => {
  it('sends back the quoted total for 2 and keeps the unit price', async () => {
    answers['/api/v1/offers/find-one'] = (b) => ({
      offerId: b.offerId,
      offerGroupId: b.offerId,
      price: 8.2,
      unitPrice: 4.1,
      currency: 'USD',
      inStock: true,
    });
    answers['/api/v1/offers/create-order'] = (b) => ({
      orderId: 1,
      status: 'COMPLETED',
      offerGroupId: b.offerId,
      price: 8.2,
      currency: 'USD',
    });
    const res = await gamesdrop.placeOrder!(config, order);
    expect(sent('/api/v1/offers/find-one')).toMatchObject({ quantity: 2 });
    expect(sent('/api/v1/offers/create-order')).toMatchObject({ quantity: 2, price: 8.2 });
    expect(res).toMatchObject({ state: 'COMPLETED', price: '4.1' });
  });
});
