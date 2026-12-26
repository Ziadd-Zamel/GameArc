import { beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import { runFulfillmentRound } from '../src/modules/orders/orders.fulfillment';
import { accountKeyOf } from '../src/modules/orders/orders.offers';
import { placeOrderBody, steamInviteField } from '../src/modules/orders/orders.schema';
import {
  customerView,
  getMine,
  markAttemptFailed,
  orderDraft,
  sendSteamInvite,
} from '../src/modules/orders/orders.service';
import { galaxylink } from '../src/modules/providers/adapters/galaxylink';
import type { PlaceOrderInput } from '../src/modules/providers/adapters/types';
import { runSync } from '../src/modules/providers/providers.sync';
import { listProductsQuery } from '../src/modules/products/products.schema';
import * as products from '../src/modules/products/products.service';
import { addGameBody, listAddedQuery } from '../src/modules/steam-games/steam-games.schema';
import * as games from '../src/modules/steam-games/steam-games.service';
import { READY_GAMES } from '../src/modules/steam-games/ready-games';
import { editionName, gameTexts } from '../src/modules/steam-games/steam-games.texts';
import { createProvider, createUser, createZone, prisma, resetDb, setSettings } from './helpers/db';

/** Steam gifts from adding a game to the customer accepting it. fetch is faked: nothing leaves this computer */
vi.mock('../src/config/env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/config/env')>();
  return {
    ...actual,
    realPurchases: true,
    env: { ...actual.env, GALAXYLINK_CLIENT_ID: '1', GALAXYLINK_API_KEY: 'unit-test-key' },
  };
});

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
vi.mock('../src/modules/uploads/uploads.service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/modules/uploads/uploads.service')>()),
  saveImage: vi.fn(async () => `/uploads/products/${crypto.randomUUID()}.png`),
  removeUpload: vi.fn(async () => undefined),
}));

const LINK = 'https://s.team/p/abcd-efgh/ABCDEFGH';
type Info = { status: string; error?: { code: string; message: string } | null };
let market: {
  price: string;
  inStock: boolean;
  balance: string;
  listed: boolean;
  assets?: Record<string, string>;
};
/** Steam's pictures that were read */
let pictures: string[] = [];
/** What GalaxyLink knows about each of our orders */
let gifts: Map<string, Info>;
let placed: Record<string, unknown>[];
let onPlace: (body: Record<string, unknown>) => unknown;

const pack = (id: number, name: string, price: string) => ({
  package_id: id,
  name,
  discount_percent: 60,
  discount_end_date: '2027-01-04T18:00:00Z',
  prices: [{ region: 'TR', zone: 'MENA', price, currency: 'USD', in_stock: market.inStock }],
});
const game = () => ({
  app_id: 412020,
  name: 'Metro Exodus',
  type: 'game',
  image: 'https://shared.akamai.steamstatic.com/x/header.jpg',
  packages: [pack(298833, 'Metro Exodus - Gold Edition', '4.00'), pack(298828, 'Metro Exodus', market.price)],
});

