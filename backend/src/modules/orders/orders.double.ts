import type { Prisma } from '@prisma/client';
import { ApiError } from '../../utils/api-error';
import {
  type Buyer,
  type DiscountBasis,
  GIVEN_BACK,
  lock,
  notReplaced,
} from '../discounts/discounts.pricing';

/**
 * A double is sold once: to a customer's account, and for a game account whoever pays, so a new sign-up doesn't get
 * it again. An unpaid order holds it. Cancelled or refunded gives it back, unless a top-up of it arrived.
 * Staff may order one again (to put a problem right).
 */

const WORDS = {
  USED: 'You already had this double top-up. It is once per account',
  GAME_ACCOUNT: 'This game account already had this double top-up. It is once per account',
  UNPAID: 'You have an unpaid order for this double top-up. Pay it or cancel it first',
};

/** Why this buyer can't have the double, with their own order that has it; null when they can */
export async function doubleTaken(
  db: Prisma.TransactionClient,
  basis: DiscountBasis,
  buyer: Buyer,
  placing = false,
) {
  if (basis.deliverTimes < 2 || !buyer.isCustomer) return null;
  if (placing && basis.accountKey) await lock(db, `double:${basis.packageId}:${basis.accountKey}`);
  const same: Prisma.OrderWhereInput[] = [
    ...(buyer.userId ? [{ userId: buyer.userId }] : []),
    ...(basis.accountKey ? [{ accountKey: basis.accountKey }] : []),
  ];
  if (same.length === 0) return null;
  const orders = await db.order.findMany({
    where: {
      packageId: basis.packageId,
      deliverTimes: { gt: 1 },
      isTest: basis.isTest,
      ...notReplaced(buyer),
      AND: [{ OR: same }, { OR: [GIVEN_BACK, { attempts: { some: { status: 'COMPLETED' } } }] }],
    },
    orderBy: { createdAt: 'desc' },
    select: { id: true, number: true, userId: true, status: true },
  });
  if (orders.length === 0) return null;
  const mine = orders.filter((o) => o.userId === buyer.userId);
  const had = mine.find((o) => o.status !== 'PENDING_PAYMENT');
  const own = had ?? mine[0];
  // Another customer's order is never named
  if (!own) return { reason: 'GAME_ACCOUNT' as const, order: null };
  return {
    reason: had ? ('USED' as const) : ('UNPAID' as const),
    order: { id: own.id, number: own.number },
  };
}

/** Refuses the order being placed, inside its transaction */
export async function assertDoubleFree(tx: Prisma.TransactionClient, basis: DiscountBasis, buyer: Buyer) {
  const taken = await doubleTaken(tx, basis, buyer, true);
  if (taken) throw ApiError.conflict(WORDS[taken.reason], { code: `DOUBLE_${taken.reason}` });
}
