import { useTranslations } from "next-intl";
import { z } from "zod";

const CODE = /^[A-Z]{2,10}$/;

// --- Add / edit region (form) ---

export const useRegionSchema = () => {
  const t = useTranslations("Regions.validation");

  return z.object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(CODE, { message: t("code_invalid") }),

    nameEn: z
      .string()
      .trim()
      .min(1, { message: t("name_en_required") })
      .max(100),

    nameAr: z
      .string()
      .trim()
      .min(1, { message: t("name_ar_required") })
      .max(100),

    isActive: z.boolean(),
  });
};

export type RegionFields = z.infer<ReturnType<typeof useRegionSchema>>;

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();

const regionFields = z.object({
  code: z.string().trim().toUpperCase().regex(CODE),
  nameEn: z.string().trim().min(1).max(100),
  nameAr: z.string().trim().min(1).max(100),
  isActive: z.boolean(),
});

export const createRegionSchema = regionFields.strict();

export const updateRegionSchema = regionFields.extend({ id: idField }).strict();

export const regionIdSchema = z.object({ id: idField }).strict();

export const regionStatusSchema = z
  .object({ id: idField, isActive: z.boolean() })
  .strict();
