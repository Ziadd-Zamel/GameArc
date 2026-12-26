import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAdapter, supportedProviderSlugs } from '../src/modules/providers/adapters';
import { g2bulk } from '../src/modules/providers/adapters/g2bulk';
import {
  attachUnconfirmed,
  g2bulkComparisonRegion,
  groupItems,
  packKeyOf,
  regionOf,
  searchMatcher,
} from '../src/modules/catalog/catalog.match';

vi.mock('../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/config/env')>();
  return { ...actual, env: { ...actual.env, G2BULK_API_KEY: 'unit-test-key', LOG_LEVEL: 'silent' } };
});

const config = { apiBaseUrl: 'https://untrusted.invalid', settings: {} };
const json = (body: unknown) => Response.json(body);
const attempt = '177373da-61e9-4e28-827a-85c199371d49';
const gift = {
  kind: 'giftCard' as const,
  sku: '4',
  transactionId: attempt,
  fields: {},
  expectedPrice: '8',
  maxIncreasePct: 0,
  testMode: false,
};
const giftQuote = () => json({ success: true, product: { id: 4, unit_price: 8, stock: -1 } });

afterEach(() => vi.unstubAllGlobals());

describe('G2Bulk read integration', () => {
  it('groups Wuthering Waves under Global and keeps conflicting country labels separate', () => {
    expect(g2bulkComparisonRegion('60', 'Wuthering Waves', 'wuwa:2165')).toBe('GLB');
    expect(g2bulkComparisonRegion('20 USD PSN Kuwait', 'PSN Kuwait')).toBe('KW');
    expect(g2bulkComparisonRegion('20 USD PSN Kuwait', 'PSN Qatar')).toBe('UNKNOWN');
    expect(g2bulkComparisonRegion('60', 'Unlabelled Game', 'other:2165')).toBe('UNKNOWN');
  });
  it('has exactly four supported adapters and routes G2Bulk orders', () => {
    expect([...supportedProviderSlugs].sort()).toEqual(['foxreload', 'g2bulk', 'galaxylink', 'gamesdrop']);
    expect(getAdapter('fazercards')).toBeUndefined();
    expect(getAdapter('resellcodes')).toBeUndefined();
    expect(getAdapter('constructor')).toBeUndefined();
    expect(g2bulk.placeOrder).toBeTypeOf('function');
  });

  it('uses a current voucher quote and the persisted UUID and returns exactly one code', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(giftQuote())
      .mockResolvedValueOnce(
        json({
          success: true,
          status: 'COMPLETED',
          order_id: 81,
          product_id: 4,
          delivery_items: ['mock-code'],
        }),
      );
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.placeOrder!(config, gift)).resolves.toMatchObject({
      state: 'COMPLETED',
      providerOrderId: '81',
      codes: ['mock-code'],
    });
    expect(request.mock.calls[1]![1].headers.get('X-Idempotency-Key')).toBe(attempt);
    expect(JSON.parse(request.mock.calls[1]![1].body)).toEqual({ quantity: 1, description: attempt });
  });

  it('reconciles a lost response by exact order description and never repeats the purchase', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(giftQuote())
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce(
        json({ success: true, orders: [{ id: 81, description: attempt, product_id: 4, quantity: 1 }] }),
      )
      .mockResolvedValueOnce(
        json({
          success: true,
          status: 'COMPLETED',
          order_id: 81,
          product_id: 4,
          delivery_items: ['mock-code'],
        }),
      );
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.placeOrder!(config, gift)).resolves.toMatchObject({ state: 'UNKNOWN' });
    await expect(g2bulk.checkOrder!(config, { ...gift, providerOrderId: null })).resolves.toMatchObject({
      state: 'COMPLETED',
      providerOrderId: '81',
    });
    expect(request.mock.calls.filter(([url]) => String(url).endsWith('/purchase'))).toHaveLength(1);
  });

  it('refuses a quote increase before sending a purchase', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ success: true, product: { id: 4, unit_price: 9, stock: 1 } }));
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.placeOrder!(config, gift)).resolves.toMatchObject({ state: 'REJECTED' });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('checks wallet balance against the total wholesale cost before payment', async () => {
    const request = vi
      .fn()
      .mockImplementation(async (url: URL) =>
        url.pathname.endsWith('/getMe') ? json({ success: true, balance: 15 }) : giftQuote(),
      );
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.quoteOrder!(gift, 1, { apiBaseUrl: '', settings: {} })).resolves.toBeUndefined();
    await expect(g2bulk.quoteOrder!(gift, 2, { apiBaseUrl: '', settings: {} })).rejects.toThrow(
      'Wallet balance is too low',
    );
  });

  it('submits the exact live denomination name and preserves top-up identifiers', async () => {
    const request = vi.fn().mockImplementation(async (url: URL) => {
      if (url.pathname.endsWith('/catalogue'))
        return json({
          success: true,
          game: { code: 'mlbb' },
          catalogues: [{ id: 4, name: '60 (Special pack)', amount: 1 }],
        });
      if (url.pathname.endsWith('/fields'))
        return json({ code: '200', info: { fields: ['userid', 'serverid', 'charname'] } });
      return json({ success: true, order: { order_id: 82, status: 'PENDING', price: 1 } });
    });
    vi.stubGlobal('fetch', request);
    await expect(
      g2bulk.placeOrder!(config, {
        ...gift,
        kind: 'topup',
        sku: 'mlbb:4',
        expectedPrice: '1',
        fields: { playerId: '001', serverId: '002', username: 'Character' },
      }),
    ).resolves.toMatchObject({ state: 'PROCESSING', providerOrderId: '82' });
    expect(JSON.parse(request.mock.calls[2]![1].body)).toMatchObject({
      catalogue_name: '60 (Special pack)',
      player_id: '001',
      server_id: '002',
      charname: 'Character',
      remark: attempt,
    });
  });

  it('sends the account email, password and role ID for a login game, as its notes say', async () => {
    const request = vi.fn().mockImplementation(async (url: URL) => {
      if (url.pathname.endsWith('/catalogue'))
        return json({
          success: true,
          game: { code: 'silver_palace' },
          catalogues: [{ id: 9601, name: '300', amount: 1 }],
        });
      if (url.pathname.endsWith('/fields'))
        return json({
          code: '200',
          info: {
            fields: ['userid', 'serverid', 'charname'],
            notes: 'userid = email, serverid = password, charname = roleid/uid',
          },
        });
      return json({ success: true, order: { order_id: 83, status: 'PENDING', price: 1 } });
    });
    vi.stubGlobal('fetch', request);
    const login = { ...gift, kind: 'topup' as const, sku: 'silver_palace:9601', expectedPrice: '1' };

    await expect(
      g2bulk.placeOrder!(config, { ...login, fields: { playerId: '7001', serverId: 'S1' } }),
    ).resolves.toMatchObject({ state: 'REJECTED' });
    expect(request).toHaveBeenCalledTimes(2);

    await expect(
      g2bulk.placeOrder!(config, {
        ...login,
        fields: { email: 'a@b.co', password: ' p w ', playerId: '7001', serverId: 'S1', username: 'Nick' },
      }),
    ).resolves.toMatchObject({ state: 'PROCESSING', providerOrderId: '83' });
    expect(JSON.parse(request.mock.calls[4]![1].body)).toMatchObject({
      catalogue_name: '300',
      player_id: 'a@b.co',
      server_id: ' p w ',
      charname: '7001',
    });

    // The player lookup is skipped: it would carry the password
    request.mockClear();
    await expect(
      g2bulk.verifyPlayer!(config, {
        kind: 'topup',
        sku: 'silver_palace:9601',
        fields: { playerId: '7001' },
      }),
    ).resolves.toEqual({ valid: null, playerName: null, message: null, unsupported: true });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does not take "No validation required" for a player name', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(async (url: URL) =>
          url.pathname.endsWith('/fields')
            ? json({ code: '200', info: { fields: ['userid', 'serverid'], notes: '' } })
            : json({ valid: 'valid', name: 'No validation required' }),
        ),
    );
    await expect(
      g2bulk.verifyPlayer!(config, {
        kind: 'topup',
        sku: 'honkai_star_rail:1',
        fields: { playerId: 'asdf', serverId: 'x' },
      }),
    ).resolves.toEqual({ valid: null, playerName: null, message: null, unsupported: true });
  });

  it.each([
    ['arknights_endfield', 'userid = email, serverid = password, charname = server [Asia, Europe, Americas]'],
    [
      'nte',
      'Email in userid and Password in serverid, charname = Server [Asia, America, SEA, Europe]. Only allow perfect world login',
    ],
  ])('sends the server as charname for %s and lists its servers', async (game, notes) => {
    const request = vi.fn().mockImplementation(async (url: URL) => {
      if (url.pathname.endsWith('/catalogue'))
        return json({ success: true, game: { code: game }, catalogues: [{ id: 5, name: '60', amount: 1 }] });
      if (url.pathname.endsWith('/fields'))
        return json({ code: '200', info: { fields: ['userid', 'serverid', 'charname'], notes } });
      if (url.pathname.endsWith('/servers'))
        return Response.json({ detail: { code: '403' } }, { status: 403 });
      return json({ success: true, order: { order_id: 84, status: 'PENDING', price: 1 } });
    });
    vi.stubGlobal('fetch', request);
    const order = { ...gift, kind: 'topup' as const, sku: `${game}:5`, expectedPrice: '1' };

    await expect(
      g2bulk.placeOrder!(config, { ...order, fields: { email: 'a@b.co', password: 'pw', serverId: 'Mars' } }),
    ).resolves.toMatchObject({ state: 'REJECTED' });
    await expect(
      g2bulk.placeOrder!(config, {
        ...order,
        fields: { email: 'a@b.co', password: 'pw', serverId: 'Europe', playerId: '1' },
      }),
    ).resolves.toMatchObject({ state: 'PROCESSING' });
    const sent = JSON.parse(request.mock.calls.at(-1)![1].body);
    expect(sent).toMatchObject({ player_id: 'a@b.co', server_id: 'pw', charname: 'Europe' });

    const servers = await g2bulk.fetchServers!(config, { sku: `${game}:5` });
    expect(servers.map((s) => s.value)).toContain('Europe');
    expect(servers.map((s) => s.value)).toContain('Asia');
  });

  it('checks a USD balance on the fixed origin and returns only balance data', async () => {
    const request = vi
      .fn()
      .mockResolvedValue(json({ success: true, balance: 8.74, email: 'private@example.test' }));
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.fetchBalance!(config)).resolves.toEqual({
      currency: 'USD',
      balances: [{ currency: 'USD', available: '8.74', reserved: '0', pending: '0' }],
    });
    const [url, options] = request.mock.calls[0]!;
    expect(String(url)).toBe('https://api.g2bulk.com/v1/getMe');
    expect(options.headers.get('X-API-Key')).toBe('unit-test-key');
    expect(options.redirect).toBe('error');
  });

  it('preserves face value separately from cost and handles unlimited stock', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ success: true, games: [] }))
      .mockResolvedValueOnce(
        json({
          success: true,
          products: [
            {
              id: 4,
              title: 'Test Voucher',
              category_title: 'Test',
              face_value: 10,
              unit_price: 8,
              stock: -1,
            },
          ],
        }),
      );
    vi.stubGlobal('fetch', request);
    const result = await g2bulk.fetchCatalog(config).next();
    expect(result.value).toMatchObject({
      topups: [],
      giftCards: [
        {
          sku: '4',
          price: '8',
          denomination: '10',
          denominationCurrency: null,
          inStock: true,
          stockQuantity: null,
          regionCode: 'UNKNOWN',
        },
      ],
    });
    expect(request.mock.calls[1]![1].headers.has('X-API-Key')).toBe(false);
  });

  it('rejects incomplete catalogue responses before yielding', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ success: true, games: [{ code: 'mlbb', name: 'Test Game' }] }))
      .mockResolvedValueOnce(json({ success: true, products: [] }))
      .mockResolvedValueOnce(json({ success: false, message: 'provider internal detail' }));
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.fetchCatalog(config).next()).rejects.toThrow('Unexpected API response');
  });

  it('imports priced listings when published checkout metadata is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: URL) => {
        switch (url.pathname) {
          case '/v1/games':
            return json({
              success: true,
              games: [
                { code: 'listed', name: 'Listed' },
                { code: 'empty', name: 'Empty' },
              ],
            });
          case '/v1/products':
            return json({ success: true, products: [] });
          case '/v1/games/listed/catalogue':
            return json({
              success: true,
              game: { code: 'listed' },
              catalogues: [{ id: 4, name: '60', amount: 1 }],
            });
          case '/v1/games/empty/catalogue':
            return json({ success: true, game: { code: 'empty' }, catalogues: null });
          default:
            return new Response(null, { status: 404 });
        }
      }),
    );
    const batch = await g2bulk.fetchCatalog(config).next();
    expect(batch.value).toMatchObject({
      topups: [{ sku: 'listed:4', price: '1', inStock: null, needsPlayerId: null, needsServerId: null }],
      giftCards: [],
    });
  });

  it('rejects duplicate voucher identifiers before yielding', async () => {
    const voucher = {
      id: 4,
      title: 'Test Voucher',
      category_title: 'Test',
      face_value: null,
      unit_price: 8,
      stock: 0,
    };
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(json({ success: true, games: [] }))
        .mockResolvedValueOnce(json({ success: true, products: [voucher, voucher] })),
    );
    await expect(g2bulk.fetchCatalog(config).next()).rejects.toThrow('Duplicate gift card SKU');
  });

  it('honors bounded rate limit retry and does not retry authentication failures', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '0' } }))
      .mockResolvedValueOnce(json({ success: true, balance: 0 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.fetchBalance!(config)).resolves.toMatchObject({ currency: 'USD' });
    await expect(g2bulk.fetchBalance!(config)).rejects.toThrow('HTTP 401');
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('uses documented server keys and accepts the no-servers response', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ code: '200', servers: { '01': 'Europe' } }))
      .mockResolvedValueOnce(Response.json({ detail: { code: '403' } }, { status: 403 }))
      .mockResolvedValueOnce(
        json({ code: '200', info: { fields: ['userid'], notes: 'Available for all users' } }),
      );
    vi.stubGlobal('fetch', request);
    await expect(g2bulk.fetchServers!(config, { sku: 'mlbb:4' })).resolves.toEqual([
      { value: '01', label: 'Europe' },
    ]);
    await expect(g2bulk.fetchServers!(config, { sku: 'mlbb:4' })).resolves.toEqual([]);
  });

  it('reads "invalid" from the 400 it is sent with, and still fails on any other error', async () => {
    const fieldsAnswer = () => json({ code: '200', info: { fields: ['userid'] } });
    const check = () =>
      g2bulk.verifyPlayer!(config, { kind: 'topup', sku: 'pubgm:60', fields: { playerId: 'asdfgh' } });
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(fieldsAnswer())
        .mockResolvedValueOnce(Response.json({ name: '', valid: 'invalid' }, { status: 400 }))
        .mockResolvedValueOnce(fieldsAnswer())
        .mockResolvedValueOnce(Response.json({ success: false }, { status: 400 })),
    );
    await expect(check()).resolves.toMatchObject({ valid: false });
    await expect(check()).rejects.toThrow('G2Bulk');
  });

  it('keeps leading zeroes in validation identifiers', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(json({ code: '200', info: { fields: ['userid', 'serverid'] } }))
      .mockResolvedValueOnce(json({ valid: 'valid', name: 'Player' }));
    vi.stubGlobal('fetch', request);
    await expect(
      g2bulk.verifyPlayer!(config, {
        kind: 'topup',
        sku: 'mlbb:4',
        fields: { playerId: '00123', serverId: '0045' },
      }),
    ).resolves.toEqual({ valid: true, playerName: 'Player', message: null });
    expect(JSON.parse(request.mock.calls[1]![1].body)).toEqual({
      game: 'mlbb',
      user_id: '00123',
      server_id: '0045',
    });
  });
});

