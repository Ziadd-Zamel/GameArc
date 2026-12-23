import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { gamesdrop } from '../src/modules/providers/adapters/gamesdrop';
import type { PlaceOrderInput } from '../src/modules/providers/adapters/types';

/**
 * GamesDrop's Partner API, faked at fetch. find-one quotes the offer asked (the test offer 999 at a price that
 * changes, to prove it is read, not hardcoded); create-order completes with a key (TEST_KEY_… for 999). Every
 * request is recorded so the tests see what would have been bought.
 */
type Call = { path: string; body: Record<string, unknown> };
let calls: Call[] = [];
let testPrice = 24;
let answer: (body: Record<string, unknown>) => Record<string, unknown>;

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

const completed = (offerId: unknown) => ({
  orderId: 77,
  status: 'COMPLETED',
  offerGroupId: offerId,
  price: offerId === 999 ? testPrice : 5,
  currency: 'USD',
  key: offerId === 999 ? 'TEST_KEY_ABC' : 'REAL-KEY-1',
});

beforeEach(() => {
  calls = [];
  testPrice = 24 + Math.floor(Math.random() * 50);
  answer = (body) => completed(body.offerId);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname;
      const body = JSON.parse(String(init.body ?? '{}')) as Record<string, unknown>;
      calls.push({ path, body });
      if (path === '/api/v1/offers/find-one') {
        const id = body.offerId;
        return json({
          offerId: id,
          offerGroupId: id,
          price: id === 999 ? testPrice : 5,
          currency: 'USD',
          inStock: true,
        });
      }
      if (path === '/api/v1/offers/create-order') return json(answer(body));
      if (path === '/api/v1/offers/order-status') return json(answer({ offerId: 999 }));
      return json({});
    }),
  );
});

const saved = { mode: env.GAMESDROP_TEST_MODE };
afterEach(() => {
  vi.unstubAllGlobals();
  env.GAMESDROP_TEST_MODE = saved.mode;
});

const config = { apiBaseUrl: 'https://partner.example.test', settings: {} };
const input = (testMode: boolean): PlaceOrderInput => ({
  kind: 'giftCard',
  sku: '12345',
  transactionId: 'GA1-1',
  fields: { playerId: 'P1' },
  expectedPrice: '5.00',
  maxIncreasePct: 10,
  testMode,
});
const bought = () => calls.find((c) => c.path === '/api/v1/offers/create-order');

describe('GAMESDROP_TEST_MODE', () => {
  it('is on when not set (the safe default)', () => {
    env.GAMESDROP_TEST_MODE = undefined;
    expect(gamesdrop.testOnly?.()).toBe(true);
    env.GAMESDROP_TEST_MODE = 'false';
    expect(gamesdrop.testOnly?.()).toBe(false);
  });

  it('test mode: a real customer order is refused before any request', async () => {
    env.GAMESDROP_TEST_MODE = 'true';
    expect((await gamesdrop.placeOrder!(config, input(false))).state).toBe('REJECTED');
    expect(calls).toEqual([]);
  });

  it("test mode: a test order buys offer 999 at find-one's current price, never the real offer", async () => {
    env.GAMESDROP_TEST_MODE = 'true';
    const res = await gamesdrop.placeOrder!(config, input(true));
    expect(calls[0]).toMatchObject({ path: '/api/v1/offers/find-one', body: { offerId: 999 } });
    expect(bought()?.body).toMatchObject({ offerId: 999, price: testPrice });
    expect(calls.some((c) => c.body.offerId === 12345)).toBe(false);
    expect(res).toMatchObject({ state: 'COMPLETED', codes: ['TEST_KEY_ABC'] });
  });

  it('a quote for another offer than asked is not bought', async () => {
    env.GAMESDROP_TEST_MODE = 'true';
    vi.mocked(fetch).mockImplementationOnce(async () =>
      json({ offerGroupId: 12345, price: 5, currency: 'USD' }),
    );
    expect((await gamesdrop.placeOrder!(config, input(true))).state).toBe('REJECTED');
    expect(bought()).toBeUndefined();
  });

  it('a test order answered as another offer is failed, not delivered as a test', async () => {
    env.GAMESDROP_TEST_MODE = 'true';
    answer = () => completed(12345);
    expect((await gamesdrop.placeOrder!(config, input(true))).state).toBe('FAILED');
  });

  it('live mode: a real order buys its own offer', async () => {
    env.GAMESDROP_TEST_MODE = 'false';
    const res = await gamesdrop.placeOrder!(config, input(false));
    expect(bought()?.body).toMatchObject({ offerId: 12345, price: 5 });
    expect(res).toMatchObject({ state: 'COMPLETED', codes: ['REAL-KEY-1'] });
  });

  it('live mode: a real order answered with the test offer or a TEST_KEY is failed, never delivered', async () => {
    env.GAMESDROP_TEST_MODE = 'false';
    for (const wrong of [completed(999), { ...completed(12345), key: 'TEST_KEY_X' }]) {
      answer = () => wrong;
      const res = await gamesdrop.placeOrder!(config, input(false));
      expect(res.state).toBe('FAILED');
      expect(res.codes).toEqual([]);
    }
  });

  it('a status check of a real order that comes back as the test offer is failed too', async () => {
    env.GAMESDROP_TEST_MODE = 'false';
    const res = await gamesdrop.checkOrder!(config, {
      kind: 'giftCard',
      transactionId: 'GA1-1',
      providerOrderId: '77',
      testMode: false,
    });
    expect(res.state).toBe('FAILED');
  });
});

describe('player check', () => {
  const check = (name: string) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        calls.push({ path: new URL(url).pathname, body: JSON.parse(String(init.body)) });
        return json({ status: 'VALID', gameUserLogin: name });
      }),
    );
    return gamesdrop.verifyPlayer!(config, { kind: 'topup', sku: '12345', fields: { playerId: 'asdfgh' } });
  };

  it('asks about the real offer in test mode, never the test offer that accepts any text', async () => {
    env.GAMESDROP_TEST_MODE = 'true';
    await expect(check('Player One')).resolves.toMatchObject({ valid: true, playerName: 'Player One' });
    expect(calls[0]!.body).toMatchObject({ offerId: 12345, gameUserId: 'asdfgh' });
  });

  it('does not call an ID valid when only the ID itself comes back', async () => {
    await expect(check('asdfgh')).resolves.toEqual({
      valid: null,
      playerName: null,
      message: null,
      unsupported: true,
    });
  });
});