beforeEach(async () => {
  await resetDb();
  pictures = [];
  market = { price: '2.00', inStock: true, balance: '100', listed: true };
  gifts = new Map();
  placed = [];
  onPlace = (body) => {
    gifts.set(String(body.partner_order_id), { status: 'pending' });
    return {
      code: 0,
      type: 'steam-gift',
      order_id: 'GL1',
      status: 'pending',
      price: market.price,
      currency: 'USD',
    };
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL, init: RequestInit = {}) => {
      const url = new URL(input);
      const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
      if (url.hostname === 'api.steampowered.com')
        return Response.json({ response: { store_items: [{ appid: 412020, assets: market.assets ?? {} }] } });
      if (url.hostname === 'shared.akamai.steamstatic.com') {
        pictures.push(url.pathname);
        return new Response(PNG);
      }
      if (url.hostname === 'open.er-api.com')
        return Response.json({
          result: 'success',
          base_code: 'USD',
          time_last_update_unix: Math.floor(Date.now() / 1000),
          rates: { USD: 1, EGP: 50 },
        });
      if (url.pathname === '/auth/token') return Response.json({ code: 0, token: 't' });
      if (url.pathname === '/client/balance')
        return Response.json({ code: 0, balance: { balance: market.balance, currency: 'USD' } });
      if (url.pathname === '/steam-gifts/apps/batch')
        return Response.json({ code: 0, items: market.listed ? [game()] : [], not_found: [] });
      if (url.pathname === '/orders/steam-gift') {
        placed.push(body);
        const answer = onPlace(body);
        if (answer instanceof Error) throw answer;
        return Response.json(answer);
      }
      if (url.pathname === '/orders/steam-gift/info') {
        const info = gifts.get(url.searchParams.get('partner_order_id')!);
        return Response.json(
          info
            ? { code: 0, order_id: 'GL1', price: market.price, currency: 'USD', ...info }
            : { code: -44, message: 'Order not found' },
        );
      }
      if (url.pathname.startsWith('/products/')) return Response.json({ code: 0, categories: [], pages: 1 });
      throw new Error(`unexpected call: ${url}`);
    }),
  );
});

/** Metro Exodus added with a 20% margin and turned on */
async function shop() {
  const zone = await createZone('EG', 'EGP');
  await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
  const provider = await createProvider('galaxylink');
  await setSettings({ testMode: false });
  const { id } = await games.add({ appId: 412020, marginPct: 20 });
  await prisma.product.update({ where: { id }, data: { isActive: true } });
  const user = await createUser({ zoneId: zone.id });
  const packs = await prisma.productPackage.findMany({
    where: { productRegion: { productId: id } },
    orderBy: { sortOrder: 'asc' },
    include: { prices: true, offers: { include: { topup: true } } },
  });
  return { zone, provider, productId: id, user, packs, packageId: packs[0]!.id };
}

async function paid(s: Awaited<ReturnType<typeof shop>>, isTest = false, link = LINK) {
  const body = placeOrderBody.parse({ packageId: s.packageId, fields: { STEAM_INVITE: link } });
  if (isTest) await setSettings({ testMode: true });
  const { draft } = await orderDraft(s.zone, body);
  return prisma.order.create({ data: { ...draft, userId: s.user.id, status: 'PAID', paidAt: new Date() } });
}
const load = (id: string) =>
  prisma.order.findUniqueOrThrow({ where: { id }, include: { attempts: { orderBy: { createdAt: 'asc' } } } });
/** Time passes, then a round */
async function later(id: string, minutes = 6) {
  const { attempts } = await load(id);
  for (const a of attempts) {
    const back = (d: Date) => new Date(d.getTime() - minutes * 60_000);
    await prisma.orderAttempt.update({
      where: { id: a.id },
      data: { createdAt: back(a.createdAt), checkedAt: a.checkedAt && back(a.checkedAt) },
    });
  }
  await runFulfillmentRound();
  return load(id);
}