describe('G2Bulk comparison rules', () => {
  type Item = { name: string; family: string; region: string; kind: string; g2: boolean };
  const item = (name: string, family: string, region: string, g2 = false, kind = 'gift_card'): Item => ({
    name,
    family,
    region,
    kind,
    g2,
  });
  const group = (items: Item[]) =>
    attachUnconfirmed(groupItems(items, packKeyOf), (i) => i.g2).map((g) => g.items.map((i) => i.name));

  it('reads markets from category titles and never uses retired country codes', () => {
    expect(g2bulkComparisonRegion('10 EUR PSN France', 'PSN France')).toBe('FR');
    expect(regionOf({ name: 'PlayStation France 20 EUR' })).toBe('FR');
    expect(g2bulkComparisonRegion('Roblox $100 US', 'Roblox US Giftcards')).toBe('US');
    expect(g2bulkComparisonRegion('10 EUR Steam EU', 'Steam EU')).toBe('EU');
    expect(g2bulkComparisonRegion('Riot Cash 10 EUR', 'Valorant Riot Euro Area')).toBe('EU');
    expect(g2bulkComparisonRegion('Steam Wallet Code HKD 100', 'Steam HongKong')).toBe('HK');
    expect(g2bulkComparisonRegion('1192', 'Mobile Legends SG/MY', 'mlbb:1')).toBe(
      g2bulkComparisonRegion('100', 'Freefire SGMY', 'ff:1'),
    );
    expect(g2bulkComparisonRegion('1050', 'Racing Master NA', 'rm:1')).toBe('UNKNOWN');
    expect(g2bulkComparisonRegion('Weekly Elite Pack', 'Mobile Legends', 'mlbb:2')).toBe('UNKNOWN');
  });

  it('shows an unconfirmed gift card beside its one match and keeps ambiguous ones apart', () => {
    expect(
      group([
        item('Twitch Gift Card 10 USD', 'Twitch', 'US'),
        item('$10 Twitch Gift Card', 'Twitch', 'UNKNOWN', true),
      ]),
    ).toEqual([['Twitch Gift Card 10 USD', '$10 Twitch Gift Card']]);
    expect(
      group([
        item('Twitch Gift Card 10 USD', 'Twitch', 'US'),
        item('Twitch Gift Card 10 USD', 'Twitch', 'GLB'),
        item('$10 Twitch Gift Card', 'Twitch', 'UNKNOWN', true),
      ]),
    ).toHaveLength(3);
  });

  it('keeps other currencies, bonuses and subscriptions distinct', () => {
    expect(
      group([
        item('Steam Wallet 10 EUR', 'Steam', 'EU'),
        item('Steam Wallet 10 USD', 'Steam', 'UNKNOWN', true),
      ]),
    ).toHaveLength(2);
    expect(
      group([
        item('60 UC', 'PUBG Mobile', 'GLB', false, 'topup'),
        item('60 + 6 UC', 'PUBG Mobile', 'UNKNOWN', true, 'topup'),
      ]),
    ).toHaveLength(2);
    expect(
      group([
        item('Weekly Pass', 'Mobile Legends', 'GLB', false, 'topup'),
        item('Weekly Elite Pack', 'Mobile Legends', 'UNKNOWN', true, 'topup'),
      ]),
    ).toHaveLength(2);
  });

  it('matches whole words but still finds a word being typed', () => {
    const texts = ['Steam Wallet 20 USD Steam', 'Steampunk Tales 20 Steampunk'];
    const steam = searchMatcher('steam 20', texts);
    expect(texts.filter(steam)).toEqual(['Steam Wallet 20 USD Steam']);
    const typing = searchMatcher('pub', ['60 UC PUBG Mobile']);
    expect(typing('60 UC PUBG Mobile')).toBe(true);
  });

  it('recovers a lost top-up by its remark even though denom_id is the denomination name', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(
        json({
          success: true,
          orders: [{ order_id: 42, remark: attempt, game_code: 'pubgm', denom_id: '60 UC' }],
        }),
      )
      .mockResolvedValueOnce(
        json({
          success: true,
          order: { order_id: 42, status: 'COMPLETED', price: 0.88, is_refunded: false },
        }),
      );
    vi.stubGlobal('fetch', request);
    await expect(
      g2bulk.checkOrder!(config, {
        kind: 'topup',
        sku: 'pubgm:1',
        transactionId: attempt,
        providerOrderId: null,
        testMode: false,
      }),
    ).resolves.toMatchObject({ state: 'COMPLETED', providerOrderId: '42' });
  });
});

