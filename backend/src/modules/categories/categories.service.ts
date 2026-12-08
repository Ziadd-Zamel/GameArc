import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { removeUpload, uploadUrl } from '../uploads/uploads.service';
import type {
  CreateCategoryBody,
  ListCategoriesQuery,
  SortCategoriesBody,
  UpdateCategoryBody,
} from './categories.schema';

const listSelect = {
  id: true,
  nameEn: true,
  nameAr: true,
  slug: true,
  imagePath: true,
  isActive: true,
  showOnHome: true,
  sortOrder: true,
} satisfies Prisma.CategorySelect;

const detailSelect = {
  ...listSelect,
  descriptionEn: true,
  descriptionAr: true,
  metaTitleEn: true,
  metaTitleAr: true,
  metaDescriptionEn: true,
  metaDescriptionAr: true,
  imageAltEn: true,
  imageAltAr: true,
  oldSlugs: { select: { slug: true }, orderBy: { createdAt: 'desc' } },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CategorySelect;

type ListRow = Prisma.CategoryGetPayload<{ select: typeof listSelect }>;
type DetailRow = Prisma.CategoryGetPayload<{ select: typeof detailSelect }>;

function toListItem({ imagePath, ...row }: ListRow) {
  return { ...row, imageUrl: uploadUrl(imagePath) };
}

function toDetail({ oldSlugs, ...row }: DetailRow) {
  return { ...row, imageUrl: uploadUrl(row.imagePath), oldSlugs: oldSlugs.map((s) => s.slug) };
}

export async function list(query: ListCategoriesQuery) {
  const where: Prisma.CategoryWhereInput = {
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.search && {
      OR: [
        { nameEn: { contains: query.search, mode: 'insensitive' as const } },
        { nameAr: { contains: query.search } },
        { slug: { contains: query.search.toLowerCase() } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.category.findMany({
      where,
      select: listSelect,
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
      ...toSkipTake(query),
    }),
    prisma.category.count({ where }),
  ]);
  return paginated(items.map(toListItem), total, query);
}

export async function getById(id: string) {
  const category = await prisma.category.findUnique({ where: { id }, select: detailSelect });
  if (!category) throw ApiError.notFound('Category not found');
  return toDetail(category);
}

/** A slug can't be another category's, nor an old slug that still redirects to another category */
async function assertSlugFree(slug: string, exceptId?: string) {
  const [taken, redirect] = await Promise.all([
    prisma.category.findUnique({ where: { slug }, select: { id: true } }),
    prisma.categorySlugRedirect.findUnique({ where: { slug }, select: { categoryId: true } }),
  ]);
  if ((taken && taken.id !== exceptId) || (redirect && redirect.categoryId !== exceptId)) {
    throw ApiError.conflict(`The link "${slug}" is already used by another category`);
  }
}

export async function create(data: CreateCategoryBody) {
  await assertSlugFree(data.slug);
  // New categories go to the end of the list
  const last = await prisma.category.aggregate({ _max: { sortOrder: true } });
  const category = await prisma.category.create({
    data: { ...data, sortOrder: (last._max.sortOrder ?? 0) + 1 },
    select: detailSelect,
  });
  return toDetail(category);
}

export async function update(id: string, data: UpdateCategoryBody) {
  const current = await prisma.category.findUnique({
    where: { id },
    select: { slug: true, imagePath: true },
  });
  if (!current) throw ApiError.notFound('Category not found');

  const slugChanged = data.slug !== undefined && data.slug !== current.slug;
  if (slugChanged) await assertSlugFree(data.slug!, id);

  const category = await prisma.$transaction(async (tx) => {
    if (slugChanged) {
      // The old link keeps working: the store redirects it to the new one
      await tx.categorySlugRedirect.deleteMany({ where: { slug: data.slug! } });
      await tx.categorySlugRedirect.create({ data: { slug: current.slug, categoryId: id } });
    }
    return tx.category.update({ where: { id }, data, select: detailSelect });
  });

  // A replaced picture is no longer used
  if (data.imagePath !== undefined && data.imagePath !== current.imagePath) {
    await removeUpload(current.imagePath, 'categories');
  }
  return toDetail(category);
}

export async function sort({ items }: SortCategoriesBody) {
  await prisma.$transaction(
    items.map(({ id, sortOrder }) => prisma.category.updateMany({ where: { id }, data: { sortOrder } })),
  );
}

export async function remove(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { imagePath: true, _count: { select: { products: true } } },
  });
  if (!category) throw ApiError.notFound('Category not found');
  // Products need their category: move or delete them first
  if (category._count.products > 0) {
    throw ApiError.conflict('This category still has products. Move them to another category first.');
  }
  await prisma.category.delete({ where: { id } });
  await removeUpload(category.imagePath, 'categories');
}
