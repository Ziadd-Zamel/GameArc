import { afterEach, describe, expect, it, vi } from 'vitest';
import { galaxylink } from '../src/modules/providers/adapters/galaxylink';
import { checkoutFields } from '../src/modules/orders/orders.schema';
import { adapterFields, sealSecrets } from '../src/modules/orders/orders.offers';

vi.mock('../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/config/env')>();
  return {
    ...actual,
    env: {
      ...actual.env,
      GALAXYLINK_CLIENT_ID: '1',
      GALAXYLINK_API_KEY: 'unit-test-key',
      LOG_LEVEL: 'silent',
    },
  };
});

const config = { apiBaseUrl: 'https://untrusted.invalid', settings: {} };
const json = (body: unknown) => Response.json(body);
const attempt = '5f0b1d3e-6c0a-4f7e-9d43-0a4c2f1b9e21';
const token = () =>
  json({ code: 0, token: 'unit-token', valid_thru: new Date(Date.now() + 3_600_000).toISOString() });
const batch = (type: string, forms: string[]) =>
  json({
    code: 0,
    products: [
      { code: 'SP_300', type, category: { code: 'SILVER_PALACE_LOGIN', forms }, price: '0.92', in_stock: 1 },
    ],
  });
const order = (fields: Record<string, string>) => ({
  kind: 'topup' as const,
  sku: 'SP_300',
  transactionId: attempt,
  fields,
  expectedPrice: '0.92',
  maxIncreasePct: 0,
  testMode: false,
});
const bodyOf = (call: unknown[]) => JSON.parse((call[1] as RequestInit).body as string);

afterEach(() => vi.unstubAllGlobals());

describe('GalaxyLink login top-ups', () => {
  it('sends login orders to /orders/topup/login with the fields the category asks for', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(token())
      .mockResolvedValueOnce(batch('topup-login', ['login', 'password', 'user_id']))
      .mockResolvedValueOnce(
        json({ code: 0, order_id: 'F7CE', status: 'pending', amount: { unit: '0.92' } }),
      );
    vi.stubGlobal('fetch', request);

    const res = await galaxylink.placeOrder!(
      config,
      order({ email: 'a@b.co', password: ' p@ss word ', playerId: '123456', serverId: 'S1' }),
    );
    expect(res).toMatchObject({ state: 'PROCESSING', providerOrderId: 'F7CE' });
    expect(String(request.mock.calls[2]![0])).toBe('https://untrusted.invalid/orders/topup/login');
    expect(bodyOf(request.mock.calls[2]!)).toEqual({
      product_code: 'SP_300',
      quantity: 1,
      partner_order_id: attempt,
      login: 'a@b.co',
      password: ' p@ss word ',
      user_id: '123456',
    });
  });

  it('refuses a login order with no password before anything is bought', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(batch('topup-login', ['login', 'password']))
      .mockResolvedValueOnce(json({ code: 0 }));
    vi.stubGlobal('fetch', request);

    await expect(galaxylink.placeOrder!(config, order({ email: 'a@b.co' }))).resolves.toMatchObject({
      state: 'REJECTED',
      error: 'GalaxyLink: the account password is required',
    });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('keeps direct top-ups on /orders/topup without a password', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(batch('topup', ['user_id']))
      .mockResolvedValueOnce(json({ code: 0, order_id: 'A1', status: 'pending' }));
    vi.stubGlobal('fetch', request);

    await galaxylink.placeOrder!(config, order({ playerId: '123456', password: 'never-sent' }));
    expect(String(request.mock.calls[1]![0])).toBe('https://untrusted.invalid/orders/topup');
    expect(bodyOf(request.mock.calls[1]!)).toEqual({
      product_code: 'SP_300',
      quantity: 1,
      partner_order_id: attempt,
      user_id: '123456',
    });
  });

  it('looks a top-up up as a login order when it is not a direct one', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ code: -44, message: 'Order not found' }))
      .mockResolvedValueOnce(json({ code: 0, order: { order_id: 'F7CE', status: 'completed' } }));
    vi.stubGlobal('fetch', request);

    await expect(
      galaxylink.checkOrder!(config, {
        kind: 'topup',
        transactionId: attempt,
        providerOrderId: 'F7CE',
        testMode: false,
      }),
    ).resolves.toMatchObject({ state: 'COMPLETED' });
    expect(new URL(String(request.mock.calls[1]![0])).searchParams.get('type')).toBe('topup-login');
  });

  it('accepts a password at checkout as typed, up to 128 characters', () => {
    expect(checkoutFields.parse({ PASSWORD: ' a b ' })).toEqual({ PASSWORD: ' a b ' });
    expect(() => checkoutFields.parse({ PASSWORD: 'x'.repeat(129) })).toThrow();
  });

  it('stores the password encrypted and opens it only for the provider', () => {
    const stored = sealSecrets({ EMAIL: 'a@b.co', PASSWORD: ' secret pw ' });
    expect(stored.EMAIL).toBe('a@b.co');
    expect(stored.PASSWORD).toMatch(/^enc:v1:/);
    expect(stored.PASSWORD).not.toContain('secret');
    expect(adapterFields(stored)).toMatchObject({ email: 'a@b.co', password: ' secret pw ' });
    // A value that can't be opened is never sent as a password
    expect(adapterFields({ PASSWORD: 'enc:v1:AAAA:BBBB:CCCC' }).password).toBeUndefined();
  });
});