describe('adding a game', () => {
  it('makes a hidden product with texts in both languages, its editions, and prices that keep the margin', async () => {
    const s = await shop();
    const p = await prisma.product.findUniqueOrThrow({
      where: { id: s.productId },
      include: { checkoutFields: true, faqs: true, steps: true, tags: true, category: true },
    });
    expect(p).toMatchObject({ kind: 'STEAM_GAME', slug: 'metro-exodus', steamAppId: 412020 });
    for (const text of [
      p.nameAr,
      p.contentAr,
      p.contentEn,
      p.metaTitleAr,
      p.metaDescriptionEn,
      p.imageAltAr,
      p.termsAr,
    ])
      expect(text).toBeTruthy();
    expect(p.checkoutFields.map((f) => f.kind)).toEqual(['STEAM_INVITE']);
    expect(p.faqs.length && p.steps.length && p.tags.length).toBeTruthy();
    // Cheapest first: 2.00 USD × 50 ÷ 0.8
    expect(s.packs.map((x) => [x.nameEn, Number(x.prices[0]!.price)])).toEqual([
      ['Standard Edition', 125],
      ['Gold Edition', 250],
    ]);
    await expect(games.add({ appId: 412020, marginPct: 20 })).rejects.toThrow('already');
  });

  it('fills in the page before adding, and saves it as staff edited it', async () => {
    await createZone('EG', 'EGP');
    await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
    await createProvider('galaxylink');
    const { imageUrl, bannerUrl, ...page } = await games.draft({ appId: 412020 });
    expect([page.nameEn, page.slug, page.isActive]).toEqual(['Metro Exodus', 'metro-exodus', false]);
    expect(page.metaTitleAr && page.contentAr && page.faqs.length && imageUrl && bannerUrl).toBeTruthy();
    expect(await prisma.product.count()).toBe(0);

    const body = addGameBody.parse({
      appId: 412020,
      marginPct: 20,
      packageIds: [298828],
      page: {
        ...page,
        cardImagePath: null,
        noteEndsAt: null,
        nameEn: 'Metro Exodus PC',
        metaTitleEn: 'My title',
        slug: 'metro-pc',
        tags: [],
        isActive: true,
      },
    });
    const { id } = await games.add(body);
    expect(
      await prisma.product.findUniqueOrThrow({
        where: { id },
        include: { tags: true, checkoutFields: true },
      }),
    ).toMatchObject({
      nameEn: 'Metro Exodus PC',
      metaTitleEn: 'My title',
      slug: 'metro-pc',
      isActive: true,
      kind: 'STEAM_GAME',
      imagePath: page.imagePath,
      tags: [],
      checkoutFields: [{ kind: 'STEAM_INVITE' }],
    });
    await expect(games.draft({ appId: 412020 })).rejects.toThrow('already');
    // What the page can never change
    for (const extra of [{ kind: 'TOPUP' }, { categoryId: crypto.randomUUID() }, { checkoutFields: [] }])
      expect(addGameBody.safeParse({ ...body, page: { ...body.page, ...extra } }).success).toBe(false);
  });

  it("reads the pictures from Steam's list, and never an address outside the game's own folder", async () => {
    await createZone('EG', 'EGP');
    await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
    await createProvider('galaxylink');
    const folder = 'a'.repeat(40);
    market.assets = {
      library_capsule_2x: `${folder}/library_capsule_2x.jpg`,
      library_hero: '../../../evil.jpg',
    };
    await games.draft({ appId: 412020 });
    expect(pictures.map((p) => p.split('/412020/')[1]).sort()).toEqual([
      `${folder}/library_capsule_2x.jpg`,
      'library_hero.jpg',
    ]);
  });

  it('every ready game has complete texts that fit, once each', () => {
    expect(new Set(READY_GAMES.map((g) => g.appId)).size).toBe(READY_GAMES.length);
    const image = `/uploads/products/${crypto.randomUUID()}.png`;
    for (const g of READY_GAMES) {
      const { product, tags, faqs, steps } = gameTexts({ name: g.nameEn }, g);
      const page = {
        ...product,
        tags,
        faqs,
        steps,
        slug: 'x',
        imagePath: image,
        bannerPath: null,
        cardImagePath: null,
        noteEndsAt: null,
        isActive: false,
      };
      const body = addGameBody.safeParse({ appId: g.appId, marginPct: 10, page });
      expect(body.error, g.nameEn).toBeUndefined();
      expect(/[\u0600-\u06ff]/.test(`${g.descriptionEn}${g.contentEn}`), g.nameEn).toBe(false);
      expect(product.descriptionEn.length, g.nameEn).toBeLessThan(200);
    }
  });

  it('names editions without repeating the game', () => {
    expect(editionName('Mortal Kombat 1', 'Mortal Kombat 1 Definitive Edition').nameEn).toBe(
      'Definitive Edition',
    );
    expect(editionName('Call of Duty®', 'Call of Duty®: Black Ops 6').nameEn).toBe('Black Ops 6');
    expect(editionName('Ready or Not', 'Ready Or Not').nameEn).toBe('Standard Edition');
  });
});

