import { useTranslations } from "next-intl";
import { z } from "zod";

import { uploadPath } from "@/lib/schemas/upload-path";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, SLUG } from "./category.schema";

export { SEO_DESCRIPTION_LIMIT, SEO_TITLE_LIMIT, slugify } from "./category.schema";

/** Pictures of a Steam game being played, on its page */
export const MAX_SCREENSHOTS = 10;

export const PRODUCT_KINDS = ["TOPUP", "GIFT_CARD", "STEAM_GAME"] as const;

export const CHECKOUT_FIELD_KINDS = [
  "PLAYER_ID",
  "SERVER_ID",
  "USERNAME",
  "EMAIL",
  "PHONE",
  "PASSWORD",
  "STEAM_INVITE",
] as const;

/** How many of each list a product can have */
export const LIST_LIMITS = {
  tags: 12,
  faqs: 20,
  steps: 15,
  checkoutFields: CHECKOUT_FIELD_KINDS.length,
} as const;

/** Text limits of the page sections */
export const TEXT_LIMITS = {
  tag: 30,
  regionNote: 255,
  note: 1000,
  question: 300,
  answer: 3000,
  step: 500,
  label: 60,
} as const;

/** The longer text under the packages */
export const CONTENT_LIMIT = 20000;

// --- Add / edit product (form) ---

const imageValue = z.object({ path: z.string(), url: z.string() });

export const useProductSchema = () => {
  const t = useTranslations("Products.validation");
  // A list item: both languages are needed, or the store would show a blank in one of them
  const both = (max: number) =>
    z
      .string()
      .trim()
      .min(1, { message: t("both_languages") })
      .max(max);

  return z
    .object({
      kind: z.enum(PRODUCT_KINDS),
      categoryId: z.string().min(1, { message: t("category_required") }),
      nameEn: z
        .string()
        .trim()
        .min(1, { message: t("name_en_required") })
        .max(150),
      nameAr: z
        .string()
        .trim()
        .min(1, { message: t("name_ar_required") })
        .max(150),
      descriptionEn: z
        .string()
        .trim()
        .min(1, { message: t("description_en_required") })
        .max(5000),
      descriptionAr: z
        .string()
        .trim()
        .min(1, { message: t("description_ar_required") })
        .max(5000),
      contentEn: z.string().trim().max(CONTENT_LIMIT),
      contentAr: z.string().trim().max(CONTENT_LIMIT),
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, { message: t("slug_required") })
        .max(120)
        .regex(SLUG, { message: t("slug_invalid") }),
      // Only the product picture is required; the banner and card picture are optional
      image: imageValue.nullable(),
      banner: imageValue.nullable(),
      cardImage: imageValue.nullable(),
      screenshots: z.array(imageValue).max(MAX_SCREENSHOTS),
      isActive: z.boolean(),
      metaTitleEn: z.string().trim().max(255),
      metaTitleAr: z.string().trim().max(255),
      metaDescriptionEn: z.string().trim().max(500),
      metaDescriptionAr: z.string().trim().max(500),
      imageAltEn: z.string().trim().max(255),
      imageAltAr: z.string().trim().max(255),
      // Page sections
      tags: z
        .array(
          z.object({
            labelEn: both(TEXT_LIMITS.tag),
            labelAr: both(TEXT_LIMITS.tag),
          }),
        )
        .max(LIST_LIMITS.tags),
      regionNoteEn: z.string().trim().max(TEXT_LIMITS.regionNote),
      regionNoteAr: z.string().trim().max(TEXT_LIMITS.regionNote),
      noteEn: z.string().trim().max(TEXT_LIMITS.note),
      noteAr: z.string().trim().max(TEXT_LIMITS.note),
      /** yyyy-MM-dd: the last day the note shows; null = always */
      noteEndsOn: z.string().nullable(),
      faqs: z
        .array(
          z.object({
            questionEn: both(TEXT_LIMITS.question),
            questionAr: both(TEXT_LIMITS.question),
            answerEn: both(TEXT_LIMITS.answer),
            answerAr: both(TEXT_LIMITS.answer),
          }),
        )
        .max(LIST_LIMITS.faqs),
      steps: z
        .array(
          z.object({
            textEn: both(TEXT_LIMITS.step),
            textAr: both(TEXT_LIMITS.step),
          }),
        )
        .max(LIST_LIMITS.steps),
      termsEn: z.string().trim().max(CONTENT_LIMIT),
      termsAr: z.string().trim().max(CONTENT_LIMIT),
      // Checkout
      checkoutFields: z
        .array(
          z.object({
            kind: z.enum(CHECKOUT_FIELD_KINDS),
            labelEn: z.string().trim().max(TEXT_LIMITS.label),
            labelAr: z.string().trim().max(TEXT_LIMITS.label),
            placeholder: z.string().trim().max(TEXT_LIMITS.label),
            required: z.boolean(),
          }),
        )
        .max(LIST_LIMITS.checkoutFields),
    })
    .superRefine((v, ctx) => {
      if (!v.image) {
        ctx.addIssue({
          code: "custom",
          path: ["image"],
          message: t("image_required"),
        });
      }
    });
};

