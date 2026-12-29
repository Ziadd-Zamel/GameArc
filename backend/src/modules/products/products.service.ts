import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { paginated, toSkipTake } from '../../utils/pagination';
import { removeUpload, uploadUrl } from '../uploads/uploads.service';
import { healthOf, removePackageImages, removeRegionAndGroupImages } from './packages.service';
import type { CreateProductBody, ListProductsQuery, UpdateProductBody } from './products.schema';

const listSelect = {
  id: true,
  kind: true,
  nameEn: true,
  nameAr: true,
  slug: true,
  steamAppId: true,
  imagePath: true,
  isActive: true,
  sortOrder: true,
  category: { select: { id: true, nameEn: true, nameAr: true } },
  createdAt: true,
} satisfies Prisma.ProductSelect;

const detailSelect = {
  ...listSelect,
  categoryId: true,
  descriptionEn: true,
  descriptionAr: true,
  contentEn: true,
  contentAr: true,
  bannerPath: true,
  cardImagePath: true,
  screenshotPaths: true,
  gameInfo: true,
  metaTitleEn: true,
  metaTitleAr: true,
  metaDescriptionEn: true,
  metaDescriptionAr: true,
  imageAltEn: true,
  imageAltAr: true,
  regionNoteEn: true,
  regionNoteAr: true,
  noteEn: true,
  noteAr: true,
  noteEndsAt: true,
  termsEn: true,
  termsAr: true,
  tags: { select: { labelEn: true, labelAr: true }, orderBy: { sortOrder: 'asc' } },
  faqs: {
    select: { questionEn: true, questionAr: true, answerEn: true, answerAr: true },
    orderBy: { sortOrder: 'asc' },
  },
  steps: { select: { textEn: true, textAr: true }, orderBy: { sortOrder: 'asc' } },
  checkoutFields: {
    select: { kind: true, labelEn: true, labelAr: true, placeholder: true, required: true },
    orderBy: { sortOrder: 'asc' },
  },
  oldSlugs: { select: { slug: true }, orderBy: { createdAt: 'desc' } },
  updatedAt: true,
} satisfies Prisma.ProductSelect;

type ListRow = Prisma.ProductGetPayload<{ select: typeof listSelect }>;
type DetailRow = Prisma.ProductGetPayload<{ select: typeof detailSelect }>;

/** The pictures a product can have; only the first is required */
const IMAGE_FIELDS = ['imagePath', 'bannerPath', 'cardImagePath'] as const;

type Lists = Pick<CreateProductBody, 'tags' | 'faqs' | 'steps' | 'checkoutFields'>;

/** The lists as rows, numbered in the order they were sent */
function listRows({ tags, faqs, steps, checkoutFields }: Partial<Lists>) {
  const numbered = <T extends object>(items: T[] | undefined) =>
    items?.map((item, sortOrder) => ({ ...item, sortOrder }));
  return {
    tags: numbered(tags),
    faqs: numbered(faqs),
    steps: numbered(steps),
    checkoutFields: numbered(checkoutFields),
  };
}

/** What the linked provider packages ask the customer for, so the dashboard can warn when checkout misses it */
async function offerNeeds(productId: string) {
  const topups = await prisma.topup.findMany({
    where: { packageOffers: { some: { package: { productRegion: { productId } } } } },
    select: { needsPlayerId: true, needsServerId: true },
  });
  return {
    playerId: topups.some((t) => t.needsPlayerId === true),
    serverId: topups.some((t) => t.needsServerId === true),
  };
}

function toListItem({ imagePath, ...row }: ListRow) {
  return { ...row, imageUrl: uploadUrl(imagePath) };
}

async function toDetail({ oldSlugs, screenshotPaths, ...row }: DetailRow) {
  return {
    ...row,
    imageUrl: uploadUrl(row.imagePath),
    bannerUrl: uploadUrl(row.bannerPath),
    cardImageUrl: uploadUrl(row.cardImagePath),
    screenshots: screenshotPaths.map((path) => ({ path, url: uploadUrl(path)! })),
    oldSlugs: oldSlugs.map((s) => s.slug),
    offerNeeds: await offerNeeds(row.id),
  };
}