describe('the added games in the dashboard', () => {
  it('lists only Steam games, with cost, price and profit, and Products leaves them out', async () => {
    const s = await shop();
    const { data, meta } = await games.listAdded(listAddedQuery.parse({}));
    expect(meta.total).toBe(1);
    expect(data[0]).toMatchObject({ id: s.productId, steamAppId: 412020, isActive: true });
    expect(data[0]!.editions.map((e) => [e.nameEn, e.cost, e.price, e.profit, e.marginPct])).toEqual([
      ['Standard Edition', 100, 125, 25, 20],
      ['Gold Edition', 200, 250, 50, 20],
    ]);
    const found = async (search: string) =>
      (await games.listAdded(listAddedQuery.parse({ search }))).meta.total;
    expect([await found('metro'), await found('412020'), await found('zelda')]).toEqual([1, 1, 0]);
    expect((await games.listAdded(listAddedQuery.parse({ isActive: 'false' }))).meta.total).toBe(0);
    expect((await products.list(listProductsQuery.parse({ withoutSteam: 'true' }))).meta.total).toBe(0);
    expect((await products.list(listProductsQuery.parse({}))).meta.total).toBe(1);
  });

  it('a new profit and discount give a new price, and a hidden edition stays hidden', async () => {
    const s = await shop();
    const [standard, gold] = s.packs.map((p) => p.id);
    const { editions } = await games.updateEditions(s.productId, {
      editions: [
        { id: standard!, isActive: true, marginPct: 50, discount: { type: 'PERCENT', value: 10 } },
        { id: gold!, isActive: false, marginPct: 20, discount: null },
      ],
    });
    // 100 ÷ 0.5 = 200, less 10%
    expect(editions[0]).toMatchObject({ price: 180, fullPrice: 200, profit: 80, marginPct: 50 });
    expect(editions[1]).toMatchObject({ price: 250, isActive: false, discount: null });
    const back = await games.updateEditions(s.productId, {
      editions: [{ id: standard!, isActive: true, marginPct: 20, discount: null }],
    });
    expect(back.editions[0]).toMatchObject({ price: 125, fullPrice: 125, discount: null });
  });

  it('refuses another product and another game’s editions', async () => {
    const s = await shop();
    const change = { isActive: true, marginPct: 10, discount: null };
    await expect(
      games.updateEditions(s.productId, { editions: [{ id: crypto.randomUUID(), ...change }] }),
    ).rejects.toThrow('not on this game');
    await expect(
      games.updateEditions(crypto.randomUUID(), { editions: [{ id: s.packageId, ...change }] }),
    ).rejects.toThrow('not found');
    await prisma.product.update({ where: { id: s.productId }, data: { kind: 'TOPUP' } });
    await expect(games.editionsOf(s.productId)).rejects.toThrow('not found');
  });

  it('adds an edition left out before, once', async () => {
    await createZone('EG', 'EGP');
    await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
    await createProvider('galaxylink');
    const { id } = await games.add({ appId: 412020, packageIds: [298828], marginPct: 20 });
    const before = await games.editionsOf(id);
    expect([before.editions.length, before.more.map((e) => e.packageId)]).toEqual([1, [298833]]);
    const after = await games.addEditions(id, { packageIds: [298833], marginPct: 50 });
    expect(after.editions.map((e) => [e.nameEn, e.price])).toEqual([
      ['Standard Edition', 125],
      ['Gold Edition', 400],
    ]);
    expect((await games.editionsOf(id)).more).toEqual([]);
    await expect(games.addEditions(id, { packageIds: [298833], marginPct: 50 })).rejects.toThrow('already');
  });

  it('the page still opens while GalaxyLink is down', async () => {
    const s = await shop();
    const answer = globalThis.fetch;
    vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
      if (new URL(input).pathname.startsWith('/steam-gifts')) throw new Error('down');
      return answer(input, init);
    });
    expect(await games.editionsOf(s.productId)).toMatchObject({ more: [], editions: [{}, {}] });
  });
});

