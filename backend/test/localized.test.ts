import { beforeEach, describe, expect, it } from 'vitest';
import {
  createCatalog,
  createOrder,
  createProvider,
  createZone,
  prisma,
  resetDb,
  signedIn,
} from './helpers/db';
import { http } from './helpers/http';
import { langOf, localize } from '../src/middlewares/locale';

/** Every key that still comes in an En/Ar pair, anywhere in an answer */
function pairsLeft(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) return value.flatMap((v, i) => pairsLeft(v, `${path}[${i}]`));
  if (value === null || typeof value !== 'object') return [];
  const obj = value as Record<string, unknown>;
  return Object.entries(obj).flatMap(([k, v]) => {
    const base = /^(.+)En$/.exec(k)?.[1];
    return [...(base && `${base}Ar` in obj ? [`${path}.${k}`] : []), ...pairsLeft(v, `${path}.${k}`)];
  });
}

let slug = '';
let categorySlug = '';
let zoneId = '';

beforeEach(async () => {
  await resetDb();
  const zone = await createZone('EG', 'EGP');
  zoneId = zone.id;
  const provider = await createProvider('p1');
  const { product, category } = await createCatalog({
    prices: [{ zoneId, price: '100.00' }],
    offers: [{ providerId: provider.id, priceUsd: '1.00' }],
  });
  await prisma.product.update({
    where: { id: product.id },
    data: { nameEn: 'Gift Card', nameAr: 'بطاقة هدايا' },
  });
  slug = product.slug;
  categorySlug = category.slug;
});

const get = (path: string, lang?: string) => {
  const req = http('get', `/api/v1${path}`);
  return lang ? req.set('Accept-Language', lang) : req;
};

describe('store answers come in the language asked for', () => {
  it('every store read: one name per thing, no En/Ar pairs left, and caches keep one copy per language', async () => {
    for (const path of [
      '/store/zones',
      '/store/home',
      '/store/categories',
      `/store/categories/${categorySlug}`,
      '/store/shop',
      '/store/products',
      `/store/products/${slug}`,
      '/settings/public',
    ]) {
      for (const lang of ['ar', 'en']) {
        const res = await get(path, lang);
        expect(res.status, path).toBe(200);
        expect(pairsLeft(res.body), `${path} (${lang})`).toEqual([]);
        expect(res.headers.vary, path).toMatch(/Accept-Language/i);
      }
    }
  });

  it('the sitemap and the cards say what kind a product is: each kind has its own page', async () => {
    const { products } = (await get('/store/sitemap')).body;
    expect(products).toContainEqual(expect.objectContaining({ kind: 'GIFT_CARD' }));
    const { data } = (await get('/store/products')).body;
    // Not by slug: lists stay cached between tests
    expect(data).toContainEqual(expect.objectContaining({ kind: 'GIFT_CARD', wideImageUrl: null }));
  });

  it('Arabic by default, English when asked', async () => {
    expect((await get(`/store/products/${slug}`)).body.product.name).toBe('بطاقة هدايا');
    expect((await get(`/store/products/${slug}`, 'ar-EG,ar;q=0.9')).body.product.name).toBe('بطاقة هدايا');
    expect((await get(`/store/products/${slug}`, 'en-US,en;q=0.9')).body.product.name).toBe('Gift Card');
    const list = await get('/store/products', 'en');
    expect(list.body.data[0]).toMatchObject({ name: 'Gift Card' });
    expect(list.body.data[0]).not.toHaveProperty('nameEn');
  });

  it("the customer's own orders too", async () => {
    const { user, accessToken: token } = await signedIn({ zoneId });
    const order = await createOrder({ userId: user.id, zoneId });
    await prisma.order.update({
      where: { id: order.id },
      data: { productNameAr: 'بطاقة', productNameEn: 'Card' },
    });
    const list = await http('get', '/api/v1/orders/me', { token }).set('Accept-Language', 'en');
    expect(pairsLeft(list.body)).toEqual([]);
    expect(list.body.data[0]).toMatchObject({ productName: 'Card' });
    const one = await http('get', `/api/v1/orders/me/${order.id}`, { token });
    expect(pairsLeft(one.body)).toEqual([]);
    expect(one.body).toMatchObject({ productName: 'بطاقة' });
  });

  it('the admin app keeps both languages', async () => {
    const { accessToken: token } = await signedIn({ role: 'ADMIN' });
    const res = await http('get', '/api/v1/products', { token }).set('Accept-Language', 'en');
    expect(res.status).toBe(200);
    expect(res.body.data[0]).toHaveProperty('nameEn');
    expect(res.body.data[0]).toHaveProperty('nameAr');
  });
});

describe('localize', () => {
  it('falls back to the other language when one is empty, and leaves dates and lone fields alone', () => {
    const at = new Date(0);
    expect(localize({ nameEn: 'A', nameAr: '', at, titleEn: 'only' }, 'ar')).toEqual({
      name: 'A',
      at,
      titleEn: 'only',
    });
    expect(localize([{ x: { labelEn: 'L', labelAr: 'ل' } }], 'ar')).toEqual([{ x: { label: 'ل' } }]);
  });

  it('reads Accept-Language: the first of ar/en wins, Arabic otherwise', () => {
    const req = (h?: string) => ({ headers: { 'accept-language': h } }) as never;
    expect(langOf(req())).toBe('ar');
    expect(langOf(req('fr-FR,en;q=0.8'))).toBe('en');
    expect(langOf(req('en-GB'))).toBe('en');
    expect(langOf(req('de'))).toBe('ar');
  });
});
