import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../src/config/env';
import type { ProviderAdapter } from '../src/modules/providers/adapters/types';
import { reportPaidOrders } from '../src/modules/analytics/purchases.service';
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
import { fakeAdapter } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake'],
}));

const TOKEN = 'server-token-1234567890';
const VISIT = { visitorId: 'v_abcdef123', sessionId: 's_abcdef123' };
const EVENTS = '/api/v1/store/events';

let ids: { zoneId: string; userId: string; productId: string; packageId: string; slug: string };
let admin: string;
const sent: { url: string; init: RequestInit }[] = [];

beforeEach(async () => {
  await resetDb();
  adapters.set('fake', fakeAdapter().adapter);
  await prisma.visitorEvent.deleteMany();
  await prisma.trackingPixel.deleteMany();
  sent.length = 0;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    sent.push({ url: String(url), init });
    return new Response('{}');
  });
  const zone = await createZone('EG', 'EGP');
  const user = await createUser({ zoneId: zone.id });
  const provider = await createProvider('fake');
  const { product, pack } = await createCatalog({
    kind: 'TOPUP',
    checkoutFields: [{ kind: 'PLAYER_ID', required: true }],
    prices: [{ zoneId: zone.id, price: '250.00' }],
    offers: [{ providerId: provider.id, priceUsd: '4.00' }],
  });
  ids = { zoneId: zone.id, userId: user.id, productId: product.id, packageId: pack.id, slug: product.slug };
  admin = (await signedIn({ role: 'ADMIN' })).accessToken;
});
afterEach(() => vi.unstubAllGlobals());

/** Events are taken only from the store's own server */
const postEvents = () => http('post', EVENTS).set('X-Store-Key', env.STORE_SERVER_KEY ?? '');

const addPixel = (body: object) =>
  http('post', '/api/v1/tracking-pixels', { token: admin }).send({
    name: 'Test',
    platform: 'META',
    pixelId: '123456789012',
    serverToken: TOKEN,
    ...body,
  });

async function paidOrder(tracking: object | null, isTest = false) {
  const order = await createOrder({
    userId: ids.userId,
    zoneId: ids.zoneId,
    packageId: ids.packageId,
    productId: ids.productId,
    status: 'PAID',
    // Events are stamped by the database engine's clock: a second later keeps the order certain
    paidAt: new Date(Date.now() + 1000),
  });
  return prisma.order.update({ where: { id: order.id }, data: { isTest, ...(tracking && { tracking }) } });
}

describe('visitor events', () => {
  it('saves store events and never a purchase', async () => {
    const ok = await postEvents().send({
      ...VISIT,
      events: [
        { type: 'PAGE_VIEW', path: '/', referrer: 'l.facebook.com' },
        { type: 'VIEW_ITEM', path: `/products/${ids.slug}`, productSlug: ids.slug },
        { type: 'SELECT_PACKAGE', path: `/products/${ids.slug}`, packageId: ids.packageId, value: 250 },
      ],
    });
    expect(ok.status).toBe(204);
    const forged = await postEvents().send({ ...VISIT, events: [{ type: 'PURCHASE', path: '/' }] });
    expect(forged.status).toBe(400);
    const rows = await prisma.visitorEvent.findMany({ orderBy: { id: 'asc' } });
    expect(rows.map((r) => [r.type, r.source, r.productId])).toEqual([
      ['PAGE_VIEW', 'facebook', null],
      ['VIEW_ITEM', null, ids.productId],
      ['SELECT_PACKAGE', null, ids.productId],
    ]);
  });
});

