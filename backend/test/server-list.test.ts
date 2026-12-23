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
});
