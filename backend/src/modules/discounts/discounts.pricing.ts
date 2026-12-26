import { type Coupon, type DiscountType, Prisma, type ProductKind, type StoreSetting } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import type { FirstPurchaseLevel } from '../settings/settings.schema';

/**
 * What an order's discount is: a coupon, or the first-purchase discount (given by itself). Never both: the bigger
 * one counts. The server works it out from the database, the store only sends the code. It may sell below the
 * supplier's cost: the owner decides how much a new customer is worth.
 *
 * Uses are counted from the orders themselves: an unpaid order holds its use, a cancelled or refunded one gives it
 * back. Placing an order counts under a lock, so two orders at once can't share the last use.
 */

/** Orders that no longer count as a use or as an earlier purchase */
export const GIVEN_BACK: Prisma.OrderWhereInput = { status: { notIn: ['CANCELED', 'REFUNDED'] } };

export type DiscountBasis = {
  kind: ProductKind;
  categoryId: string;
  productId: string;
  packageId: string;
  subtotal: Prisma.Decimal;
  /** 2 = a double: codes don't work on it */
  deliverTimes: number;
  isTest: boolean;
  accountKey: string | null;
  /** Read before the order's transaction, which must not wait for a second connection */
  settings: StoreSetting;
};
/** Who buys. No id: a new customer checking out (their account doesn't exist yet) */
export type Buyer = { userId: string | null; isCustomer: boolean; replaces?: string };

/** Leaves out the buyer's own unpaid order that this one replaces */
export const notReplaced = ({ userId, replaces }: Buyer): Prisma.OrderWhereInput =>
  userId && replaces ? { NOT: { id: replaces, userId, status: 'PENDING_PAYMENT' } } : {};

export type CouponProblem = 'INVALID' | 'EXPIRED' | 'USED_UP' | 'USED_BY_YOU' | 'MIN_ORDER' | 'NOT_FOR_THIS';

type Discount = {
  kind: 'COUPON' | 'FIRST_PURCHASE';
  amount: Prisma.Decimal;
  total: Prisma.Decimal;
  coupon: { id: string; code: string } | null;
};

/**
 * The discount and the new total. The total is a whole number, rounded up: wallets pay whole pounds, so the price
 * shown is the price paid. null when nothing comes off.
 */
export function amountOff(
  rule: { type: DiscountType; value: Prisma.Decimal; maxDiscount: Prisma.Decimal | null },
  subtotal: Prisma.Decimal,
) {
  let off = rule.type === 'FIXED' ? rule.value : subtotal.mul(rule.value).div(100);
  if (rule.type === 'PERCENT' && rule.maxDiscount) off = Prisma.Decimal.min(off, rule.maxDiscount);
  const total = subtotal.sub(off).ceil();
  const amount = subtotal.sub(total);
  return total.gt(0) && amount.gt(0) ? { amount, total } : null;
}

export const lock = (tx: Prisma.TransactionClient, key: string) =>
  tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;

const worksOn = (c: Coupon, b: DiscountBasis) =>
  (c.categoryIds.length === 0 && c.productIds.length === 0 && c.packageIds.length === 0) ||
  c.categoryIds.includes(b.categoryId) ||
  c.productIds.includes(b.productId) ||
  c.packageIds.includes(b.packageId);

async function couponDiscount(
  db: Prisma.TransactionClient,
  code: string,
  basis: DiscountBasis,
  buyer: Buyer,
  placing: boolean,
): Promise<{ problem: CouponProblem; minOrder?: string } | { discount: Discount }> {
  const coupon = await db.coupon.findUnique({ where: { code } });
  const now = new Date();
  // Off and not started read the same as a code that doesn't exist
  if (!coupon?.isActive || (coupon.startsAt && coupon.startsAt > now)) return { problem: 'INVALID' };
  if (coupon.endsAt && coupon.endsAt <= now) return { problem: 'EXPIRED' };
  if (basis.deliverTimes > 1 || !worksOn(coupon, basis)) return { problem: 'NOT_FOR_THIS' };
  if (coupon.minOrder && basis.subtotal.lt(coupon.minOrder))
    return { problem: 'MIN_ORDER', minOrder: coupon.minOrder.toString() };

  if (placing) await lock(db, `coupon:${coupon.id}`);
  const used: Prisma.OrderWhereInput = {
    ...GIVEN_BACK,
    ...notReplaced(buyer),
    couponId: coupon.id,
    isTest: basis.isTest,
  };
  if (coupon.maxUses !== null && (await db.order.count({ where: used })) >= coupon.maxUses)
    return { problem: 'USED_UP' };
  if (coupon.maxUsesPerUser !== null && buyer.userId) {
    const mine = await db.order.count({ where: { ...used, userId: buyer.userId } });
    if (mine >= coupon.maxUsesPerUser) return { problem: 'USED_BY_YOU' };
  }
  const off = amountOff(coupon, basis.subtotal);
  if (!off) return { problem: 'NOT_FOR_THIS' };
  return { discount: { kind: 'COUPON', ...off, coupon: { id: coupon.id, code: coupon.code } } };
}

