import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import type { CreateZoneBody, ListZonesQuery, UpdateZoneBody } from './zones.schema';

export const publicZoneSelect = {
  id: true,
  code: true,
  nameEn: true,
  nameAr: true,
  dialCode: true,
  currencyCode: true,
  currencyEn: true,
  currencyAr: true,
  isActive: true,
} satisfies Prisma.ZoneSelect;

export async function list(query: ListZonesQuery) {
  const where: Prisma.ZoneWhereInput = {
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.search && {
      OR: [
        { nameEn: { contains: query.search, mode: 'insensitive' as const } },
        { nameAr: { contains: query.search } },
        { code: { equals: query.search.toUpperCase() } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.zone.findMany({
      where,
      select: publicZoneSelect,
      orderBy: { nameEn: 'asc' },
      ...toSkipTake(query),
    }),
    prisma.zone.count({ where }),
  ]);
  return paginated(items, total, query);
}

export async function getById(id: string) {
  const zone = await prisma.zone.findUnique({ where: { id }, select: publicZoneSelect });
  if (!zone) throw ApiError.notFound('Zone not found');
  return zone;
}

async function assertCodeFree(code: string, exceptId?: string) {
  const taken = await prisma.zone.findUnique({ where: { code }, select: { id: true } });
  if (taken && taken.id !== exceptId) throw ApiError.conflict(`A zone with code ${code} already exists`);
}

export async function create(data: CreateZoneBody) {
  await assertCodeFree(data.code);
  return prisma.zone.create({ data, select: publicZoneSelect });
}

export async function update(id: string, data: UpdateZoneBody) {
  const current = await prisma.zone.findUnique({ where: { id }, select: { dialCode: true } });
  if (!current) throw ApiError.notFound('Zone not found');
  if (data.code) await assertCodeFree(data.code, id);

  // Customers' phones are stored with the dial code, so changing it would leave them invalid
  if (data.dialCode && data.dialCode !== current.dialCode) {
    const withPhones = await prisma.user.count({ where: { zoneId: id, phone: { not: null } } });
    if (withPhones > 0) {
      throw ApiError.badRequest("The dial code can't change while customers in this zone have phone numbers");
    }
  }

  return prisma.zone.update({ where: { id }, data, select: publicZoneSelect });
}

export async function remove(id: string) {
  const zone = await prisma.zone.findUnique({
    where: { id },
    select: { _count: { select: { users: true } } },
  });
  if (!zone) throw ApiError.notFound('Zone not found');
  if (zone._count.users > 0) {
    throw ApiError.conflict('This zone has customers. Deactivate it instead, or move its customers first');
  }
  await prisma.zone.delete({ where: { id } });
}
