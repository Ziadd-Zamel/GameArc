import { useTranslations } from "next-intl";
import { z } from "zod";

// --- Add / edit zone (form) ---

export const useZoneSchema = () => {
  const t = useTranslations("Zones.validation");

  return z.object({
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

    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/, { message: t("code_invalid") }),

    dialCode: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{0,3}$/, { message: t("dial_code_invalid") }),

    currencyCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, { message: t("currency_code_invalid") }),

    currencyEn: z
      .string()
      .trim()
      .min(1, { message: t("currency_en_required") })
      .max(50),

    currencyAr: z
      .string()
      .trim()
      .min(1, { message: t("currency_ar_required") })
      .max(50),

    isActive: z.boolean(),
  });
};

export type ZoneFields = z.infer<ReturnType<typeof useZoneSchema>>;

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();

const zoneFields = z.object({
  nameEn: z.string().trim().min(1).max(100),
  nameAr: z.string().trim().min(1).max(100),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/),
  dialCode: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{0,3}$/),
  currencyCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/),
  currencyEn: z.string().trim().min(1).max(50),
  currencyAr: z.string().trim().min(1).max(50),
  isActive: z.boolean(),
});

export const createZoneSchema = zoneFields.strict();

export const updateZoneSchema = zoneFields.extend({ id: idField }).strict();

export const zoneIdSchema = z.object({ id: idField }).strict();

export const zoneStatusSchema = z
  .object({ id: idField, isActive: z.boolean() })
  .strict();
