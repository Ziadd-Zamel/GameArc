import { assertPickable } from '../avatars/avatars.service';
import { uploadUrl } from '../uploads/uploads.service';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { hashPassword, verifyPassword } from '../../lib/password';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { publicZoneSelect } from '../zones/zones.service';
import { revokeAllSessionsOps } from '../auth/sessions.service';
import { voidAllEmailCodesOp } from '../auth/email-codes.service';
import type { CreateUserBody, ListUsersQuery, UpdateMeBody, UpdateUserBody } from './users.schema';

/** The only user fields that may leave the API. Never select `password` for a response. */
export const publicUserSelect = {
  id: true,
  email: true,
  phone: true,
  name: true,
  role: true,
  isPhoneVerified: true,
  isActive: true,
  /** null until the email's owner proved it */
  emailVerifiedAt: true,
  avatarId: true,
  zone: { select: publicZoneSelect },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

/** A customer's phone must belong to their zone's country (e.g. +20 for Egypt). */
export async function assertPhoneInZone(phone: string | null | undefined, zoneId: string | null | undefined) {
  if (!zoneId) return;
  const zone = await prisma.zone.findUnique({ where: { id: zoneId }, select: { dialCode: true } });
  if (!zone) throw ApiError.badRequest('Zone not found');
  if (phone && !phone.startsWith(zone.dialCode)) {
    throw ApiError.badRequest(`Phone must start with ${zone.dialCode}`);
  }
}

/**
 * Checks a phone/zone change against the stored values and resets phone verification
 * when the number changes, so a new number can't inherit the old number's verified status.
 */
async function preparePhoneChange(id: string, data: { phone?: string | null; zoneId?: string | null }) {
  if (data.phone === undefined && data.zoneId === undefined) return {};

  const current = await prisma.user.findUnique({ where: { id }, select: { phone: true, zoneId: true } });
  if (!current) throw ApiError.notFound('User not found');

  const phone = data.phone === undefined ? current.phone : data.phone;
  await assertPhoneInZone(phone, data.zoneId === undefined ? current.zoneId : data.zoneId);
  return phone === current.phone ? {} : { isPhoneVerified: false };
}

export async function getById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

export async function list(query: ListUsersQuery) {
  const where: Prisma.UserWhereInput = {
    ...(query.role && { role: query.role }),
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.zoneId && { zoneId: query.zoneId }),
    ...(query.search && {
      OR: [
        { email: { contains: query.search, mode: 'insensitive' as const } },
        { name: { contains: query.search, mode: 'insensitive' as const } },
        { phone: { contains: query.search } },
      ],
    }),
  };

  // One round trip for the page and the total
  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: publicUserSelect,
      orderBy: { createdAt: 'desc' },
      ...toSkipTake(query),
    }),
    prisma.user.count({ where }),
  ]);
  return paginated(items, total, query);
}

export async function create(data: CreateUserBody) {
  await assertPhoneInZone(data.phone, data.zoneId);
  return prisma.user.create({
    data: { ...data, password: await hashPassword(data.password) },
    select: publicUserSelect,
  });
}

export async function update(id: string, data: UpdateUserBody, actorId: string) {
  // Stops an admin from locking themselves out of the dashboard
  if (id === actorId && (data.role !== undefined || data.isActive === false)) {
    throw ApiError.badRequest('You cannot change your own role or block yourself');
  }

  const phoneChange = await preparePhoneChange(id, data);
  const current = await prisma.user.findUnique({ where: { id }, select: { email: true, role: true } });
  if (!current) throw ApiError.notFound('User not found');
  // A new address is not proven: its verification and any code sent to the old one no longer count
  const emailChange =
    data.email !== undefined && data.email !== current.email ? { emailVerifiedAt: null } : {};
  const updateUser = prisma.user.update({
    where: { id },
    data: { ...data, ...phoneChange, ...emailChange },
    select: publicUserSelect,
  });
  const roleChange = data.role !== undefined && data.role !== current.role;
  const ops = [
    updateUser,
    ...(emailChange.emailVerifiedAt === null
      ? [
          prisma.emailChallenge.deleteMany({ where: { userId: id } }),
          // A reset link waiting in the old inbox would hand over the account and mark the new address proven
          prisma.token.deleteMany({ where: { userId: id, usedAt: null } }),
        ]
      : []),
  ] as const;
  if (data.isActive !== false && !roleChange) return (await prisma.$transaction([...ops]))[0];

  // Blocking or a role change ends every session in the same transaction: the very next request with any of
  // the account's access tokens is refused (middlewares/auth checks the session), and no refresh token works.
  // Unblocking later does not reopen them: the user signs in again.
  const [user] = await prisma.$transaction([...ops, ...revokeAllSessionsOps(id)]);
  return user;
}

