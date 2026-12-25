import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { type SellOffer, eligibleOffers } from '../src/modules/orders/orders.offers';
import { foxreload } from '../src/modules/providers/adapters/foxreload';
import { g2bulk } from '../src/modules/providers/adapters/g2bulk';
import { galaxylink } from '../src/modules/providers/adapters/galaxylink';
import type { PlaceOrderInput } from '../src/modules/providers/adapters/types';

/**
 * FoxReload's API, faked at fetch: a product at 4 USD in stock, an order that answers isMock as the test says,
 * and every request recorded (method, path, body) so the tests can see what would have been bought and paid.
 */
type Call = { method: string; path: string; body: Record<string, unknown> | null };
let calls: Call[] = [];
let answeredMock: boolean | undefined = undefined;
let payStatus = 200;
/** What the order says after a busy pay, read by read */
let reads: string[] = [];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  calls = [];
  answeredMock = undefined;
  payStatus = 200;
  reads = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname;
      const method = (init.method ?? 'GET').toUpperCase();
      const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : null;
      calls.push({ method, path, body });
      if (path === '/api/products/SKU1')
        return json({ id: 'SKU1', price: '4.00', currency: 'USD', quantity: 10 });
      if (path === '/api/orders/' && method === 'POST') {
        const mock = answeredMock ?? body?.isMock === true;
        return json({ id: 'FX1', status: 'active', isMock: mock, items: [] });
      }
      if (path === '/api/orders/FX1')
        return json({ id: 'FX1', status: reads.shift() ?? 'completed', isMock: true, items: [] });
      if (path === '/api/orders/FX1/pay') return json({}, payStatus);
      return json({});
    }),
  );
});

const saved = { mode: env.FOXRELOAD_TEST_MODE, key: env.FOXRELOAD_API_KEY };
afterEach(() => {
  vi.unstubAllGlobals();
  env.FOXRELOAD_TEST_MODE = saved.mode;
  env.FOXRELOAD_API_KEY = saved.key;
});

const config = { apiBaseUrl: 'https://fox.example.test', settings: {} };
const input = (testMode: boolean): PlaceOrderInput => ({
  kind: 'giftCard',
  sku: 'SKU1',
  transactionId: 'GA1-1',
  fields: {},
  expectedPrice: '4.00',
  maxIncreasePct: 10,
  testMode,
});
const created = () => calls.find((c) => c.method === 'POST' && c.path === '/api/orders/');
const paid = () => calls.some((c) => c.path.endsWith('/pay'));
const cancelled = () => calls.some((c) => c.path.endsWith('/cancel'));

describe('suppliers without a test mode', () => {
  it.each([true, false])('sell nothing outside Production (test order: %s)', (isTest) => {
    const offers = [g2bulk, galaxylink].map((adapter) => ({ adapter, provider: { id: 'p' } }));
    expect(eligibleOffers(offers as unknown as SellOffer[], isTest)).toEqual([]);
  });
});

describe('FOXRELOAD_TEST_MODE', () => {
  it('is on when not set (the safe default)', () => {
    env.FOXRELOAD_TEST_MODE = undefined;
    expect(foxreload.testOnly?.()).toBe(true);
    env.FOXRELOAD_TEST_MODE = 'false';
    expect(foxreload.testOnly?.()).toBe(false);
  });

  it('test mode: a real customer order is refused before any request (nothing bought, nothing paid)', async () => {
    env.FOXRELOAD_TEST_MODE = 'true';
    const res = await foxreload.placeOrder!(config, input(false));
    expect(res.state).toBe('REJECTED');
    expect(calls).toEqual([]);
  });

  it('test mode: a test order is created with isMock: true, then paid', async () => {
    env.FOXRELOAD_TEST_MODE = 'true';
    const res = await foxreload.placeOrder!(config, input(true));
    expect(created()?.body?.isMock).toBe(true);
    expect(paid()).toBe(true);
    expect(res.state).toBe('COMPLETED');
  });

  it('an order FoxReload does not confirm as a mock is cancelled and never paid (no debit)', async () => {
    env.FOXRELOAD_TEST_MODE = 'true';
    for (const answer of [false, undefined]) {
      calls = [];
      answeredMock = answer;
      if (answer === undefined) {
        // An answer without isMock at all: not proof of a mock either
        vi.mocked(fetch).mockImplementationOnce(async () =>
          json({ id: 'SKU1', price: '4.00', currency: 'USD', quantity: 1 }),
        );
        vi.mocked(fetch).mockImplementationOnce(async () => json({ id: 'FX1', status: 'active', items: [] }));
      }
      const res = await foxreload.placeOrder!(config, input(true));
      expect(res.state).toBe('REJECTED');
      expect(paid()).toBe(false);
    }
    expect(cancelled()).toBe(true);
  });

  it('live mode: a real order is created with isMock: false and paid', async () => {
    env.FOXRELOAD_TEST_MODE = 'false';
    await foxreload.placeOrder!(config, input(false));
    expect(created()?.body?.isMock).toBe(false);
    expect(paid()).toBe(true);
  });

  it('live mode: a test order is still a mock', async () => {
    env.FOXRELOAD_TEST_MODE = 'false';
    await foxreload.placeOrder!(config, input(true));
    expect(created()?.body?.isMock).toBe(true);
  });

  it('live mode: a real order FoxReload answers as a mock is cancelled, not paid (fake codes never reach a customer)', async () => {
    env.FOXRELOAD_TEST_MODE = 'false';
    answeredMock = true;
    const res = await foxreload.placeOrder!(config, input(false));
    expect(res.state).toBe('REJECTED');
    expect(paid()).toBe(false);
    expect(cancelled()).toBe(true);
  });
});

describe('paying a FoxReload order (GA-SEC-06)', () => {
  const busyPay = async (...answers: string[]) => {
    env.FOXRELOAD_TEST_MODE = 'false';
    payStatus = 503;
    reads = answers;
    const res = await foxreload.placeOrder!(config, input(false));
    expect(calls.filter((c) => c.path.endsWith('/pay'))).toHaveLength(1); // never paid twice
    return res;
  };

  it('a 503 on an order that was paid after all: kept, not cancelled', async () => {
    expect((await busyPay('processing')).state).toBe('PROCESSING');
    expect(cancelled()).toBe(false);
  });

  it('a 503 on an unpaid order: another supplier may be tried once FoxReload confirms it is cancelled', async () => {
    expect((await busyPay('active', 'cancelled')).state).toBe('REJECTED');
    expect(cancelled()).toBe(true);
  });

  it('a 503 whose order stays unclear is unknown: nothing else is bought', async () => {
    expect(await busyPay('active', 'active')).toMatchObject({ state: 'UNKNOWN', providerOrderId: 'FX1' });
  });
});