describe('pixels', () => {
  it('never returns the server token, and stores it encrypted', async () => {
    const made = await addPixel({});
    expect(made.status).toBe(201);
    expect(made.body.hasServerToken).toBe(true);
    const list = await http('get', '/api/v1/tracking-pixels', { token: admin });
    const store = await http('get', '/api/v1/store/tracking');
    expect(JSON.stringify([made.body, list.body, store.body])).not.toContain(TOKEN);
    expect(store.body.pixels[0]).not.toHaveProperty('hasServerToken');
    expect((await prisma.trackingPixel.findFirstOrThrow()).serverToken).toMatch(/^enc:/);
    // The activity log says who added it, without the token
    const log = await vi.waitFor(() =>
      prisma.activityLog.findFirstOrThrow({ where: { action: 'pixel.created' } }),
    );
    expect(JSON.stringify(log)).not.toContain(TOKEN);
  });

  it('is closed to customers', async () => {
    const { accessToken } = await signedIn({ zoneId: ids.zoneId });
    for (const path of ['/api/v1/tracking-pixels', '/api/v1/analytics/overview']) {
      expect((await http('get', path, { token: accessToken })).status).toBe(403);
      expect((await http('get', path)).status).toBe(401);
    }
  });

  it('changing one field keeps the rest: a page pixel switched off and on stays on its page', async () => {
    const { body } = await addPixel({ scope: 'PAGES', paths: ['/products/one'], isActive: false });
    const patch = (data: object) =>
      http('patch', `/api/v1/tracking-pixels/${body.id}`, { token: admin }).send(data);
    expect((await patch({ name: 'Renamed' })).body).toMatchObject({ isActive: false, scope: 'PAGES' });
    expect((await patch({ isActive: true })).body).toMatchObject({
      isActive: true,
      scope: 'PAGES',
      paths: ['/products/one'],
      hasServerToken: true,
    });
    expect((await patch({ pixelId: 'G-WRONG1' })).status).toBe(400);
    expect((await patch({ paths: [] })).status).toBe(400);
    // Moved to another platform: the old platform's token never goes along
    const moved = await patch({ platform: 'TIKTOK', pixelId: 'ABCDEFGHIJKL12' });
    expect(moved.body).toMatchObject({ platform: 'TIKTOK', hasServerToken: false });
  });

  it('refuses an id of another platform and a page pixel without pages', async () => {
    expect((await addPixel({ pixelId: 'G-ABC1234' })).status).toBe(400);
    expect((await addPixel({ scope: 'PAGES', paths: [] })).status).toBe(400);
  });
});

describe('bad requests', () => {
  it.runIf(env.STORE_SERVER_KEY)('refuses events that do not come from the store', async () => {
    const res = await http('post', EVENTS).send({ ...VISIT, events: [{ type: 'PAGE_VIEW', path: '/' }] });
    expect(res.status).toBe(403);
  });

  it('a NUL character or an impossible date is a 400, never a server error', async () => {
    const nul = await postEvents().send({
      ...VISIT,
      events: [{ type: 'PAGE_VIEW', path: '/a\u0000b' }],
    });
    expect(nul.status).toBe(400);
    const day = await http('get', '/api/v1/analytics/overview?from=2026-13-45', { token: admin });
    expect(day.status).toBe(400);
  });
});

describe('orders', () => {
  it('keeps the visit with the order, never shows it to the customer, and never refuses an order over it', async () => {
    await setSettings({ ordersEnabled: true, maintenanceMode: false, testMode: true });
    const { accessToken } = await signedIn({ zoneId: ids.zoneId });
    const place = (tracking: object) =>
      http('post', '/api/v1/orders', { token: accessToken }).send({
        packageId: ids.packageId,
        fields: { PLAYER_ID: '12345' },
        tracking,
      });
    const good = await place({ ...VISIT, adConsent: true, ip: '1.2.3.4' });
    expect(good.status, JSON.stringify(good.body)).toBe(201);
    expect(JSON.stringify(good.body)).not.toMatch(/1\.2\.3\.4|tracking/);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: good.body.id } })).tracking).toMatchObject(
      VISIT,
    );
    for (const tracking of [
      { visitorId: '<script>', fbp: 'x'.repeat(9999) },
      { ...VISIT, fbc: 'fb.1.1.a\u0000b' },
    ]) {
      const bad = await place(tracking);
      expect(bad.status).toBe(201);
      expect((await prisma.order.findUniqueOrThrow({ where: { id: bad.body.id } })).tracking).toBeNull();
    }
  });
});

