import type { HomeSectionKey } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { getSettings, update as updateSettings } from '../settings/settings.service';
import { uploadUrl } from '../uploads/uploads.service';
import {
  type CreateFaqBody,
  type HomeSeoBody,
  type SaveSectionBody,
  SECTION_KEYS,
  SECTION_LIMITS,
  type SectionKey,
  type UpdateFaqBody,
} from './home-page.schema';

/**
 * The store home page, top to bottom: the banner slides (home-slides), the picked categories, top-ups, popular
 * products and gift cards, then the FAQs. Plus the page's search-engine title and description.
 */

const toEnum = (key: SectionKey) => key.toUpperCase().replace('-', '_') as HomeSectionKey;
/** What each product section may hold: top-ups only, gift cards only, or both */
const SECTION_KIND = { topups: 'TOPUP', 'gift-cards': 'GIFT_CARD', popular: null } as const;

const pickSelect = { id: true, nameEn: true, nameAr: true, isActive: true, imagePath: true } as const;

// ── Dashboard ───────────────────────────────────────────────────────────

const faqOrder = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

type HomeSeo = Pick<
  Awaited<ReturnType<typeof getSettings>>,
  'homeMetaTitleEn' | 'homeMetaTitleAr' | 'homeMetaDescriptionEn' | 'homeMetaDescriptionAr'
>;

function seoOf(s: HomeSeo): HomeSeo {
  return {
    homeMetaTitleEn: s.homeMetaTitleEn,
    homeMetaTitleAr: s.homeMetaTitleAr,
    homeMetaDescriptionEn: s.homeMetaDescriptionEn,
    homeMetaDescriptionAr: s.homeMetaDescriptionAr,
  };
}

/** Everything the home page manager shows: each section with its picks in order, the FAQs and the SEO texts */
export async function get() {
  const [rows, faqs, settings] = await Promise.all([
    prisma.homeSection.findMany({
      select: {
        key: true,
        isActive: true,
        items: {
          orderBy: { sortOrder: 'asc' },
          select: {
            category: { select: pickSelect },
            product: { select: { ...pickSelect, kind: true, cardImagePath: true } },
          },
        },
      },
    }),
    prisma.homeFaq.findMany({ orderBy: faqOrder }),
    getSettings(),
  ]);
  const sections = SECTION_KEYS.map((key) => {
    const row = rows.find((r) => r.key === toEnum(key));
    return {
      key,
      limit: SECTION_LIMITS[key],
      isActive: row?.isActive ?? true,
      items: (row?.items ?? []).map(({ category, product }) => {
        const p = category ?? product!;
        return {
          id: p.id,
          nameEn: p.nameEn,
          nameAr: p.nameAr,
          isActive: p.isActive,
          kind: product?.kind ?? null,
          imageUrl: uploadUrl(product ? (product.cardImagePath ?? product.imagePath) : p.imagePath),
        };
      }),
    };
  });
  return { sections, faqs, seo: seoOf(settings) };
}

/** Replaces a section's picks (in the order given) and turns it on or off */
export async function saveSection(key: SectionKey, { isActive, ids }: SaveSectionBody) {
  const limit = SECTION_LIMITS[key];
  if (ids.length > limit) throw ApiError.badRequest(`This section holds at most ${limit}`);
  if (new Set(ids).size !== ids.length) throw ApiError.badRequest('Each item can be picked once');

  if (key === 'categories') {
    const found = await prisma.category.count({ where: { id: { in: ids } } });
    if (found !== ids.length) throw ApiError.badRequest('A picked category no longer exists');
  } else {
    const kind = SECTION_KIND[key];
    const found = await prisma.product.findMany({ where: { id: { in: ids } }, select: { kind: true } });
    if (found.length !== ids.length) throw ApiError.badRequest('A picked product no longer exists');
    if (kind && found.some((p) => p.kind !== kind)) {
      throw ApiError.badRequest(
        kind === 'TOPUP' ? 'Pick top-up products only' : 'Pick gift card products only',
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    const section = await tx.homeSection.upsert({
      where: { key: toEnum(key) },
      create: { key: toEnum(key), isActive },
      update: { isActive },
      select: { id: true },
    });
    await tx.homeSectionItem.deleteMany({ where: { sectionId: section.id } });
    await tx.homeSectionItem.createMany({
      data: ids.map((id, sortOrder) => ({
        sectionId: section.id,
        sortOrder,
        ...(key === 'categories' ? { categoryId: id } : { productId: id }),
      })),
    });
  });
  return (await get()).sections.find((s) => s.key === key)!;
}

export async function saveSeo(body: HomeSeoBody) {
  return seoOf(await updateSettings(body));
}

async function faqOrThrow(id: string) {
  const faq = await prisma.homeFaq.findUnique({ where: { id } });
  if (!faq) throw ApiError.notFound('Question not found');
  return faq;
}

export async function createFaq(data: CreateFaqBody) {
  const last = await prisma.homeFaq.aggregate({ _max: { sortOrder: true } });
  return prisma.homeFaq.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
}

export async function updateFaq(id: string, data: UpdateFaqBody) {
  await faqOrThrow(id);
  return prisma.homeFaq.update({ where: { id }, data });
}

export async function removeFaq(id: string) {
  await faqOrThrow(id);
  await prisma.homeFaq.delete({ where: { id } });
}

export async function sortFaqs(ids: string[]) {
  await prisma.$transaction(
    ids.map((id, i) => prisma.homeFaq.updateMany({ where: { id }, data: { sortOrder: i } })),
  );
  return prisma.homeFaq.findMany({ orderBy: faqOrder });
}

// ── Store ───────────────────────────────────────────────────────────────

/** The sections that are on, with their picked ids in order (the store builds the cards) */
export async function publishedPicks() {
  const rows = await prisma.homeSection.findMany({
    where: { isActive: true },
    select: {
      key: true,
      items: { orderBy: { sortOrder: 'asc' }, select: { categoryId: true, productId: true } },
    },
  });
  const ids = (key: SectionKey) =>
    (rows.find((r) => r.key === toEnum(key))?.items ?? []).map((i) => (i.categoryId ?? i.productId)!);
  return {
    categories: ids('categories'),
    topups: ids('topups'),
    popular: ids('popular'),
    giftCards: ids('gift-cards'),
  };
}

export function activeFaqs() {
  return prisma.homeFaq.findMany({
    where: { isActive: true },
    orderBy: faqOrder,
    select: { id: true, questionEn: true, questionAr: true, answerEn: true, answerAr: true },
  });
}
