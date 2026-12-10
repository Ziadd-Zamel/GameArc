import type { Avatar, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { removeUpload, uploadUrl } from '../uploads/uploads.service';
import type { CreateAvatarBody, ListAvatarsQuery, UpdateAvatarBody } from './avatars.schema';

/** The pictures customers can pick for their account, managed from the dashboard */

export function view(a: Avatar & { _count?: { users: number } }) {
  const { _count, ...rest } = a;
  return { ...rest, imageUrl: uploadUrl(a.imagePath)!, ...(_count && { userCount: _count.users }) };
}

const order = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

export async function list(query: ListAvatarsQuery) {
  const where: Prisma.AvatarWhereInput = query.isActive === undefined ? {} : { isActive: query.isActive };
  const [rows, total] = await prisma.$transaction([
    prisma.avatar.findMany({
      where,
      orderBy: order,
      ...toSkipTake(query),
      include: { _count: { select: { users: true } } },
    }),
    prisma.avatar.count({ where }),
  ]);
  return paginated(rows.map(view), total, query);
}

/** What customers can pick from: the avatars that are on, in order */
export async function listActive() {
  const rows = await prisma.avatar.findMany({
    where: { isActive: true },
    orderBy: order,
    select: { id: true, imagePath: true },
  });
  return rows.map((a) => ({ id: a.id, imageUrl: uploadUrl(a.imagePath)! }));
}

async function avatarOrThrow(id: string) {
  const avatar = await prisma.avatar.findUnique({ where: { id } });
  if (!avatar) throw ApiError.notFound('Avatar not found');
  return avatar;
}

export async function create(data: CreateAvatarBody) {
  const last = await prisma.avatar.aggregate({ _max: { sortOrder: true } });
  return view(await prisma.avatar.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } }));
}

export async function update(id: string, data: UpdateAvatarBody) {
  const current = await avatarOrThrow(id);
  const avatar = await prisma.avatar.update({ where: { id }, data });
  // A replaced picture is not used anywhere else
  if (data.imagePath !== undefined && data.imagePath !== current.imagePath) {
    await removeUpload(current.imagePath, 'avatars');
  }
  return view(avatar);
}

/** Customers who picked it go back to no avatar */
export async function remove(id: string) {
  const avatar = await avatarOrThrow(id);
  await prisma.avatar.delete({ where: { id } });
  await removeUpload(avatar.imagePath, 'avatars');
}

export async function sort(ids: string[]) {
  await prisma.$transaction(
    ids.map((id, i) => prisma.avatar.updateMany({ where: { id }, data: { sortOrder: i } })),
  );
}

/** A customer may pick only an avatar that is on */
export async function assertPickable(id: string) {
  const avatar = await prisma.avatar.findFirst({ where: { id, isActive: true }, select: { id: true } });
  if (!avatar) throw ApiError.badRequest('This avatar is not available');
}
