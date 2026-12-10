import { z } from "zod";

/** A page's search-engine title and description, in both languages. Empty uses the store name */
export const useSeoSchema = () =>
  z.object({
    metaTitleAr: z.string().trim().max(255),
    metaTitleEn: z.string().trim().max(255),
    metaDescriptionAr: z.string().trim().max(500),
    metaDescriptionEn: z.string().trim().max(500),
  });
export type SeoFields = z.output<ReturnType<typeof useSeoSchema>>;

/** The store page's (/store) SEO texts, as the settings API takes them */
export const storeSeoSchema = z.object({
  storeMetaTitleAr: z.string().trim().max(255),
  storeMetaTitleEn: z.string().trim().max(255),
  storeMetaDescriptionAr: z.string().trim().max(500),
  storeMetaDescriptionEn: z.string().trim().max(500),
});
export type StoreSeoInput = z.input<typeof storeSeoSchema>;
