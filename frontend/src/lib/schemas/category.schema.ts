import { useTranslations } from "next-intl";
import { z } from "zod";

/** /categories/{slug}: lower-case latin letters and digits, single dashes between words */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Search engines show about this much of a title / description */
export const SEO_TITLE_LIMIT = 60;
export const SEO_DESCRIPTION_LIMIT = 160;

/** The upload limits the API applies, checked in the browser first */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** "PUBG Mobile – UC" → "pubg-mobile-uc" */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

// --- Add / edit category (form) ---

const imageValue = z.object({ path: z.string(), url: z.string() });

export const useCategorySchema = () => {
  const t = useTranslations("Categories.validation");

  return z
    .object({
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
      slug: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, { message: t("slug_required") })
        .max(120)
        .regex(SLUG, { message: t("slug_invalid") }),
      image: imageValue.nullable(),
      isActive: z.boolean(),
      showOnHome: z.boolean(),
      metaTitleEn: z.string().trim().max(255),
      metaTitleAr: z.string().trim().max(255),
      metaDescriptionEn: z.string().trim().max(500),
      metaDescriptionAr: z.string().trim().max(500),
      imageAltEn: z.string().trim().max(255),
      imageAltAr: z.string().trim().max(255),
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

export type CategoryFields = z.infer<ReturnType<typeof useCategorySchema>>;

/** The fields on the Content tab; any other error is on the SEO tab */
export const CONTENT_FIELDS: (keyof CategoryFields)[] = [
  "nameEn",
  "nameAr",
  "descriptionEn",
  "descriptionAr",
  "slug",
  "image",
  "isActive",
  "showOnHome",
];

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();

const uploadPath = z
  .string()
  .regex(/^\/uploads\/categories\/[0-9a-f-]{36}\.(jpg|png|webp)$/);

/** Empty SEO text means "use the name / description" */
const seoText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const categoryFields = z.object({
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  descriptionEn: z.string().trim().min(1).max(5000),
  descriptionAr: z.string().trim().min(1).max(5000),
  slug: z.string().trim().toLowerCase().max(120).regex(SLUG),
  imagePath: uploadPath,
  isActive: z.boolean(),
  showOnHome: z.boolean(),
  metaTitleEn: seoText(255),
  metaTitleAr: seoText(255),
  metaDescriptionEn: seoText(500),
  metaDescriptionAr: seoText(500),
  imageAltEn: seoText(255),
  imageAltAr: seoText(255),
});

export const createCategorySchema = categoryFields.strict();

export const updateCategorySchema = categoryFields
  .extend({ id: idField })
  .strict();

export const categoryIdSchema = z.object({ id: idField }).strict();

/** The new order of the categories shown on one page (drag and drop) */
export const sortCategoriesSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            id: idField,
            sortOrder: z.number().int().min(0).max(1_000_000),
          })
          .strict(),
      )
      .min(1)
      .max(500),
  })
  .strict();

/** The list's quick actions: active, and shown on the home page */
export const categoryToggleSchema = z
  .object({
    id: idField,
    field: z.enum(["isActive", "showOnHome"]),
    value: z.boolean(),
  })
  .strict();

export const categoryImageSchema = z
  .object({
    file: z
      .instanceof(File)
      .refine((f) => f.size > 0 && f.size <= MAX_IMAGE_BYTES)
      .refine((f) => IMAGE_TYPES.includes(f.type)),
  })
  .strict();