export type ProductFields = z.infer<ReturnType<typeof useProductSchema>>;

/** Which tab each field is on, so a failed save opens the tab with the error */
export const PRODUCT_TABS = {
  content: [
    "kind",
    "categoryId",
    "nameEn",
    "nameAr",
    "descriptionEn",
    "descriptionAr",
    "contentEn",
    "contentAr",
    "slug",
    "isActive",
  ],
  page: [
    "tags",
    "regionNoteEn",
    "regionNoteAr",
    "noteEn",
    "noteAr",
    "noteEndsOn",
    "faqs",
    "steps",
    "termsEn",
    "termsAr",
  ],
  checkout: ["checkoutFields"],
  images: ["image", "banner", "cardImage", "screenshots"],
} satisfies Record<string, (keyof ProductFields)[]>;

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();

const storedImage = uploadPath("products");

/** Empty optional text is saved as null ("none" / "use the name") */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const listText = (max: number) => z.string().trim().min(1).max(max);

export const productFields = z.object({
  kind: z.enum(PRODUCT_KINDS),
  categoryId: idField,
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  descriptionEn: z.string().trim().min(1).max(5000),
  descriptionAr: z.string().trim().min(1).max(5000),
  contentEn: optionalText(CONTENT_LIMIT),
  contentAr: optionalText(CONTENT_LIMIT),
  slug: z.string().trim().toLowerCase().max(120).regex(SLUG),
  imagePath: storedImage,
  bannerPath: storedImage.nullable(),
  cardImagePath: storedImage.nullable(),
  screenshotPaths: z.array(storedImage).max(MAX_SCREENSHOTS),
  isActive: z.boolean(),
  metaTitleEn: optionalText(255),
  metaTitleAr: optionalText(255),
  metaDescriptionEn: optionalText(500),
  metaDescriptionAr: optionalText(500),
  imageAltEn: optionalText(255),
  imageAltAr: optionalText(255),
  regionNoteEn: optionalText(TEXT_LIMITS.regionNote),
  regionNoteAr: optionalText(TEXT_LIMITS.regionNote),
  noteEn: optionalText(TEXT_LIMITS.note),
  noteAr: optionalText(TEXT_LIMITS.note),
  noteEndsAt: z.iso.datetime({ offset: true }).nullable(),
  termsEn: optionalText(CONTENT_LIMIT),
  termsAr: optionalText(CONTENT_LIMIT),
  tags: z
    .array(
      z
        .object({
          labelEn: listText(TEXT_LIMITS.tag),
          labelAr: listText(TEXT_LIMITS.tag),
        })
        .strict(),
    )
    .max(LIST_LIMITS.tags),
  faqs: z
    .array(
      z
        .object({
          questionEn: listText(TEXT_LIMITS.question),
          questionAr: listText(TEXT_LIMITS.question),
          answerEn: listText(TEXT_LIMITS.answer),
          answerAr: listText(TEXT_LIMITS.answer),
        })
        .strict(),
    )
    .max(LIST_LIMITS.faqs),
  steps: z
    .array(
      z
        .object({
          textEn: listText(TEXT_LIMITS.step),
          textAr: listText(TEXT_LIMITS.step),
        })
        .strict(),
    )
    .max(LIST_LIMITS.steps),
  checkoutFields: z
    .array(
      z
        .object({
          kind: z.enum(CHECKOUT_FIELD_KINDS),
          labelEn: optionalText(TEXT_LIMITS.label),
          labelAr: optionalText(TEXT_LIMITS.label),
          placeholder: optionalText(TEXT_LIMITS.label),
          required: z.boolean(),
        })
        .strict(),
    )
    .max(LIST_LIMITS.checkoutFields),
});

export const createProductSchema = productFields.strict();

export const updateProductSchema = productFields.extend({ id: idField }).strict();

export const productIdSchema = z.object({ id: idField }).strict();

/** The list's quick actions: active, and shown on the home page */
export const productToggleSchema = z
  .object({
    id: idField,
    field: z.enum(["isActive"]),
    value: z.boolean(),
  })
  .strict();

export const productImageSchema = z
  .object({
    file: z
      .instanceof(File)
      .refine((f) => f.size > 0 && f.size <= MAX_IMAGE_BYTES)
      .refine((f) => IMAGE_TYPES.includes(f.type)),
  })
  .strict();