describe('brand matching', () => {
  it('never treats a shared generic word as the same brand', () => {
    const key = (name: string, family: string) =>
      packKeyOf({ kind: 'gift_card', name, family, region: 'US' });
    expect(
      groupItems([key('Google Play 25 USD', 'Google Play'), key('EA Play 25 US', 'EA Play')], (k) => k),
    ).toHaveLength(2);
  });
});

describe('Marvel Rivals on G2Bulk', () => {
  it('does not read a hero name as a market', () => {
    expect(g2bulkComparisonRegion('CAPTAIN AMERICA - CURSED CAPTAIN BUNDLE', 'Marvel Rivals')).toBe(
      'UNKNOWN',
    );
    expect(g2bulkComparisonRegion('Roblox $10', 'Roblox America')).toBe('US');
    expect(
      g2bulkComparisonRegion(
        'Grand Theft Auto VI: Standard Edition (Xbox) Germany',
        'Grand Theft Auto VI (Xbox) Germany',
      ),
    ).toBe('DE');
    expect(
      g2bulkComparisonRegion('Grand Theft Auto VI: Standard Edition (PS5) SEA', 'Grand Theft Auto VI (PS5)'),
    ).toBe('UNKNOWN');
  });

  it('finds packs while the last word is still being typed', () => {
    const texts = ['100 Marvel Rivals', '50 Html5 Games'];
    expect(texts.filter(searchMatcher('marvel ri', texts))).toEqual(['100 Marvel Rivals']);
    expect(texts.filter(searchMatcher('ht', texts))).toEqual([]);
  });
});
