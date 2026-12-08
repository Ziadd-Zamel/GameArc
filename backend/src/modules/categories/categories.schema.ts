import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';
import { isUploadPath } from '../uploads/uploads.service';

/** /categories/{slug}: lower-case latin letters and digits, single dashes between words */
export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lower-case letters, digits and single dashes, e.g. pubg-mobile');

/** Only images uploaded to /uploads/categories may be used, never an outside URL */
const imagePathField = z.string().refine((v) => isUploadPath(v, 'categories'), 'Upload the image first');

/** Optional SEO text: empty means "use the name / description" and is stored as null */
const seoText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => v || null);

const categoryFields = z.object({
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  descriptionEn: z.string().trim().min(1).max(5000),
  descriptionAr: z.string().trim().min(1).max(5000),
  slug: slugField,
  /** The category's picture, required */
  imagePath: imagePathField,
  isActive: z.boolean(),
  showOnHome: z.boolean(),
  metaTitleEn: seoText(255),
  metaTitleAr: seoText(255),
  metaDescriptionEn: seoText(500),
  metaDescriptionAr: seoText(500),
  imageAltEn: seoText(255),
  imageAltAr: seoText(255),
});

export const createCategoryBody = categoryFields
  .extend({
    isActive: z.boolean().default(true),
    showOnHome: z.boolean().default(false),
    metaTitleEn: seoText(255).default(null),
    metaTitleAr: seoText(255).default(null),
    metaDescriptionEn: seoText(500).default(null),
    metaDescriptionAr: seoText(500).default(null),
    imageAltEn: seoText(255).default(null),
    imageAltAr: seoText(255).default(null),
  })
  .strict();

export const updateCategoryBody = categoryFields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listCategoriesQuery = paginationQuery.extend({
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: searchField.optional(),
});

/** The new order of the categories shown on one page (drag and drop) */
export const sortCategoriesBody = z
  .object({
    items: z
      .array(z.object({ id: z.string().uuid(), sortOrder: z.number().int().min(0).max(1_000_000) }))
      .min(1)
      .max(500),
  })
  .strict();

export type CreateCategoryBody = z.infer<typeof createCategoryBody>;
export type UpdateCategoryBody = z.infer<typeof updateCategoryBody>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuery>;
export type SortCategoriesBody = z.infer<typeof sortCategoriesBody>;