describe('prices follow the supplier', () => {
  it('moves the price and the discount with the cost, and marks a removed game out of stock', async () => {
    const s = await shop();
    await prisma.packagePrice.update({
      where: { id: s.packs[1]!.prices[0]!.id },
      data: { discountType: 'PERCENT', discountValue: 10, compareAtPrice: 250, price: 225 },
    });
    market.price = '3.00';
    await games.refresh();
    const price = (id: string) => prisma.packagePrice.findUniqueOrThrow({ where: { id } });
    expect(Number((await price(s.packs[0]!.prices[0]!.id)).price)).toBe(188);
    expect(Number((await price(s.packs[1]!.prices[0]!.id)).price)).toBe(225);

    market.listed = false;
    await games.refresh();
    expect(await prisma.topup.count({ where: { providerSku: { not: null }, inStock: true } })).toBe(0);
    expect(Number((await price(s.packs[0]!.prices[0]!.id)).price)).toBe(188);
  });

  it('a fixed discount never takes the price below the cost', async () => {
    const s = await shop();
    const id = s.packs[1]!.prices[0]!.id;
    await prisma.packagePrice.update({
      where: { id },
      data: { discountType: 'FIXED', discountValue: 100, compareAtPrice: 250, price: 150 },
    });
    await games.refresh();
    const now = await prisma.packagePrice.findUniqueOrThrow({ where: { id } });
    expect(Number(now.price)).toBe(200);
    expect(Number(now.compareAtPrice)).toBe(250);
  });

  it('an answer without a list of games changes nothing', async () => {
    await shop();
    const good = globalThis.fetch;
    vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) =>
      String(input).includes('/apps/batch') ? Response.json({ code: 0 }) : good(input, init),
    );
    await games.refresh();
    expect(await prisma.topup.count({ where: { providerSku: { not: null }, inStock: true } })).toBe(2);
  });

  it("GalaxyLink's normal sync leaves the games alone", async () => {
    const s = await shop();
    await runSync(s.provider.id);
    expect(
      await prisma.topup.count({ where: { providerSku: { startsWith: 'steam:' }, inStock: true } }),
    ).toBe(2);
  });

  it('stops the customer before paying when the cost jumped, stock ran out or our balance is short', async () => {
    const s = await shop();
    const body = placeOrderBody.parse({ packageId: s.packageId, fields: { STEAM_INVITE: LINK } });
    await expect(orderDraft(s.zone, body)).resolves.toBeTruthy();
    market.price = '2.20';
    await expect(orderDraft(s.zone, body)).rejects.toThrow('Out of stock');
    market = { ...market, price: '2.00', inStock: false };
    await expect(orderDraft(s.zone, body)).rejects.toThrow('Out of stock');
    market = { ...market, inStock: true, balance: '1' };
    await expect(orderDraft(s.zone, body)).rejects.toThrow('Out of stock');
    market.balance = '100';
    await expect(orderDraft(s.zone, { ...body, quantity: 2 })).rejects.toThrow('One gift per order');
  });
});

describe('the invite link', () => {
  it('takes only a full quick invite link', () => {
    for (const ok of [LINK, ` ${LINK}/ `, 's.team/p/abcd-efgh/ABCDEFGH', 'http://s.team/p/cv-kq/ABCDEFGH'])
      expect(steamInviteField.parse(ok)).toMatch(/^https:\/\/s\.team\/p\/[a-z-]+\/ABCDEFGH$/);
    for (const bad of [
      'https://steamcommunity.com/id/someone',
      'https://s.team/p/abcd-efgh',
      'https://s.team.evil.com/p/abcd-efgh/ABCDEFGH',
      'https://evil.com/?https://s.team/p/abcd-efgh/ABCDEFGH',
    ])
      expect(steamInviteField.safeParse(bad).success).toBe(false);
  });

  it('knows the Steam account whatever the end of the link', () => {
    expect(accountKeyOf({ STEAM_INVITE: LINK })).toBe('steam:abcd-efgh');
    expect(accountKeyOf({ STEAM_INVITE: LINK.replace('ABCDEFGH', 'ZZZZZZZZ') })).toBe('steam:abcd-efgh');
  });
});

