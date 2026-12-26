import { beforeEach, describe, expect, it } from 'vitest';
import { createCatalog, createZone, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

let zoneId = '';
let url = '';
let slug = '';
let packageId = '';
let token = '';

const save = (price: Record<string, unknown>) =>
  http('patch', url, { token }).send({ prices: [{ zoneId, ...price }] });
const saved = () => prisma.packagePrice.findFirstOrThrow({ where: { packageId } });

beforeEach(async () => {
  await resetDb();
  zoneId = (await createZone('EG', 'EGP')).id;
  const cat = await createCatalog({ prices: [{ zoneId, price: '259.00' }], offers: [] });
  slug = cat.product.slug;
  packageId = cat.pack.id;
  url = `/api/v1/products/${cat.product.id}/packages/${packageId}`;
  token = (await signedIn({ role: 'ADMIN' })).accessToken;
});

describe("a package's own discount", () => {
  it('the price, the old price and how it was set are kept, and the store gets them', async () => {
    const body = { price: 219, compareAtPrice: 259, discountType: 'FIXED', discountValue: 40 };
    expect((await save(body)).status).toBeLessThan(300);
    const row = await saved();
    expect([row.price.toNumber(), row.discountType, row.discountValue?.toNumber()]).toEqual([
      219,
      'FIXED',
      40,
    ]);

    const store = await http('get', `/api/v1/store/products/${slug}`);
    expect(store.body.product.regions[0].packages[0]).toMatchObject({
      price: '219',
      compareAtPrice: '259',
      discountType: 'FIXED',
    });
  });

  it('a percentage is rounded up to a whole number', async () => {
    // 15% off 259 is 220.15
    const body = { price: 221, compareAtPrice: 259, discountType: 'PERCENT', discountValue: 15 };
    expect((await save(body)).status).toBeLessThan(300);
    expect((await saved()).discountType).toBe('PERCENT');
  });

  it('a price that is not what the discount gives is refused', async () => {
    const res = await save({ price: 200, compareAtPrice: 259, discountType: 'PERCENT', discountValue: 15 });
    expect(res.status).toBe(400);
    expect((await saved()).price.toNumber()).toBe(259);
  });

  it('half a discount is refused; no discount and a plain old price still work', async () => {
    expect((await save({ price: 219, compareAtPrice: 259, discountType: 'FIXED' })).status).toBe(400);
    expect((await save({ price: 219, discountType: 'FIXED', discountValue: 40 })).status).toBe(400);
    expect((await save({ price: 219, compareAtPrice: 259 })).status).toBeLessThan(300);
    expect((await save({ price: 259 })).status).toBeLessThan(300);
    expect((await saved()).discountType).toBeNull();
  });
});
