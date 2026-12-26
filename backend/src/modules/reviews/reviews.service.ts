import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, type PaginationQuery, toSkipTake } from '../../utils/pagination';
import { ownOrdersWhere } from '../payments/payments.service';
import { getSettings } from '../settings/settings.service';
import type { CreateReviewBody, ListReviewsQuery } from './reviews.schema';

/** Reviews by buyers: one per delivered order, shown in the store once approved. */

/** Only the first name is ever public */
const firstName = (name: string | null | undefined) => name?.trim().split(/\s+/)[0]?.slice(0, 40) || null;

export async function create(userId: string, orderId: string, { rating, comment }: CreateReviewBody) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, ...(await ownOrdersWhere(userId)) },
    select: { status: true, productId: true, isTest: true, user: { select: { name: true } } },
  });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== 'COMPLETED' || !order.productId)
    throw ApiError.conflict('Only delivered orders can be reviewed', { code: 'NOT_DELIVERED' });
  try {
    return await prisma.review.create({
      data: {
        orderId,
        productId: order.productId,
        isTest: order.isTest,
        rating,
        comment: comment || null,
        authorName: firstName(order.user.name),
      },
      select: { rating: true, comment: true, status: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
      throw ApiError.conflict('You already reviewed this order', { code: 'ALREADY_REVIEWED' });
    throw err;
  }
}

/** A product's approved reviews, newest first. Test orders' reviews show only while the store is in test mode */
export async function publicReviews(productId: string, query: PaginationQuery) {
  const { testMode } = await getSettings();
  const where: Prisma.ReviewWhereInput = {
    productId,
    status: 'APPROVED',
    ...(!testMode && { isTest: false }),
  };
  const [rows, sum] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      ...toSkipTake(query),
      select: { id: true, rating: true, comment: true, authorName: true, createdAt: true },
    }),
    prisma.review.aggregate({ where, _count: { _all: true }, _avg: { rating: true } }),
  ]);
  const count = sum._count._all;
  return {
    count,
    average: sum._avg.rating === null ? null : Math.round(sum._avg.rating * 10) / 10,
    ...paginated(rows, count, query),
  };
}

// ── Admin ───────────────────────────────────────────────────────────────

const adminSelect = {
  id: true,
  rating: true,
  comment: true,
  authorName: true,
  status: true,
  createdAt: true,
  order: {
    select: {
      id: true,
      number: true,
      isTest: true,
      productNameEn: true,
      productNameAr: true,
      packageNameEn: true,
      packageNameAr: true,
    },
  },
} satisfies Prisma.ReviewSelect;

export async function list(query: ListReviewsQuery) {
  const where: Prisma.ReviewWhereInput = { ...(query.status && { status: query.status }) };
  const [rows, total, pending] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      ...toSkipTake(query),
      select: adminSelect,
    }),
    prisma.review.count({ where }),
    prisma.review.count({ where: { status: 'PENDING' } }),
  ]);
  return { ...paginated(rows, total, query), pending };
}

export async function moderate(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED') {
  const { count } = await prisma.review.updateMany({ where: { id }, data: { status } });
  if (count === 0) throw ApiError.notFound('Review not found');
  return prisma.review.findUniqueOrThrow({ where: { id }, select: adminSelect });
}

export async function remove(id: string) {
  const { count } = await prisma.review.deleteMany({ where: { id } });
  if (count === 0) throw ApiError.notFound('Review not found');
}