describe('purchases', () => {
  it('reports a paid order once, with hashed customer data only', async () => {
    await addPixel({});
    const order = await paidOrder({ ...VISIT, adConsent: true, fbp: 'fb.1.1.1', ip: '1.2.3.4' });
    await Promise.all([reportPaidOrders(), reportPaidOrders()]);
    await reportPaidOrders();
    expect(await prisma.visitorEvent.count({ where: { type: 'PURCHASE', orderId: order.id } })).toBe(1);
    expect(sent).toHaveLength(1);
    const body = String(sent[0]!.init.body);
    const event = JSON.parse(body).data[0];
    expect(event.event_id).toBe(`order_${order.number}`);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: ids.userId } });
    expect(body).not.toContain(user.email);
    expect(event.user_data.em).toMatch(/^[0-9a-f]{64}$/);
    expect(sent[0]!.url).not.toContain(TOKEN);
    // Sent with the IP, then only the visit stays on the order
    expect(body).toContain('1.2.3.4');
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).tracking).toEqual(VISIT);
  });

  it('sends nothing without ad consent, or for a test order; test orders are no sales here either', async () => {
    await addPixel({});
    await paidOrder({ ...VISIT, adConsent: false });
    await paidOrder(null);
    await paidOrder({ ...VISIT, adConsent: true }, true);
    await reportPaidOrders();
    expect(sent).toHaveLength(0);
    expect(await prisma.visitorEvent.count({ where: { type: 'PURCHASE' } })).toBe(2);
  });

  // Rules written before each kind had its own page (/products/…) must keep working
  it.each(['products', 'top-ups'])('a pixel for one page (/%s/…) gets only that product', async (page) => {
    await addPixel({ scope: 'PAGES', paths: ['/products/another-game', '/top-ups/another-game'] });
    await addPixel({ pixelId: '999999999999', scope: 'PAGES', paths: [`/${page}/${ids.slug}`] });
    await paidOrder({ ...VISIT, adConsent: true });
    await reportPaidOrders();
    expect(sent.map((s) => s.url)).toEqual([expect.stringContaining('999999999999')]);
  });

  it('counts a sale only for its own product in the sources', async () => {
    const other = await createCatalog({
      kind: 'TOPUP',
      checkoutFields: [],
      prices: [{ zoneId: ids.zoneId, price: '10.00' }],
      offers: [],
    });
    await postEvents().send({
      ...VISIT,
      events: [
        {
          type: 'VIEW_ITEM',
          path: `/products/${other.product.slug}`,
          productSlug: other.product.slug,
          utm: { source: 'tiktok' },
        },
      ],
    });
    await paidOrder({ ...VISIT });
    await reportPaidOrders();
    const sources = async (id: string) =>
      (await http('get', `/api/v1/analytics/products/${id}`, { token: admin })).body.sources;
    expect(await sources(other.product.id)).toMatchObject([{ source: 'tiktok', purchases: 0, revenue: 0 }]);
    expect(await sources(ids.productId)).toMatchObject([{ source: 'tiktok', purchases: 1 }]);
  });

  it('shows the sale in the reports', async () => {
    await postEvents().send({
      ...VISIT,
      events: [{ type: 'VIEW_ITEM', path: `/products/${ids.slug}`, productSlug: ids.slug }],
    });
    const order = await paidOrder({ ...VISIT });
    await reportPaidOrders();
    const get = async (path: string) =>
      (await http('get', `/api/v1/analytics${path}`, { token: admin })).body;
    const overview = await get('/overview');
    expect(overview.totals).toMatchObject({ visitors: 1, sessions: 1, purchases: 1, conversionRate: 100 });
    expect(overview.totals.revenue).toBe(Number(order.totalPrice));
    expect((await get(`/products/${ids.productId}`)).totals).toMatchObject({ views: 1, purchases: 1 });
    expect((await get('/sessions?outcome=purchase')).total).toBe(1);
    const visit = await get(`/sessions/${VISIT.sessionId}`);
    expect(visit.events.at(-1)).toMatchObject({ type: 'PURCHASE', orderNumber: order.number });
  });
});
