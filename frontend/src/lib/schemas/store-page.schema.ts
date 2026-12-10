import { useTranslations } from "next-intl";
import { z } from "zod";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/schemas/category.schema";

export const STORE_PAGE_KEYS = [
  "about",
  "terms",
  "privacy",
  "refund",
  "delivery",
  "contact",
] as const;

export const isStorePageKey = (v: string): v is StorePageKey =>
  (STORE_PAGE_KEYS as readonly string[]).includes(v);

/** Same limits as the API: the HTML can be long, the search-engine texts are short */
const MAX_HTML = 100_000;

// --- Page form (the editor HTML plus the SEO fields) ---

export const useStorePageSchema = () => {
  const t = useTranslations("StorePages.validation");
  return z.object({
    contentEn: z.string().max(MAX_HTML, { message: t("too_long") }),
    contentAr: z.string().max(MAX_HTML, { message: t("too_long") }),
    metaTitleEn: z.string().trim().max(255),
    metaTitleAr: z.string().trim().max(255),
    metaDescriptionEn: z.string().trim().max(500),
    metaDescriptionAr: z.string().trim().max(500),
  });
};
export type StorePageFields = z.output<ReturnType<typeof useStorePageSchema>>;

/** Server action input: the same fields, checked again on the server */
export const storePageSchema = z.object({
  key: z.enum(STORE_PAGE_KEYS),
  contentEn: z.string().max(MAX_HTML),
  contentAr: z.string().max(MAX_HTML),
  metaTitleEn: z.string().trim().max(255),
  metaTitleAr: z.string().trim().max(255),
  metaDescriptionEn: z.string().trim().max(500),
  metaDescriptionAr: z.string().trim().max(500),
});

/** A picture put in a page from the editor */
export const pageImageSchema = z.object({
  file: z
    .instanceof(File)
    .refine((f) => f.size > 0 && f.size <= MAX_IMAGE_BYTES)
    .refine((f) => IMAGE_TYPES.includes(f.type)),
});
