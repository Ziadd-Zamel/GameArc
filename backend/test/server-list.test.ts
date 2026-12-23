import { beforeEach, describe, expect, it, vi } from 'vitest';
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
import { fakeAdapter } from './helpers/fake-provider';
import { http } from './helpers/http';

const adapters = vi.hoisted(() => new Map<string, ProviderAdapter>());
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: (slug: string) => adapters.get(slug),
  supportedProviderSlugs: ['fake', 'fake-other'],
}));

let zoneId = '';
let token = '';
let provider = '';
let other = '';
let n = 0;

const topup = async (packageId: string, providerId: string) => {
  const sku = `T-${(n += 1)}`;
  const item = await prisma.topup.create({
    data: {
      providerId,
      providerSku: sku,
      name: sku,
      slug: sku.toLowerCase(),
      providerPrice: '1',
      providerCurrency: 'USD',
      inStock: true,
    },
  });
  await prisma.packageOffer.create({ data: { packageId, topupId: item.id } });
  return item.id;
};

/** A game with a second package next to its first */
async function game() {
  const made = await createCatalog({
    kind: 'TOPUP',
    prices: [{ zoneId, price: '100' }],
    offers: [],
    checkoutFields: [
      { kind: 'PLAYER_ID', required: true },
      { kind: 'SERVER_ID', required: true },
    ],
  });
  const second = await prisma.productPackage.create({
    data: {
      productRegionId: made.productRegion.id,
      nameEn: 'Second',
      nameAr: 'Second',
      prices: { create: { zoneId, price: '200' } },
    },
  });
  return { first: made.pack.id, second: second.id };
}

const order = (packageId: string, serverListId: string) =>
  http('post', '/api/v1/orders', { token }).send({
    packageId,
    serverListId,
    fields: { PLAYER_ID: '132321312', SERVER_ID: 'os_usa' },
  });

beforeEach(async () => {
  await resetDb();
  adapters.set('fake', fakeAdapter().adapter);
  adapters.set('fake-other', fakeAdapter().adapter);
  zoneId = (await createZone('EG', 'EGP')).id;
  provider = (await createProvider('fake')).id;
  other = (await createProvider('fake-other')).id;
  await setSettings({ ordersEnabled: true });
  token = (await signedIn({ zoneId })).accessToken;
});

describe('the server list an order was picked from', () => {
  it("accepts another package's list of the same game, and stays with that list's supplier", async () => {
    const { first, second } = await game();
    const list = await topup(first, provider);
    await topup(second, other);
    await topup(second, provider);
    const res = await order(second, list);
    expect(res.body.error).toBeUndefined();
    expect(res.status).toBe(201);
    const saved = await prisma.order.findFirstOrThrow({ where: { packageId: second } });
    expect(saved.checkoutData).toMatchObject({ SERVER_ID: 'os_usa', serverProviderId: provider });
  });

  it("refuses a list from a supplier that doesn't sell the package, or from another game", async () => {
    const { first, second } = await game();
    const list = await topup(first, other);
    await topup(second, provider);
    expect((await order(second, list)).status).toBe(400);
    const elsewhere = await topup((await game()).first, provider);
    expect((await order(second, elsewhere)).status).toBe(400);
  });

  it('a list from a supplier test mode leaves out still lets a test order through', async () => {
    adapters.set('fake', fakeAdapter({ noTestMode: true }).adapter);
    await setSettings({ ordersEnabled: true, testMode: true });
    const { first } = await game();
    const list = await topup(first, provider);
    await topup(first, other);
    expect((await order(first, list)).status).toBe(201);
    const saved = await prisma.order.findFirstOrThrow({ where: { packageId: first } });
    expect(saved.checkoutData).not.toHaveProperty('serverProviderId');
  });
});

describe('GET /orders/servers', () => {
  const lists = (servers: { label: string; value: string }[]) => {
    const fetchServers = vi.fn(async () => servers);
    adapters.set('fake', { ...fakeAdapter().adapter, fetchServers });
    return fetchServers;
  };
  const ask = (packageId: string) => http('get', `/api/v1/orders/servers?packageId=${packageId}`, { token });

  it('asks the supplier once for shoppers arriving together, more often than the ID check allows', async () => {
    const fetchServers = lists([
      { label: 'Asia', value: 'a' },
      { label: 'Europe', value: 'e' },
    ]);
    const { first } = await game();
    const listId = await topup(first, provider);
    const answers = await Promise.all(Array.from({ length: 25 }, () => ask(first)));
    for (const res of answers) {
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ listId, servers: [{ value: 'a' }, { value: 'e' }] });
    }
    expect(fetchServers).toHaveBeenCalledTimes(1);
  });

  it('for real orders, leaves out a supplier that only takes test orders', async () => {
    const fetchServers = vi.fn(async () => [
      { label: 'Asia', value: 'a' },
      { label: 'Europe', value: 'e' },
    ]);
    adapters.set('fake', { ...fakeAdapter({ testOnly: true }).adapter, fetchServers });
    const { first } = await game();
    await topup(first, provider);
    await topup(first, other);
    expect((await ask(first)).body).toMatchObject({ listId: null, servers: [] });
    expect(fetchServers).not.toHaveBeenCalled();
  });

  it("keeps the server's name on the order, also when the list was not read yet (a restart)", async () => {
    lists([
      { label: 'America', value: 'os_usa' },
      { label: 'Europe', value: 'os_euro' },
    ]);
    const { first } = await game();
    const list = await topup(first, provider);
    expect((await order(first, list)).status).toBe(201);
    const saved = await prisma.order.findFirstOrThrow({ where: { packageId: first } });
    expect(saved.checkoutData).toMatchObject({ SERVER_ID: 'os_usa', serverName: 'America' });
  });

  it('finds the code of a server sent by its name (an old order continued)', async () => {
    lists([
      { label: 'America', value: 'os_usa' },
      { label: 'Europe', value: 'os_euro' },
    ]);
    const { first } = await game();
    await topup(first, provider);
    const res = await http('post', '/api/v1/orders', { token }).send({
      packageId: first,
      fields: { PLAYER_ID: '132321312', SERVER_ID: 'europe' },
    });
    expect(res.status).toBe(201);
    const saved = await prisma.order.findFirstOrThrow({ where: { packageId: first } });
    expect(saved.checkoutData).toMatchObject({ SERVER_ID: 'os_euro', serverProviderId: provider });
  });

  it('remembers that a supplier has no choice of servers', async () => {
    const fetchServers = lists([{ label: 'Only', value: 'o' }]);
    const { first } = await game();
    await topup(first, provider);
    for (let i = 0; i < 3; i += 1) expect((await ask(first)).body.servers).toEqual([]);
    expect(fetchServers).toHaveBeenCalledTimes(1);
  });

  it("shows the server's name on the customer's order, and keeps the code for the supplier", async () => {
    lists([
      { label: 'Asia', value: 'os_asia' },
      { label: 'America', value: 'os_usa' },
    ]);
    const { first } = await game();
    const list = await topup(first, provider);
    await ask(first);
    const res = await order(first, list);
    expect(res.status).toBe(201);
    const shown = await http('get', `/api/v1/orders/me/${res.body.id}`, { token });
    expect(shown.body.fields.SERVER_ID).toBe('America');
    const saved = await prisma.order.findFirstOrThrow({ where: { packageId: first } });
    expect(saved.checkoutData).toMatchObject({ SERVER_ID: 'os_usa', serverName: 'America' });
  });
});
