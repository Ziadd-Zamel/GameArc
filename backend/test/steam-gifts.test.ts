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
  steamCountries,
} from '../src/modules/orders/orders.service';
import { STEAM_COUNTRIES, steamRegionOf } from '../src/modules/providers/adapters/steam-countries';
import { galaxylink } from '../src/modules/providers/adapters/galaxylink';
import type { PlaceOrderInput } from '../src/modules/providers/adapters/types';
import { runSync } from '../src/modules/providers/providers.sync';
import { autoPrice, priceBeforeSale } from '../src/modules/products/auto-price';
import { gameTags } from '../src/modules/steam-games/steam-games.tags';
import { getTree } from '../src/modules/products/packages.service';
import { listProductsQuery } from '../src/modules/products/products.schema';
import * as products from '../src/modules/products/products.service';
import { addGameBody, listAddedQuery } from '../src/modules/steam-games/steam-games.schema';
import * as games from '../src/modules/steam-games/steam-games.service';
import { READY_GAMES } from '../src/modules/steam-games/ready-games';
import { editionName, gameTexts } from '../src/modules/steam-games/steam-games.texts';
import * as store from '../src/modules/store/store.service';
import { removeUpload } from '../src/modules/uploads/uploads.service';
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
/** Always ahead of today */
const SALE_ENDS = new Date(Date.now() + 7 * 86_400_000).toISOString();
let market: {
  /** Steam's sale, in percent */
  sale?: number;
  price: string;
  inStock: boolean;
  balance: string;
  listed: boolean;
  /** A region it is not sold in now */
  notIn?: string;
  assets?: Record<string, string>;
  /** More of Steam's item list, and its game page (none = Steam is busy) */
  item?: object;
  app?: object;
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
  discount_percent: market.sale ?? null,
  discount_end_date: market.sale ? SALE_ENDS : null,
  prices: ['TR', 'SA', 'IN', 'RU'].map((region) => ({
    region,
    price,
    currency: 'USD',
    in_stock: market.inStock && region !== market.notIn,
  })),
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
        return Response.json({
          response: { store_items: [{ appid: 412020, assets: market.assets ?? {}, ...market.item }] },
        });
      if (url.hostname === 'store.steampowered.com')
        return market.app
          ? Response.json({ 412020: { success: true, data: market.app } })
          : new Response('busy', { status: 429 });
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

/** Metro Exodus added, which shows it right away */
async function shop() {
  const zone = await createZone('EG', 'EGP');
  await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
  const provider = await createProvider('galaxylink');
  await setSettings({ testMode: false });
  const { id } = await games.add({ appId: 412020 });
  const user = await createUser({ zoneId: zone.id });
  const packs = await prisma.productPackage.findMany({
    where: { productRegion: { productId: id } },
    orderBy: { sortOrder: 'asc' },
    include: { prices: true, offers: { include: { topup: true } } },
  });
  return { zone, provider, productId: id, user, packs, packageId: packs[0]!.id };
}

async function paid(s: Awaited<ReturnType<typeof shop>>, isTest = false, link = LINK, country?: string) {
  const body = placeOrderBody.parse({
    packageId: s.packageId,
    fields: { STEAM_INVITE: link, STEAM_COUNTRY: country },
  });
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
  it('makes a hidden product with texts in both languages, its editions, and prices that keep the profit', async () => {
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
    // Cheapest first: costs 100 and 200
    expect(s.packs.map((x) => [x.nameEn, Number(x.prices[0]!.price)])).toEqual([
      ['Standard Edition', 130],
      ['Gold Edition', 250],
    ]);
    await expect(games.add({ appId: 412020 })).rejects.toThrow('already');
  });

  it('fills in the page before adding, and saves it as staff edited it', async () => {
    await createZone('EG', 'EGP');
    await prisma.region.create({ data: { code: 'EG', nameEn: 'Egypt', nameAr: 'مصر' } });
    await createProvider('galaxylink');
    const {
      imageUrl,
      bannerUrl,
      screenshots,
      gameInfo: _info,
      ...page
    } = await games.draft({ appId: 412020 });
    expect([page.nameEn, page.slug, page.isActive]).toEqual(['Metro Exodus', 'metro-exodus', true]);
    expect(page.metaTitleAr && page.contentAr && page.faqs.length && imageUrl && bannerUrl).toBeTruthy();
    expect(await prisma.product.count()).toBe(0);

    const body = addGameBody.parse({
      appId: 412020,
      packageIds: [298828],
      page: {
        ...page,
        screenshotPaths: screenshots.map((x) => x.path),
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

  it("saves the game's screenshots and facts, and asks its own questions", async () => {
    const shot = (n: number) => ({
      filename: `steam/apps/412020/ss_${String(n).repeat(40)}.jpg?t=1`,
      ordinal: n,
    });
    market.item = {
      screenshots: {
        all_ages_screenshots: [
          ...[6, 5, 4, 3, 2, 1].map(shot),
          { filename: `steam/apps/99/ss_${'a'.repeat(40)}.jpg`, ordinal: 0 },
          { filename: '../../evil.jpg', ordinal: 0 },
        ],
        mature_content_screenshots: [shot(9)],
      },
      reviews: { summary_filtered: { review_count: 1000, percent_positive: 92 } },
      release: { steam_release_date: 1575565200 },
    };
    market.app = {
      developers: ['4A Games'],
      publishers: ['Deep Silver'],
      supported_languages:
        'English<strong>*</strong>, French, Arabic<br><strong>*</strong>languages with full audio support',
      pc_requirements: {
        minimum:
          '<strong>Minimum:</strong><br><ul><li>Requires a 64-bit processor<br></li><li><strong>OS *:</strong> Windows 10<br></li><li><strong>Processor:</strong> Intel&reg; Core i5 <script>x</script><br></li><li><strong>Memory:</strong> 8 GB RAM</li><li><strong>Graphics:</strong> GTX 1050</li></ul>',
      },
      platforms: { windows: true, mac: false, linux: false },
      categories: [{ id: 2 }, { id: 18 }],
      metacritic: { score: 82 },
      ratings: { pegi: { rating: '18' } },
    };
    const s = await shop();
    const p = await products.getById(s.productId);
    expect(p.screenshots).toHaveLength(5);
    expect(pictures.filter((x) => x.includes('/ss_')).sort()).toEqual(
      [1, 2, 3, 4, 5].map(
        (n) => `/store_item_assets/steam/apps/412020/ss_${String(n).repeat(40)}.1920x1080.jpg`,
      ),
    );
    expect(p.gameInfo).toEqual({
      developers: ['4A Games'],
      publishers: ['Deep Silver'],
      releasedOn: '2019-12-05',
      modes: ['SINGLE'],
      controller: 'PARTIAL',
      languages: [
        { name: 'English', audio: true },
        { name: 'French', audio: false },
        { name: 'Arabic', audio: false },
      ],
      platforms: { windows: true, mac: false, linux: false },
      pegi: 18,
      metacritic: 82,
      reviews: { percent: 92, count: 1000 },
      minimum: [
        { part: 'os', value: 'Windows 10' },
        { part: 'processor', value: 'Intel Core i5 x' },
        { part: 'memory', value: '8 GB RAM' },
        { part: 'graphics', value: 'GTX 1050' },
      ],
      recommended: [],
    });
    expect(p.faqs.slice(0, 3).map((f) => f.answerEn.split(/[.:]/)[0])).toEqual([
      'Yes, for the text (menus and subtitles)',
      'At least it needs',
      'No',
    ]);
    const kept = p.screenshots[2]!.path;
    const after = await products.update(s.productId, { screenshotPaths: [kept] });
    expect(after.screenshots.map((x) => x.path)).toEqual([kept]);
    expect(vi.mocked(removeUpload)).toHaveBeenCalledWith(p.screenshots[0]!.path, 'products');
  });

  it("gives a game many tags, the written ones first and Steam's after them, each once", async () => {
    // Shooter (FPS), Post-apocalyptic, Horror, Shooter, Gore, Story, Nudity, Survival
    market.item = {
      tags: [1663, 3835, 1667, 1774, 4345, 1742, 6650, 1662].map((tagid) => ({ tagid, weight: 1 })),
    };
    // Metro Exodus has two written: Story and Shooter
    const s = await shop();
    const { tags } = await products.getById(s.productId);
    expect(tags.map((t) => t.labelEn)).toEqual([
      'Steam gift',
      'Story',
      'Shooter',
      'Post-apocalyptic',
      'Horror',
      'Survival',
    ]);
    const written = [{ labelEn: 'Story', labelAr: 'قصة' }];
    expect(gameTags(written, [19, 1742]).map((t) => t.labelEn)).toEqual(['Steam gift', 'Story', 'Action']);
    const all = [1695, 1742, 19, 21, 122, 1774, 1667, 1662, 1743, 1646, 29482, 4026, 699];
    expect(gameTags([], all)).toHaveLength(10);
  });

  it("works out the price before Steam's sale with the same profits", () => {
    const later = new Date(Date.now() + 60_000);
    // 100 at half price costs 200 without the sale: 200 + 50
    expect(priceBeforeSale(100, { percent: 50, endsAt: later })).toBe(250);
    expect(priceBeforeSale(100, { percent: 50, endsAt: null })).toBe(250);
    for (const sale of [
      { percent: null, endsAt: null },
      { percent: 0, endsAt: null },
      { percent: 100, endsAt: later },
      { percent: 50, endsAt: new Date(Date.now() - 1000) },
    ])
      expect(priceBeforeSale(100, sale)).toBeNull();
  });

  it("adds each of the owner's profits by cost", () => {
    expect([1, 49.99, 50, 99.99, 100, 199, 200, 399, 400, 799.99, 800, 1500].map(autoPrice)).toEqual([
      11, 60, 70, 120, 130, 229, 250, 449, 500, 900, 920, 1620,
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
        screenshotPaths: [],
        noteEndsAt: null,
        isActive: false,
      };
      const body = addGameBody.safeParse({ appId: g.appId, page });
      expect(body.error, g.nameEn).toBeUndefined();
      expect(/[\u0600-\u06ff]/.test(`${g.descriptionEn}${g.contentEn}`), g.nameEn).toBe(false);
      expect(product.descriptionEn.length, g.nameEn).toBeLessThan(200);
      // Search results cut longer ones
      for (const title of [product.metaTitleEn, product.metaTitleAr])
        expect(title.length, title).toBeLessThanOrEqual(75);
    }
  });

  it('names editions without repeating the game', () => {
    expect(editionName('Mortal Kombat 1', 'Mortal Kombat 1 Definitive Edition').nameEn).toBe(
      'Definitive Edition',
    );
    expect(editionName('Call of Duty®', 'Call of Duty®: Black Ops 6').nameEn).toBe('Black Ops 6');
    expect(editionName('Hunt - Complete Edition', 'Hunt — Remastered').nameEn).toBe('Remastered');
    expect(editionName('Ready or Not', 'Ready Or Not').nameEn).toBe('Standard Edition');
    expect(editionName('FighterZ', 'FighterZ - FighterZ Edition').nameEn).toBe('FighterZ Edition');
    expect(editionName("Assassin's Creed 2", "Assassin's Creed II").nameEn).toBe('Standard Edition');
    expect(editionName('Batman: Arkham City', 'Batman Arkham City GOTY').nameEn).toBe(
      'Game of the Year Edition',
    );
  });
});

describe('the added games in the dashboard', () => {
  it('lists only Steam games, with cost, price and profit, and Products leaves them out', async () => {
    const s = await shop();
    const { data, meta } = await games.listAdded(listAddedQuery.parse({}));
    expect(meta.total).toBe(1);
    expect(data[0]).toMatchObject({ id: s.productId, steamAppId: 412020, isActive: true });
    expect(data[0]!.editions.map((e) => [e.nameEn, e.cost, e.price, e.profit])).toEqual([
      ['Standard Edition', 100, 130, 30],
      ['Gold Edition', 200, 250, 50],
    ]);
    const found = async (search: string) =>
      (await games.listAdded(listAddedQuery.parse({ search }))).meta.total;
    expect([await found('metro'), await found('412020'), await found('zelda')]).toEqual([1, 1, 0]);
    expect((await games.listAdded(listAddedQuery.parse({ isActive: 'false' }))).meta.total).toBe(0);
    expect((await products.list(listProductsQuery.parse({ withoutSteam: 'true' }))).meta.total).toBe(0);
    expect((await products.list(listProductsQuery.parse({}))).meta.total).toBe(1);
  });

  it('a discount gives a new price, and a hidden edition stays hidden', async () => {
    const s = await shop();
    const [standard, gold] = s.packs.map((p) => p.id);
    const { editions } = await games.updateEditions(s.productId, {
      editions: [
        { id: standard!, isActive: true, discount: { type: 'PERCENT', value: 10 } },
        { id: gold!, isActive: false, discount: null },
      ],
    });
    // 100 + 30, less 10%
    expect(editions[0]).toMatchObject({ price: 117, fullPrice: 130, profit: 17 });
    expect(editions[1]).toMatchObject({ price: 250, isActive: false, discount: null });
    const back = await games.updateEditions(s.productId, {
      editions: [{ id: standard!, isActive: true, discount: null }],
    });
    expect(back.editions[0]).toMatchObject({ price: 130, fullPrice: 130, discount: null });
  });

  it('the store lists games by budget, on the price their card says, with their wide picture', async () => {
    const s = await shop();
    // Editions at 130 and 250: the card says 130
    const found = async (query: object) =>
      (await store.products({ page: 1, limit: 24, kind: 'STEAM_GAME', ...query })).data;
    expect((await found({ maxPrice: 200 })).map((p) => p.id)).toEqual([s.productId]);
    expect(await found({ maxPrice: 130 })).toEqual([]);
    expect(await found({ minPrice: 200, maxPrice: 500 })).toEqual([]);
    expect(await found({ minPrice: 130 })).toHaveLength(1);
    expect((await found({}))[0]!.wideImageUrl).toContain('/uploads/products/');
  });

  it('the games page: discounts with their end, best sellers in order, series of two, and tags to filter by', async () => {
    market.sale = 60;
    const s = await shop();
    const { categoryId } = await prisma.product.findUniqueOrThrow({ where: { id: s.productId } });
    // Another of the series, with a tag of its own and nothing to buy
    const second = await prisma.product.create({
      data: {
        slug: 'metro-2033',
        kind: 'STEAM_GAME',
        steamAppId: 43110,
        nameEn: 'Metro 2033',
        nameAr: 'مترو 2033',
        descriptionEn: 'x',
        descriptionAr: 'x',
        imagePath: '/uploads/products/x.png',
        categoryId,
        isActive: true,
        tags: { create: [{ labelEn: 'Hack and slash', labelAr: 'قتال بالأسلحة' }] },
      },
    });
    // The store remembers the country of the test before for a few seconds: a copy of it that remembers nothing
    vi.resetModules();
    const fresh = await import('../src/modules/store/store.service.js');
    const page = await fresh.games('EG', [43110, 412020]);
    expect(page.deals.map((d) => [d.id, d.saleEndsAt?.toISOString()])).toEqual([[s.productId, SALE_ENDS]]);
    expect(page.deals[0]!.tags.map((t) => t.labelEn)).not.toContain('Steam gift');
    // What can't be bought is not a best seller
    expect(page.best.map((p) => p.id)).toEqual([s.productId]);
    expect(page.series.map((x) => [x.slug, x.count])).toEqual([['metro', 2]]);
    expect(page.tags.map((t) => t.key)).toContain('hack-and-slash');

    const found = async (query: object) =>
      (await fresh.products({ page: 1, limit: 24, kind: 'STEAM_GAME', ...query })).data.map((p) => p.id);
    expect(await found({ series: 'metro' })).toHaveLength(2);
    expect(await found({ series: 'zelda' })).toEqual([]);
    expect(await found({ tags: ['hack-and-slash'] })).toEqual([second.id]);
    expect(await found({ tags: ['hack-and-slash', 'steam-gift'] })).toEqual([]);
    expect(await found({ tags: ['nothing'] })).toEqual([]);
  });

  it('refuses another product and another game’s editions', async () => {
    const s = await shop();
    const change = { isActive: true, discount: null };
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
    const { id } = await games.add({ appId: 412020, packageIds: [298828] });
    const before = await games.editionsOf(id);
    expect([before.editions.length, before.more.map((e) => e.packageId)]).toEqual([1, [298833]]);
    const after = await games.addEditions(id, { packageIds: [298833] });
    expect(after.editions.map((e) => [e.nameEn, e.price])).toEqual([
      ['Standard Edition', 130],
      ['Gold Edition', 250],
    ]);
    expect((await games.editionsOf(id)).more).toEqual([]);
    await expect(games.addEditions(id, { packageIds: [298833] })).rejects.toThrow('already');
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
  it("shows the price before Steam's sale while it lasts, and never sells for another price because of it", async () => {
    market.sale = 60;
    const s = await shop();
    const id = s.packs[0]!.prices[0]!.id;
    const price = async () => {
      const p = await prisma.packagePrice.findUniqueOrThrow({ where: { id } });
      return [Number(p.price), p.compareAtPrice && Number(p.compareAtPrice)];
    };
    // Costs 100 now and 250 without the sale
    expect(await price()).toEqual([130, 300]);

    // Our own discount is still taken from our price, not from the one before the sale
    const { editions } = await games.updateEditions(s.productId, {
      editions: [{ id: s.packageId, isActive: true, discount: { type: 'PERCENT', value: 10 } }],
    });
    expect(editions[0]).toMatchObject({ price: 117, fullPrice: 130, compareAtPrice: 300 });
    await games.updateEditions(s.productId, {
      editions: [{ id: s.packageId, isActive: true, discount: null }],
    });
    const zonePrice = async () =>
      (await getTree(s.productId)).productRegions[0]!.packages.find((p) => p.id === s.packageId)!.prices[0]!;
    expect(await zonePrice()).toMatchObject({ price: '130', compareAtPrice: '300', fullPrice: 130 });

    market.sale = undefined;
    market.price = '5.00';
    await games.refresh();
    expect(await price()).toEqual([300, null]);
  });

  it('moves the price and the discount with the cost, and marks a removed game out of stock', async () => {
    const s = await shop();
    await prisma.packagePrice.update({
      where: { id: s.packs[1]!.prices[0]!.id },
      data: { discountType: 'PERCENT', discountValue: 10, compareAtPrice: 250, price: 225 },
    });
    market.price = '3.00';
    await games.refresh();
    const price = (id: string) => prisma.packagePrice.findUniqueOrThrow({ where: { id } });
    expect(Number((await price(s.packs[0]!.prices[0]!.id)).price)).toBe(180);
    expect(Number((await price(s.packs[1]!.prices[0]!.id)).price)).toBe(225);

    market.listed = false;
    await games.refresh();
    expect(await prisma.topup.count({ where: { providerSku: { not: null }, inStock: true } })).toBe(0);
    expect(Number((await price(s.packs[0]!.prices[0]!.id)).price)).toBe(180);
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

describe('the country of the Steam account', () => {
  it('puts each country once in one of the 41 regions, Egypt with the Middle East', () => {
    expect(new Set(STEAM_COUNTRIES).size).toBe(STEAM_COUNTRIES.length);
    expect(new Set(STEAM_COUNTRIES.map(steamRegionOf)).size).toBe(41);
    expect(['EG', 'JO', 'SA', 'DE', 'BY', 'IN'].map(steamRegionOf)).toEqual([
      'TR',
      'TR',
      'SA',
      'FR',
      'GE',
      'IN',
    ]);
    const parse = (STEAM_COUNTRY: string) =>
      placeOrderBody.safeParse({ packageId: crypto.randomUUID(), fields: { STEAM_COUNTRY } }).success;
    expect([parse('sa'), parse('XX')]).toEqual([true, false]);
  });

  it.each([
    [undefined, 'EG', 'TR'],
    ['JO', 'JO', 'TR'],
    ['SA', 'SA', 'SA'],
    ['IN', 'IN', 'IN'],
  ])('%s: saved as %s, the gift is sent in %s', async (sent, saved, region) => {
    const s = await shop();
    const { id } = await paid(s, false, LINK, sent);
    await runFulfillmentRound();
    expect(placed).toEqual([expect.objectContaining({ region, package_id: 298828 })]);
    expect((await getMine(s.user.id, id)).fields.STEAM_COUNTRY).toBe(saved);
  });

  it('is offered only where the edition is sold, and refused before paying', async () => {
    const s = await shop();
    market.notIn = 'RU';
    const { countries } = await steamCountries(s.packageId);
    expect(countries).toEqual(expect.arrayContaining(['EG', 'JO', 'TR', 'SA', 'IN']));
    expect(countries).not.toContain('RU');
    expect(countries).not.toContain('US');
    await expect(paid(s, false, LINK, 'RU')).rejects.toThrow('Out of stock');
    await expect(paid(s, false, LINK, 'SA')).resolves.toBeTruthy();
  });

  it('shows every country when the supplier does not answer', async () => {
    const s = await shop();
    const works = globalThis.fetch;
    vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) =>
      String(input).includes('/steam-gifts/') ? new Response('busy', { status: 503 }) : works(input, init),
    );
    expect((await steamCountries(s.packageId)).countries).toEqual(STEAM_COUNTRIES);
  });

  it('a wrong one is refunded, then corrected and sent again without paying twice', async () => {
    const s = await shop();
    const { id, number } = await paid(s);
    await runFulfillmentRound();
    gifts.set(`GA${number}-1`, {
      status: 'refunded',
      error: { code: 'TRANSACTION_CREATION_FAILED', message: 'Check your region' },
    });
    expect(await later(id)).toMatchObject({ status: 'PROCESSING', waitingFor: 'NEW_INVITE' });
    expect(placed).toHaveLength(1);
    await sendSteamInvite(s.user.id, id, 'https://s.team/p/wxyz-abcd/NEWLINK1', 'SA');
    await vi.waitFor(async () => {
      await runFulfillmentRound();
      expect(placed).toHaveLength(2);
    });
    expect(placed.map((p) => p.region)).toEqual(['TR', 'SA']);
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
