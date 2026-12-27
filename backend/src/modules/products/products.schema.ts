import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';
import { slugField } from '../categories/categories.schema';
import { isUploadPath } from '../uploads/uploads.service';

/** Only images uploaded to /uploads/products may be used, never an outside URL */
export const imagePathField = z.string().refine((v) => isUploadPath(v, 'products'), 'Upload the image first');

/** Optional text: empty is stored as null (SEO: "use the name / description") */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((v) => v || null);

export const productKind = z.enum(['TOPUP', 'GIFT_CARD', 'STEAM_GAME']);

export const checkoutFieldKind = z.enum([
  'PLAYER_ID',
  'SERVER_ID',
  'USERNAME',
  'EMAIL',
  'PHONE',
  'STEAM_INVITE',
  'PASSWORD',
]);

/** Required text in both languages */
const text = (max: number) => z.string().trim().min(1).max(max);

// Lists are sent whole: their order is the order on the page, and the saved list replaces the old one
const tagItem = z.object({ labelEn: text(30), labelAr: text(30) }).strict();

const faqItem = z
  .object({ questionEn: text(300), questionAr: text(300), answerEn: text(3000), answerAr: text(3000) })
  .strict();

const stepItem = z.object({ textEn: text(500), textAr: text(500) }).strict();

const checkoutFieldItem = z
  .object({
    kind: checkoutFieldKind,
    labelEn: optionalText(60),
    labelAr: optionalText(60),
    placeholder: optionalText(60),
    required: z.boolean(),
  })
  .strict();

const lists = {
  tags: z.array(tagItem).max(12),
  faqs: z.array(faqItem).max(20),
  steps: z.array(stepItem).max(15),
  checkoutFields: z
    .array(checkoutFieldItem)
    .max(5)
    .refine((v) => new Set(v.map((f) => f.kind)).size === v.length, 'Each checkout field can be added once'),
};

export const productFields = z.object({
  kind: productKind,
  categoryId: z.string().uuid(),
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  descriptionEn: z.string().trim().min(1).max(5000),
  descriptionAr: z.string().trim().min(1).max(5000),
  contentEn: optionalText(20000),
  contentAr: optionalText(20000),
  slug: slugField,
  /** The product picture, required */
  imagePath: imagePathField,
  /** The wide banner on the product page, optional */
  bannerPath: imagePathField.nullable(),
  /** The picture on the product's card in lists, optional */
  cardImagePath: imagePathField.nullable(),
  /** Pictures from inside a game, in the order shown */
  screenshotPaths: z.array(imagePathField).max(10),
  isActive: z.boolean(),
  metaTitleEn: optionalText(255),
  metaTitleAr: optionalText(255),
  metaDescriptionEn: optionalText(500),
  metaDescriptionAr: optionalText(500),
  imageAltEn: optionalText(255),
  imageAltAr: optionalText(255),
  regionNoteEn: optionalText(255),
  regionNoteAr: optionalText(255),
  noteEn: optionalText(1000),
  noteAr: optionalText(1000),
  /** ISO date-time; the note hides itself after it. null = always shown */
  noteEndsAt: z.coerce.date().nullable(),
  termsEn: optionalText(20000),
  termsAr: optionalText(20000),
  ...lists,
});

/** Page-section fields a new product may leave out */
const pageDefaults = {
  regionNoteEn: optionalText(255).default(null),
  regionNoteAr: optionalText(255).default(null),
  noteEn: optionalText(1000).default(null),
  noteAr: optionalText(1000).default(null),
  noteEndsAt: z.coerce.date().nullable().default(null),
  termsEn: optionalText(20000).default(null),
  termsAr: optionalText(20000).default(null),
  tags: lists.tags.default([]),
  faqs: lists.faqs.default([]),
  steps: lists.steps.default([]),
  checkoutFields: lists.checkoutFields.default([]),
};

export const createProductBody = productFields
  .extend({
    ...pageDefaults,
    contentEn: optionalText(20000).default(null),
    contentAr: optionalText(20000).default(null),
    bannerPath: imagePathField.nullable().default(null),
    cardImagePath: imagePathField.nullable().default(null),
    screenshotPaths: z.array(imagePathField).max(10).default([]),
    isActive: z.boolean().default(true),
    metaTitleEn: optionalText(255).default(null),
    metaTitleAr: optionalText(255).default(null),
    metaDescriptionEn: optionalText(500).default(null),
    metaDescriptionAr: optionalText(500).default(null),
    imageAltEn: optionalText(255).default(null),
    imageAltAr: optionalText(255).default(null),
  })
  .strict();

export const updateProductBody = productFields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listProductsQuery = paginationQuery.extend({
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  kind: productKind.optional(),
  /** Leaves out the Steam games, which have a list of their own (/steam-games/added) */
  withoutSteam: z.literal('true').optional(),
  categoryId: z.string().uuid().optional(),
  search: searchField.optional(),
});

export type CreateProductBody = z.infer<typeof createProductBody>;
export type UpdateProductBody = z.infer<typeof updateProductBody>;
export type ListProductsQuery = z.infer<typeof listProductsQuery>;
