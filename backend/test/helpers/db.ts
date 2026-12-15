import { createHmac, randomUUID } from 'node:crypto';
import type { CheckoutFieldKind, Prisma, ProductKind, Role } from '@prisma/client';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';
import { hashPassword } from '../../src/lib/password';
import { issueTokens } from '../../src/modules/auth/auth.service';
import { update as updateSettings } from '../../src/modules/settings/settings.service';
import type { UpdateSettingsBody } from '../../src/modules/settings/settings.schema';

export { prisma };

/** The code every seeded sign-up code accepts */
export const SIGNUP_CODE = '246810';

/** A sign-up email code waiting for this email, as POST /auth/register/send-otp would leave it (hashed the same way) */
export async function seedSignupCode(email: string, code = SIGNUP_CODE) {
  const codeHash = createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(`signup-code:${email}:${code}`)
    .digest('hex');
  await prisma.signupEmailCode.upsert({
    where: { email },
    create: { email, codeHash, expiresAt: new Date(Date.now() + 10 * 60_000) },
    update: { codeHash, expiresAt: new Date(Date.now() + 10 * 60_000), attempts: 0 },
  });
}

/** Empties every table (the migrations table stays). The guard in setup.ts already checked it's a test database */
export async function resetDb() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length === 0) return;
  const list = tables.map((t) => `"${t.tablename}"`).join(', ');
  // A background write from the previous test (recordActivity doesn't wait) can deadlock with TRUNCATE.
  // Postgres aborts one side; retrying gives the same empty tables.
  for (let attempt = 1; ; attempt++) {
    try {
      // Table names come from pg_tables, never from input
      // eslint-disable-next-line no-restricted-syntax
      await prisma.$executeRawUnsafe(`TRUNCATE ${list} RESTART IDENTITY CASCADE`);
      return;
    } catch (err) {
      if (attempt >= 3 || !String(err).includes('40P01')) throw err;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
}

/**
 * Store settings through the real service, which also refreshes its 5 s cache. The row is made first: after
 * resetDb the service's cache may still remember a row that no longer exists.
 */
export async function setSettings(data: UpdateSettingsBody) {
  await prisma.storeSetting.upsert({ where: { id: 'store' }, create: { id: 'store' }, update: {} });
  return updateSettings(data);
}

const uid = () => randomUUID().slice(0, 8);

export async function createZone(code: 'EG' | 'SA', currency: 'EGP' | 'SAR', isActive = true) {
  return prisma.zone.create({
    data: {
      code,
      nameEn: code,
      nameAr: code,
      dialCode: code === 'EG' ? '+20' : '+966',
      currencyCode: currency,
      currencyEn: currency,
      currencyAr: currency,
      isActive,
    },
  });
}

export const PASSWORD = 'Correct-Horse-9';

/**
 * Real production scrypt hashes (~190 ms each), computed once per password per test file instead of once per
 * user. Login still verifies them with the real policy; only the salt is shared between test users.
 */
const hashes = new Map<string, Promise<string>>();
function testHash(password: string) {
  let hash = hashes.get(password);
  if (!hash) {
    hash = hashPassword(password);
    hashes.set(password, hash);
  }
  return hash;
}

export async function createUser(
  opts: { role?: Role; isActive?: boolean; email?: string; zoneId?: string; password?: string } = {},
) {
  return prisma.user.create({
    data: {
      email: opts.email ?? `user-${uid()}@test.invalid`,
      name: 'Test User',
      password: await testHash(opts.password ?? PASSWORD),
      role: opts.role ?? 'USER',
      isActive: opts.isActive ?? true,
      zoneId: opts.zoneId ?? null,
    },
  });
}

/** A signed-in user: real access + refresh tokens from the auth service */
export async function signedIn(opts: Parameters<typeof createUser>[0] = {}) {
  const user = await createUser(opts);
  const tokens = await issueTokens(user);
  return { user, ...tokens };
}

export async function createProvider(slug: string, isActive = true) {
  return prisma.provider.create({
    data: { slug, name: `Provider ${slug}`, apiBaseUrl: 'https://provider.test.invalid', isActive },
  });
}

type OfferSpec = { providerId: string; priceUsd: string; inStock?: boolean };

/**
 * A product with one region and one package, priced per zone and linked to provider gift cards.
 * Every switch defaults to "on sale".
 */
export async function createCatalog(opts: {
  prices: { zoneId: string; price: string }[];
  offers: OfferSpec[];
  kind?: ProductKind;
  productActive?: boolean;
  categoryActive?: boolean;
  regionActive?: boolean;
  packageActive?: boolean;
  checkoutFields?: { kind: CheckoutFieldKind; required: boolean }[];
}) {
  const id = uid();
  const category = await prisma.category.create({
    data: {
      nameEn: `Cat ${id}`,
      nameAr: `Cat ${id}`,
      descriptionEn: '-',
      descriptionAr: '-',
      slug: `cat-${id}`,
      isActive: opts.categoryActive ?? true,
    },
  });
  const product = await prisma.product.create({
    data: {
      kind: opts.kind ?? 'GIFT_CARD',
      categoryId: category.id,
      nameEn: `Product ${id}`,
      nameAr: `Product ${id}`,
      descriptionEn: '-',
      descriptionAr: '-',
      slug: `product-${id}`,
      imagePath: '/uploads/products/00000000-0000-4000-8000-000000000000.webp',
      isActive: opts.productActive ?? true,
      checkoutFields: { create: opts.checkoutFields ?? [] },
    },
  });
  const region = await prisma.region.create({
    data: { code: `R${id}`.slice(0, 10), nameEn: 'R', nameAr: 'R' },
  });
  const productRegion = await prisma.productRegion.create({
    data: { productId: product.id, regionId: region.id, isActive: opts.regionActive ?? true },
  });
  const pack = await prisma.productPackage.create({
    data: {
      productRegionId: productRegion.id,
      nameEn: `Pack ${id}`,
      nameAr: `Pack ${id}`,
      isActive: opts.packageActive ?? true,
      prices: { create: opts.prices.map((p) => ({ zoneId: p.zoneId, price: p.price })) },
    },
  });
  const giftCards = [];
  for (const [i, offer] of opts.offers.entries()) {
    const card = await prisma.giftCard.create({
      data: {
        providerId: offer.providerId,
        providerSku: `SKU-${id}-${i}`,
        slug: `gc-${id}-${i}`,
        name: `Card ${id} ${i}`,
        regionCode: 'GLB',
        providerPrice: offer.priceUsd,
        providerCurrency: 'USD',
        inStock: offer.inStock ?? true,
      },
    });
    await prisma.packageOffer.create({ data: { packageId: pack.id, giftCardId: card.id } });
    giftCards.push(card);
  }
  return { category, product, region, productRegion, pack, giftCards };
}

/** An order straight in the database, in any state (for payment and fulfilment tests) */
export async function createOrder(opts: {
  userId: string;
  zoneId: string;
  packageId?: string | null;
  productId?: string | null;
  status?: Prisma.OrderUncheckedCreateInput['status'];
  totalPrice?: string;
  quantity?: number;
  currency?: string;
  isTest?: boolean;
  paymentInvoiceId?: string | null;
  paymentAmount?: string | null;
  /** Defaults to EGP when there is an invoice */
  paymentCurrency?: string | null;
  paidAt?: Date | null;
  failureReason?: string | null;
  deliveredCodes?: string[];
}) {
  const total = opts.totalPrice ?? '149.50';
  return prisma.order.create({
    data: {
      userId: opts.userId,
      zoneId: opts.zoneId,
      packageId: opts.packageId ?? null,
      productId: opts.productId ?? null,
      kind: 'GIFT_CARD',
      productNameEn: 'Product',
      productNameAr: 'Product',
      packageNameEn: 'Pack',
      packageNameAr: 'Pack',
      regionCode: 'GLB',
      quantity: opts.quantity ?? 1,
      unitPrice: total,
      totalPrice: total,
      currency: opts.currency ?? 'EGP',
      status: opts.status ?? 'PENDING_PAYMENT',
      isTest: opts.isTest ?? false,
      paymentInvoiceId: opts.paymentInvoiceId ?? null,
      paymentUrl: opts.paymentInvoiceId ? 'https://pay.test.invalid/page' : null,
      paymentAmount: opts.paymentAmount ?? null,
      paymentCurrency:
        opts.paymentCurrency === undefined ? (opts.paymentInvoiceId ? 'EGP' : null) : opts.paymentCurrency,
      paidAt: opts.paidAt ?? null,
      failureReason: opts.failureReason ?? null,
      deliveredCodes: opts.deliveredCodes ?? [],
    },
  });
}
