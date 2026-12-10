import { z } from 'zod';

/** The store's text pages, by the name used in URLs */
export const PAGE_KEYS = ['about', 'terms', 'privacy', 'refund', 'delivery', 'contact'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export const pageKeyParams = z.object({ key: z.enum(PAGE_KEYS) });

/** Empty text clears the field */
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullable();

/** Saves a page: HTML from the editor (cleaned to safe tags before saving) and its search-engine title and description */
export const savePageBody = z
  .object({
    contentEn: text(100_000),
    contentAr: text(100_000),
    metaTitleEn: text(255),
    metaTitleAr: text(255),
    metaDescriptionEn: text(500),
    metaDescriptionAr: text(500),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export type SavePageBody = z.infer<typeof savePageBody>;
