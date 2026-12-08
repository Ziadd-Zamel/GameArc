import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import type { CreateRegionBody, ListRegionsQuery, UpdateRegionBody } from './regions.schema';

export const publicRegionSelect = {
  id: true,
  code: true,
  nameEn: true,
  nameAr: true,
  isActive: true,
} satisfies Prisma.RegionSelect;

export async function list(query: ListRegionsQuery) {
  const where: Prisma.RegionWhereInput = {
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
    prisma.region.findMany({
      where,
      select: publicRegionSelect,
      orderBy: { nameEn: 'asc' },
      ...toSkipTake(query),
    }),
    prisma.region.count({ where }),
  ]);
  return paginated(items, total, query);
}

export async function getById(id: string) {
  const region = await prisma.region.findUnique({ where: { id }, select: publicRegionSelect });
  if (!region) throw ApiError.notFound('Region not found');
  return region;
}

async function assertCodeFree(code: string, exceptId?: string) {
  const taken = await prisma.region.findUnique({ where: { code }, select: { id: true } });
  if (taken && taken.id !== exceptId) throw ApiError.conflict(`A region with code ${code} already exists`);
}

export async function create(data: CreateRegionBody) {
  await assertCodeFree(data.code);
  return prisma.region.create({ data, select: publicRegionSelect });
}

export async function update(id: string, data: UpdateRegionBody) {
  await getById(id);
  if (data.code) await assertCodeFree(data.code, id);
  return prisma.region.update({ where: { id }, data, select: publicRegionSelect });
}

// Products will pick their regions from this list: once they do, a region in use can only be deactivated
export async function remove(id: string) {
  await getById(id);
  const used = await prisma.productRegion.count({ where: { regionId: id } });
  if (used > 0) {
    throw ApiError.conflict(
      'Products use this region. Turn it off instead, or remove it from those products first',
    );
  }
  await prisma.region.delete({ where: { id } });
}
