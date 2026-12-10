import { useTranslations } from "next-intl";
import { z } from "zod";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/schemas/category.schema";

/** A store path (/products/valorant) or an https:// link, as the API accepts */
const STORE_LINK = /^\/(?!\/)[\w\-./?=&%#]*$|^https:\/\/\S+$/i;
const isLink = (v: string) => v === "" || STORE_LINK.test(v);

const uploaded = z.object({ path: z.string().min(1), url: z.string().min(1) });

// --- Store content (announcement + text pages) ---

export const useStoreContentSchema = () => {
  const t = useTranslations("StoreContent.validation");
  const page = z.string().trim().max(50_000);
  return z.object({
    announcementEn: z.string().trim().max(200),
    announcementAr: z.string().trim().max(200),
    announcementUrl: z.string().trim().max(255).refine(isLink, { message: t("link") }),
    aboutEn: z.string().trim().max(20_000),
    aboutAr: z.string().trim().max(20_000),
    termsEn: page,
    termsAr: page,
    privacyEn: page,
    privacyAr: page,
    refundPolicyEn: page,
    refundPolicyAr: page,
  });
};
export type StoreContentFields = z.output<ReturnType<typeof useStoreContentSchema>>;

/** Server action input: the same fields, checked again on the server */
export const storeContentSchema = z
  .object({
    announcementEn: z.string().trim().max(200),
    announcementAr: z.string().trim().max(200),
    announcementUrl: z.string().trim().max(255).refine(isLink),
    aboutEn: z.string().trim().max(20_000),
    aboutAr: z.string().trim().max(20_000),
    termsEn: z.string().trim().max(50_000),
    termsAr: z.string().trim().max(50_000),
    privacyEn: z.string().trim().max(50_000),
    privacyAr: z.string().trim().max(50_000),
    refundPolicyEn: z.string().trim().max(50_000),
    refundPolicyAr: z.string().trim().max(50_000),
  })
  .partial();

// --- Home slides ---

export const useSlideSchema = () => {
  const t = useTranslations("StoreContent.validation");
  return z.object({
    image: uploaded.nullable().refine((v) => v !== null, { message: t("image") }),
    mobileImage: uploaded.nullable(),
    titleEn: z.string().trim().max(120),
    titleAr: z.string().trim().max(120),
    subtitleEn: z.string().trim().max(250),
    subtitleAr: z.string().trim().max(250),
    buttonEn: z.string().trim().max(40),
    buttonAr: z.string().trim().max(40),
    linkUrl: z.string().trim().max(255).refine(isLink, { message: t("link") }),
    isActive: z.boolean(),
  });
};
export type SlideFields = z.input<ReturnType<typeof useSlideSchema>>;

const slideBody = {
  imagePath: z.string().min(1).max(255),
  mobileImagePath: z.string().max(255).nullable(),
  titleEn: z.string().trim().max(120),
  titleAr: z.string().trim().max(120),
  subtitleEn: z.string().trim().max(250),
  subtitleAr: z.string().trim().max(250),
  buttonEn: z.string().trim().max(40),
  buttonAr: z.string().trim().max(40),
  linkUrl: z.string().trim().max(255).refine(isLink),
  isActive: z.boolean(),
};

export const createSlideSchema = z.object(slideBody).strict();
export const updateSlideSchema = z
  .object({ id: z.uuid(), ...slideBody })
  .partial()
  .required({ id: true })
  .strict();
export const slideIdSchema = z.object({ id: z.uuid() }).strict();
export const sortSlidesSchema = z.object({ ids: z.array(z.uuid()).min(1).max(100) }).strict();
export const slideImageSchema = z
  .object({
    file: z
      .instanceof(File)
      .refine((f) => f.size > 0 && f.size <= MAX_IMAGE_BYTES)
      .refine((f) => IMAGE_TYPES.includes(f.type)),
  })
  .strict();