describe('sending the gift', () => {
  it('sent, waits for the customer, then done: bought once, and followed for days', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    await runFulfillmentRound();
    const key = `GA${number}-1`;
    expect(placed).toEqual([{ partner_order_id: key, package_id: 298828, region: 'TR', invite_url: LINK }]);

    gifts.set(key, { status: 'shipped' });
    let o = await later(id);
    expect(customerView(o)).toMatchObject({ status: 'PROCESSING', waitingFor: 'ACCEPT_GIFT' });

    // Three days without an answer: still asked about
    o = await later(id, 3 * 24 * 60);
    expect(o.waitingFor).toBe('ACCEPT_GIFT');
    gifts.set(key, { status: 'completed' });
    o = await later(id, 90);
    expect(o).toMatchObject({ status: 'COMPLETED', waitingFor: null });
    expect(Number(o.costUsd)).toBe(2);
    expect(placed).toHaveLength(1);
  });

  it('a link that fails later asks for a new one, and only then buys again', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${number}-1`, {
      status: 'refunded',
      error: { code: 'INVALID_INVITE_LINK', message: 'Check the link' },
    });
    const o = await later(id);
    expect(customerView(o)).toMatchObject({ status: 'PROCESSING', waitingFor: 'NEW_INVITE' });
    await later(id);
    expect(placed).toHaveLength(1);

    const stranger = await createUser();
    const next = 'https://s.team/p/wxyz-abcd/NEWLINK1';
    await expect(sendSteamInvite(stranger.id, id, next)).rejects.toThrow('not found');
    await sendSteamInvite(s.user.id, id, next);
    await expect(sendSteamInvite(s.user.id, id, next)).rejects.toThrow('not waiting');
    await vi.waitFor(async () => {
      await runFulfillmentRound();
      expect(placed).toHaveLength(2);
    });
    expect(placed[1]).toMatchObject({ partner_order_id: `GA${number}-2`, invite_url: next });
    expect((await load(id)).accountKey).toBe('steam:wxyz-abcd');
  });

  it('a new link after the sale ended buys nothing at a loss', async () => {
    const s = await shop();
    const { id } = await paid(s);
    onPlace = () => ({ code: -167, message: 'Invalid invite_url' });
    await runFulfillmentRound();
    expect(placed).toHaveLength(1);
    market.price = '8.00';
    await games.refresh();
    await sendSteamInvite(s.user.id, id, 'https://s.team/p/wxyz-abcd/NEWLINK1');
    await vi.waitFor(async () => {
      await runFulfillmentRound();
      expect(await load(id)).toMatchObject({ status: 'FAILED' });
    });
    expect((await load(id)).failureReason).toContain('costs more than the customer paid');
    expect(placed).toHaveLength(1);
  });

  it('a sent gift stays sent through an unclear answer, and staff cannot fail it', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${number}-1`, { status: 'shipped' });
    expect((await later(id)).waitingFor).toBe('ACCEPT_GIFT');
    gifts.clear();
    const o = await later(id, 60);
    expect(o).toMatchObject({ status: 'PROCESSING', waitingFor: 'ACCEPT_GIFT' });
    await expect(markAttemptFailed(id, o.attempts[0]!.id)).rejects.toThrow('can still be accepted');
    expect(placed).toHaveLength(1);
  });

  it('a link refused at once asks for a new one too', async () => {
    const s = await shop();
    const { id } = await paid(s);
    onPlace = () => ({ code: -167, message: 'Invalid invite_url' });
    await runFulfillmentRound();
    expect(await load(id)).toMatchObject({ status: 'PROCESSING', waitingFor: 'NEW_INVITE' });
  });

  it.each(['FRIEND_ADD_TEMPORARY_ERROR', 'BASE_GAME_REQUIRED', 'DELIVERY_ERROR'])(
    'refunded with %s fails the order and buys nothing more',
    async (code) => {
      const s = await shop();
      const { id, number } = await paid(s);
      await runFulfillmentRound();
      gifts.set(`GA${number}-1`, { status: 'refunded', error: { code, message: 'No' } });
      const o = await later(id);
      expect(o.status).toBe('FAILED');
      expect(o.failureReason).toContain(code);
      expect(placed).toHaveLength(1);
    },
  );

  it('an error text without a refund is not a failure', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${number}-1`, {
      status: 'processing',
      error: { code: 'FRIEND_ADD_TEMPORARY_ERROR', message: 'Try again' },
    });
    const o = await later(id);
    expect(o.status).toBe('PROCESSING');
    expect(placed).toHaveLength(1);
  });

  it('a lost answer is looked up under the same id, never bought again', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    onPlace = (body) => {
      gifts.set(String(body.partner_order_id), { status: 'processing' });
      return new Error('socket hang up');
    };
    await runFulfillmentRound();
    expect((await load(id)).attempts[0]!.status).toBe('UNKNOWN');
    gifts.set(`GA${number}-1`, { status: 'completed' });
    expect((await later(id)).status).toBe('COMPLETED');
    expect(placed).toHaveLength(1);
  });

  it('an order they took and then cannot find is never bought again', async () => {
    const s = await shop();
    const { id } = await paid(s);
    await runFulfillmentRound();
    gifts.clear();
    const o = await later(id, 60);
    expect(o.status).toBe('PROCESSING');
    expect(placed).toHaveLength(1);
  });

  it('thirty waiting gifts do not hold up other orders', async () => {
    const s = await shop();
    const first = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${first.number}-1`, { status: 'shipped' });
    await later(first.id);
    const row = await load(first.id);
    const { id: _i, number: _n, attempts, ...copy } = row;
    for (let i = 0; i < 30; i++) {
      const o = await prisma.order.create({
        data: { ...copy, tracking: undefined, checkoutData: copy.checkoutData as object },
      });
      const { id: _a, ...a } = attempts[0]!;
      await prisma.orderAttempt.create({
        data: { ...a, orderId: o.id, transactionId: `OLD-${i}`, checkedAt: new Date() },
      });
    }
    const fresh = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${fresh.number}-1`, { status: 'completed' });
    expect((await later(fresh.id)).status).toBe('COMPLETED');
  });
});

describe('test orders', () => {
  it('play the steps without ever ordering at GalaxyLink', async () => {
    const s = await shop();
    const { id } = await paid(s, true);
    await runFulfillmentRound();
    const o = await load(id);
    expect(o).toMatchObject({ isTest: true, status: 'PROCESSING' });
    expect(o.attempts[0]!.providerOrderId).toContain('TEST-');

    const bad = await paid(s, true, 'https://s.team/p/abcd-efgh/BADLINK1');
    await runFulfillmentRound();
    expect((await getMine(s.user.id, bad.id)).waitingFor).toBe('NEW_INVITE');
    expect(placed).toHaveLength(0);
  });

  it('a real top-up at GalaxyLink still has no test mode', async () => {
    const input = { kind: 'topup', sku: '1', testMode: true, fields: {} } as unknown as PlaceOrderInput;
    const res = await galaxylink.placeOrder!({ apiBaseUrl: 'https://x.test.invalid', settings: {} }, input);
    expect(res.state).toBe('REJECTED');
    expect(env.GALAXYLINK_CLIENT_ID).toBe('1');
  });
});