/** The first-purchase level for an order of this size; null when there is none or the discount is off */
function firstPurchaseLevel(s: StoreSetting, subtotal: Prisma.Decimal) {
  if (!s.firstPurchaseEnabled) return null;
  const level = (s.firstPurchaseLevels as FirstPurchaseLevel[]).find(
    (l) => subtotal.gte(l.from) && (l.to === null || subtotal.lt(l.to)),
  );
  if (!level) return null;
  return {
    type: level.type,
    value: new Prisma.Decimal(level.value),
    maxDiscount: level.maxDiscount === null ? null : new Prisma.Decimal(level.maxDiscount),
  };
}

/**
 * Only for a customer with no earlier paid order, on the account or for the same game account. One unpaid order at a
 * time may hold it. held: the customer's own order that does.
 */
async function firstPurchaseDiscount(
  db: Prisma.TransactionClient,
  basis: DiscountBasis,
  buyer: Buyer,
  placing: boolean,
): Promise<{ discount: Discount | null; held: { id: string; number: number } | null }> {
  const none = { discount: null, held: null };
  const rule = firstPurchaseLevel(basis.settings, basis.subtotal);
  // Steam games leave too little profit for it
  if (basis.kind === 'STEAM_GAME') return none;
  if (!rule || !buyer.isCustomer || (basis.settings.firstPurchaseTopupsOnly && basis.kind !== 'TOPUP'))
    return none;
  const off = amountOff(rule, basis.subtotal);
  if (!off) return none;

  if (placing && basis.accountKey) await lock(db, `first-purchase:${basis.productId}:${basis.accountKey}`);
  const same: Prisma.OrderWhereInput[] = [
    ...(buyer.userId ? [{ userId: buyer.userId }] : []),
    ...(basis.accountKey ? [{ productId: basis.productId, accountKey: basis.accountKey }] : []),
  ];
  if (same.length > 0) {
    const earlier = await db.order.findFirst({
      where: {
        isTest: basis.isTest,
        ...notReplaced(buyer),
        AND: [
          { OR: same },
          {
            OR: [
              { ...GIVEN_BACK, paidAt: { not: null } },
              { status: 'PENDING_PAYMENT', discountKind: 'FIRST_PURCHASE' },
            ],
          },
        ],
      },
      // A paid one first: it settles the question
      orderBy: { paidAt: { sort: 'desc', nulls: 'last' } },
      select: { id: true, number: true, userId: true, paidAt: true },
    });
    if (earlier) {
      const mine = !earlier.paidAt && buyer.userId === earlier.userId;
      return { discount: null, held: mine ? { id: earlier.id, number: earlier.number } : null };
    }
  }
  return { discount: { kind: 'FIRST_PURCHASE', ...off, coupon: null }, held: null };
}

/** The order's price with the best discount, and what became of the code */
export async function priceWithDiscount(
  basis: DiscountBasis,
  buyer: Buyer,
  couponCode: string | undefined,
  /** The transaction placing the order: uses are then counted under a lock */
  tx?: Prisma.TransactionClient,
) {
  const db = tx ?? prisma;
  // One after the other: a transaction runs one query at a time, and every order takes its locks in this order
  const coupon = couponCode ? await couponDiscount(db, couponCode, basis, buyer, !!tx) : null;
  const first = await firstPurchaseDiscount(db, basis, buyer, !!tx);

  const fromCoupon = coupon && 'discount' in coupon ? coupon.discount : null;
  const best =
    fromCoupon && first.discount
      ? first.discount.amount.gt(fromCoupon.amount)
        ? first.discount
        : fromCoupon
      : (fromCoupon ?? first.discount);
  return {
    discount: best,
    total: best?.total ?? basis.subtotal,
    coupon: coupon
      ? {
          code: couponCode!,
          /** BEATEN: it works, but the first-purchase discount is bigger */
          status: 'problem' in coupon ? coupon.problem : best === fromCoupon ? 'APPLIED' : 'BEATEN',
          minOrder: 'problem' in coupon ? (coupon.minOrder ?? null) : null,
        }
      : null,
    /** The customer's own unpaid order that holds the first-purchase discount */
    firstPurchaseHeldBy: first.held,
  };
}

const PROBLEMS: Record<string, string> = {
  INVALID: 'This code does not exist or is not active',
  EXPIRED: 'This code has ended',
  USED_UP: 'This code was used up',
  USED_BY_YOU: 'You already used this code',
  MIN_ORDER: 'The order is too small for this code',
  NOT_FOR_THIS: 'This code does not work on this package',
};

/**
 * The discount columns of an order being placed, inside its transaction. A code that doesn't work refuses the order
 * (never sold at another price than the customer saw), and so does a total above the one the customer saw.
 */
export async function discountForOrder(
  tx: Prisma.TransactionClient,
  basis: DiscountBasis,
  buyer: Buyer,
  { couponCode, expectedTotal }: { couponCode?: string; expectedTotal?: number },
) {
  const { discount, total, coupon } = await priceWithDiscount(basis, buyer, couponCode, tx);
  const problem = coupon && PROBLEMS[coupon.status];
  if (problem) throw ApiError.conflict(problem, { code: `COUPON_${coupon.status}` });
  if (expectedTotal !== undefined && total.gt(expectedTotal))
    throw ApiError.conflict('The price changed, check it and order again', { code: 'PRICE_CHANGED' });
  return {
    totalPrice: total,
    discountAmount: discount?.amount ?? 0,
    discountKind: discount?.kind ?? null,
    couponId: discount?.coupon?.id ?? null,
    couponCode: discount?.coupon?.code ?? null,
  };
}
