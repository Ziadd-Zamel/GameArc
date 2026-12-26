import { type Coupon, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import type { CreateCouponBody, ListCouponsQuery, UpdateCouponBody } from './discounts.schema';

/** The dashboard's coupons. What a code takes off an order is in discounts.pricing */

const TARGETS = 10;

type Target = { id: string; type: 'CATEGORY' | 'PRODUCT' | 'PACKAGE'; nameEn: string; nameAr: string };

const packageSelect = {
  id: true,
  nameEn: true,
  nameAr: true,
  productRegion: {
    select: {
      region: { select: { code: true } },
      product: { select: { nameEn: true, nameAr: true } },
    },
  },
} satisfies Prisma.ProductPackageSelect;

const names = { id: true, nameEn: true, nameAr: true } as const;

/** Categories, products and packages, with names that say which package it is */
async function targets(where: {
  category: Prisma.CategoryWhereInput;
  product: Prisma.ProductWhereInput;
  pack: Prisma.ProductPackageWhereInput;
  take?: number;
}): Promise<Target[]> {
  const orderBy = { nameEn: 'asc' as const };
  const [categories, products, packs] = await Promise.all([
    prisma.category.findMany({ where: where.category, select: names, orderBy, take: where.take }),
    prisma.product.findMany({ where: where.product, select: names, orderBy, take: where.take }),
    prisma.productPackage.findMany({
      where: where.pack,
      select: packageSelect,
      orderBy: [{ productRegionId: 'asc' }, { sortOrder: 'asc' }],
      take: where.take,
    }),
  ]);
  return [
    ...categories.map((c) => ({ ...c, type: 'CATEGORY' as const })),
    ...products.map((p) => ({ ...p, type: 'PRODUCT' as const })),
    ...packs.map(({ id, nameEn, nameAr, productRegion: { region, product } }) => ({
      id,
      type: 'PACKAGE' as const,
      nameEn: `${product.nameEn} – ${nameEn} (${region.code})`,
      nameAr: `${product.nameAr} – ${nameAr} (${region.code})`,
    })),
  ];
}

/** What a coupon can be limited to: every word must match */
export function searchTargets(search: string) {
  const words = search.split(/\s+/).slice(0, 6);
  const named = (w: string) => ({
    OR: [
      { nameEn: { contains: w, mode: 'insensitive' as const } },
      { nameAr: { contains: w, mode: 'insensitive' as const } },
    ],
  });
  return targets({
    category: { AND: words.map(named) },
    product: { AND: words.map(named) },
    pack: { AND: words.map((w) => ({ OR: [named(w), { productRegion: { product: named(w) } }] })) },
    take: TARGETS,
  });
}

/** Coupons with their uses, the money given, and the names of what they work on */
async function views(coupons: Coupon[]) {
  const ids = (key: 'categoryIds' | 'productIds' | 'packageIds') => coupons.flatMap((c) => c[key]);
  const [used, found] = await Promise.all([
    prisma.order.groupBy({
      by: ['couponId', 'isTest'],
      where: { couponId: { in: coupons.map((c) => c.id) }, status: { notIn: ['CANCELED', 'REFUNDED'] } },
      _count: { _all: true },
      _sum: { discountAmount: true },
    }),
    targets({
      category: { id: { in: ids('categoryIds') } },
      product: { id: { in: ids('productIds') } },
      pack: { id: { in: ids('packageIds') } },
    }),
  ]);
  return coupons.map((c) => {
    const uses = used.filter((u) => u.couponId === c.id);
    const real = uses.find((u) => !u.isTest);
    const all = new Set([...c.categoryIds, ...c.productIds, ...c.packageIds]);
    return {
      ...c,
      value: Number(c.value),
      maxDiscount: c.maxDiscount === null ? null : Number(c.maxDiscount),
      minOrder: c.minOrder === null ? null : Number(c.minOrder),
      /** Orders holding or using it, unpaid ones included */
      uses: real?._count._all ?? 0,
      discountGiven: Number(real?._sum.discountAmount ?? 0),
      testUses: uses.find((u) => u.isTest)?._count._all ?? 0,
      targets: found.filter((t) => all.has(t.id)),
    };
  });
}

export async function list(query: ListCouponsQuery) {
  const where: Prisma.CouponWhereInput = query.search
    ? { code: { contains: query.search.toUpperCase() } }
    : {};
  const [rows, total] = await prisma.$transaction([
    prisma.coupon.findMany({ where, orderBy: { createdAt: 'desc' }, ...toSkipTake(query) }),
    prisma.coupon.count({ where }),
  ]);
  return paginated(await views(rows), total, query);
}

function assertRule(c: Pick<Coupon, 'type' | 'startsAt' | 'endsAt'> & { value: Prisma.Decimal | number }) {
  if (c.type === 'PERCENT' && Number(c.value) > 100) throw ApiError.badRequest('A percentage is at most 100');
  if (c.startsAt && c.endsAt && c.endsAt <= c.startsAt)
    throw ApiError.badRequest('The end must be after the start');
}

function rethrowTaken(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
    throw ApiError.conflict('This code already exists');
  throw err;
}

export async function create(data: CreateCouponBody) {
  assertRule(data);
  const coupon = await prisma.coupon.create({ data }).catch(rethrowTaken);
  return (await views([coupon]))[0];
}

/** Orders already placed keep the discount they got */
export async function update(id: string, data: UpdateCouponBody) {
  const current = await prisma.coupon.findUnique({ where: { id } });
  if (!current) throw ApiError.notFound('Coupon not found');
  assertRule({ ...current, ...data });
  const coupon = await prisma.coupon.update({ where: { id }, data }).catch(rethrowTaken);
  return (await views([coupon]))[0];
}

/** Its orders keep the code and the discount in their own columns */
export async function remove(id: string) {
  const { count } = await prisma.coupon.deleteMany({ where: { id } });
  if (count === 0) throw ApiError.notFound('Coupon not found');
}
