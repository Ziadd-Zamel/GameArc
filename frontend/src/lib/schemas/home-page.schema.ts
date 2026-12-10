import { useTranslations } from "next-intl";
import { z } from "zod";

export const HOME_SECTION_KEYS = [
  "categories",
  "topups",
  "popular",
  "gift-cards",
] as const;

// --- A section's picks ---

export const homeSectionSchema = z.object({
  key: z.enum(HOME_SECTION_KEYS),
  isActive: z.boolean(),
  ids: z.array(z.uuid()).max(10),
});

// --- FAQ ---

export const useHomeFaqSchema = () => {
  const t = useTranslations("HomePage.validation");
  const required = (max: number) =>
    z
      .string()
      .trim()
      .min(1, { message: t("required") })
      .max(max);
  return z.object({
    questionAr: required(300),
    questionEn: required(300),
    answerAr: required(2000),
    answerEn: required(2000),
    isActive: z.boolean(),
  });
};
export type HomeFaqFields = z.output<ReturnType<typeof useHomeFaqSchema>>;

const faqBody = {
  questionAr: z.string().trim().min(1).max(300),
  questionEn: z.string().trim().min(1).max(300),
  answerAr: z.string().trim().min(1).max(2000),
  answerEn: z.string().trim().min(1).max(2000),
  isActive: z.boolean(),
};
export const createHomeFaqSchema = z.object(faqBody);
export const updateHomeFaqSchema = z
  .object({ id: z.uuid(), ...faqBody })
  .partial({
    questionAr: true,
    questionEn: true,
    answerAr: true,
    answerEn: true,
    isActive: true,
  });
export const homeFaqIdSchema = z.object({ id: z.uuid() });
export const sortHomeFaqsSchema = z.object({
  ids: z.array(z.uuid()).min(1).max(100),
});

// --- SEO ---

export const homeSeoSchema = z.object({
  homeMetaTitleAr: z.string().trim().max(255),
  homeMetaTitleEn: z.string().trim().max(255),
  homeMetaDescriptionAr: z.string().trim().max(500),
  homeMetaDescriptionEn: z.string().trim().max(500),
});
export type HomeSeoInput = z.input<typeof homeSeoSchema>;