export async function remove(id: string, actorId: string) {
  if (id === actorId) throw ApiError.badRequest('You cannot delete your own account here');
  // Orders are money records the law asks us to keep: a customer who ordered is blocked, not deleted
  const orders = await prisma.order.count({ where: { userId: id } });
  if (orders > 0)
    throw ApiError.conflict("This customer has orders and can't be deleted. Block the account instead");
  await prisma.user.delete({ where: { id } });
}

/** The signed-in customer, with the picture of the avatar they picked */
const meSelect = { ...publicUserSelect, avatar: { select: { imagePath: true } } } satisfies Prisma.UserSelect;
type MeRow = Prisma.UserGetPayload<{ select: typeof meSelect }>;
const toMe = ({ avatar, ...user }: MeRow) => ({
  ...user,
  avatarUrl: avatar ? uploadUrl(avatar.imagePath) : null,
});

export async function getMe(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: meSelect });
  if (!user) throw ApiError.notFound('User not found');
  return toMe(user);
}

export async function updateMe(id: string, data: UpdateMeBody) {
  if (data.avatarId) await assertPickable(data.avatarId);
  const phoneChange = await preparePhoneChange(id, data);
  return toMe(
    await prisma.user.update({ where: { id }, data: { ...data, ...phoneChange }, select: meSelect }),
  );
}

export async function changePassword(id: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { password: true } });
  if (!user || !(await verifyPassword(currentPassword, user.password))) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  // Change the password and end every session (access tokens included) in one transaction. Unused reset links and
  // recovery codes stop working too: one sent before the change must not undo it
  await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { password: await hashPassword(newPassword) } }),
    ...revokeAllSessionsOps(id),
    prisma.token.deleteMany({ where: { userId: id, usedAt: null } }),
    voidAllEmailCodesOp(id),
  ]);
}

/** What a customer bought: orders by status, money spent and refunded (per currency), first and last order */
export async function summary(id: string) {
  const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw ApiError.notFound('User not found');

  const real = { userId: id, isTest: false };
  const [byStatus, spent, refunded, first, last, tests] = await Promise.all([
    prisma.order.groupBy({ by: ['status'], where: real, _count: { _all: true } }),
    // Money kept: paid orders, delivered or on their way
    prisma.order.groupBy({
      by: ['currency'],
      where: { ...real, status: { in: ['PAID', 'PROCESSING', 'COMPLETED'] } },
      _sum: { totalPrice: true },
      _count: { _all: true },
    }),
    prisma.order.groupBy({
      by: ['currency'],
      where: { ...real, status: 'REFUNDED' },
      _sum: { totalPrice: true },
    }),
    prisma.order.findFirst({ where: real, orderBy: { createdAt: 'asc' }, select: { createdAt: true } }),
    prisma.order.findFirst({ where: real, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
    prisma.order.count({ where: { userId: id, isTest: true } }),
  ]);

  const statuses = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));
  return {
    orders: byStatus.reduce((a, s) => a + s._count._all, 0),
    statuses,
    testOrders: tests,
    spent: spent
      .map((s) => ({ currency: s.currency, amount: Number(s._sum.totalPrice ?? 0), orders: s._count._all }))
      .sort((a, b) => b.amount - a.amount),
    refunded: refunded.map((s) => ({ currency: s.currency, amount: Number(s._sum.totalPrice ?? 0) })),
    firstOrderAt: first?.createdAt ?? null,
    lastOrderAt: last?.createdAt ?? null,
  };
}
