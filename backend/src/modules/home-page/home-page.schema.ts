import { z } from 'zod';

/** The hand-picked home sections, by the name used in URLs, and how many each may hold (5 to a row on the store) */
export const SECTION_LIMITS = { categories: 10, topups: 10, popular: 5, 'gift-cards': 10 } as const;
export type SectionKey = keyof typeof SECTION_LIMITS;
export const SECTION_KEYS = Object.keys(SECTION_LIMITS) as [SectionKey, ...SectionKey[]];

export const sectionParams = z.object({ key: z.enum(SECTION_KEYS) });

/** A section's picks in order (category ids for categories, product ids for the others), and whether it shows */
export const saveSectionBody = z
  .object({
    isActive: z.boolean(),
    ids: z.array(z.string().uuid()).max(10),
  })
  .strict();

const text = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().trim().max(max).nullable(),
  );

/** The home page's search-engine title and description. Empty clears a field */
export const homeSeoBody = z
  .object({
    homeMetaTitleEn: text(255),
    homeMetaTitleAr: text(255),
    homeMetaDescriptionEn: text(500),
    homeMetaDescriptionAr: text(500),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

const faqFields = {
  questionEn: z.string().trim().min(1).max(300),
  questionAr: z.string().trim().min(1).max(300),
  answerEn: z.string().trim().min(1).max(2000),
  answerAr: z.string().trim().min(1).max(2000),
  isActive: z.boolean(),
};

export const createFaqBody = z.object({ ...faqFields, isActive: faqFields.isActive.default(true) }).strict();
export const updateFaqBody = z
  .object(faqFields)
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');
export const sortFaqsBody = z.object({ ids: z.array(z.string().uuid()).min(1).max(100) }).strict();

export type SaveSectionBody = z.infer<typeof saveSectionBody>;
export type HomeSeoBody = z.infer<typeof homeSeoBody>;
export type CreateFaqBody = z.infer<typeof createFaqBody>;
export type UpdateFaqBody = z.infer<typeof updateFaqBody>;