export async function list(query: ListProductsQuery) {
  const where: Prisma.ProductWhereInput = {
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.withoutSteam && { kind: { not: 'STEAM_GAME' as const } }),
    ...(query.kind && { kind: query.kind }),
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.search && {
      OR: [
        { nameEn: { contains: query.search, mode: 'insensitive' as const } },
        { nameAr: { contains: query.search } },
        { slug: { contains: query.search.toLowerCase() } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      select: listSelect,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      ...toSkipTake(query),
    }),
    prisma.product.count({ where }),
  ]);
  // Whether each product's packages can be sold, and at a profit
  const health = await healthOf(items.map((i) => i.id));
  return paginated(
    items.map((item) => ({ ...toListItem(item), health: health.get(item.id)! })),
    total,
    query,
  );
}

export async function getById(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, select: detailSelect });
  if (!product) throw ApiError.notFound('Product not found');
  return toDetail(product);
}

/** A slug can't be another product's, nor an old slug that still redirects to another product */
export async function assertSlugFree(slug: string, exceptId?: string) {
  const [taken, redirect] = await Promise.all([
    prisma.product.findUnique({ where: { slug }, select: { id: true } }),
    prisma.productSlugRedirect.findUnique({ where: { slug }, select: { productId: true } }),
  ]);
  if ((taken && taken.id !== exceptId) || (redirect && redirect.productId !== exceptId)) {
    throw ApiError.conflict(`The link "${slug}" is already used by another product`);
  }
}

async function assertCategory(categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) throw ApiError.badRequest('The chosen category no longer exists');
}

export async function create(data: CreateProductBody) {
  await Promise.all([assertSlugFree(data.slug), assertCategory(data.categoryId)]);
  // New products go to the end of the list
  const last = await prisma.product.aggregate({ _max: { sortOrder: true } });
  const { tags, faqs, steps, checkoutFields, ...fields } = data;
  const rows = listRows({ tags, faqs, steps, checkoutFields });
  const product = await prisma.product.create({
    data: {
      ...fields,
      sortOrder: (last._max.sortOrder ?? 0) + 1,
      tags: { create: rows.tags },
      faqs: { create: rows.faqs },
      steps: { create: rows.steps },
      checkoutFields: { create: rows.checkoutFields },
    },
    select: detailSelect,
  });
  return toDetail(product);
}

export async function update(id: string, data: UpdateProductBody) {
  const current = await prisma.product.findUnique({
    where: { id },
    select: { slug: true, imagePath: true, bannerPath: true, cardImagePath: true, screenshotPaths: true },
  });
  if (!current) throw ApiError.notFound('Product not found');

  const slugChanged = data.slug !== undefined && data.slug !== current.slug;
  await Promise.all([
    slugChanged ? assertSlugFree(data.slug!, id) : null,
    data.categoryId ? assertCategory(data.categoryId) : null,
  ]);

  const { tags, faqs, steps, checkoutFields, ...fields } = data;
  const rows = listRows({ tags, faqs, steps, checkoutFields });
  // A list that is sent replaces the saved one; a list left out stays as it is
  const replace = <T>(items: T[] | undefined) => items && { deleteMany: {}, create: items };

  const product = await prisma.$transaction(async (tx) => {
    if (slugChanged) {
      // The old link keeps working: the store redirects it to the new one
      await tx.productSlugRedirect.deleteMany({ where: { slug: data.slug! } });
      await tx.productSlugRedirect.create({ data: { slug: current.slug, productId: id } });
    }
    return tx.product.update({
      where: { id },
      data: {
        ...fields,
        tags: replace(rows.tags),
        faqs: replace(rows.faqs),
        steps: replace(rows.steps),
        checkoutFields: replace(rows.checkoutFields),
      },
      select: detailSelect,
    });
  });

  // Replaced or removed pictures are no longer used
  for (const field of IMAGE_FIELDS) {
    if (data[field] !== undefined && data[field] !== current[field])
      await removeUpload(current[field], 'products');
  }
  if (data.screenshotPaths) {
    const kept = new Set(data.screenshotPaths);
    for (const path of current.screenshotPaths) if (!kept.has(path)) await removeUpload(path, 'products');
  }
  return toDetail(product);
}

export async function remove(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { imagePath: true, bannerPath: true, cardImagePath: true, screenshotPaths: true },
  });
  if (!product) throw ApiError.notFound('Product not found');
  await removePackageImages({ productRegion: { productId: id } });
  await removeRegionAndGroupImages(id);
  await prisma.product.delete({ where: { id } });
  for (const field of IMAGE_FIELDS) await removeUpload(product[field], 'products');
  for (const path of product.screenshotPaths) await removeUpload(path, 'products');
}
