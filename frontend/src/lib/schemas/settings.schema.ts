import { useTranslations } from "next-intl";
import { z } from "zod";

const PHONE = /^\+[1-9]\d{7,14}$/;
const DECIMAL = /^\d+(\.\d{1,2})?$/;
const WHOLE = /^\d+$/;

/** Empty is fine (the API stores it as none); anything typed must be valid */
const optional = (check: (v: string) => boolean, message: string) =>
  z
    .string()
    .trim()
    .max(255)
    .refine((v) => v === "" || check(v), { message });

// --- Store settings (form) ---

export const useSettingsSchema = () => {
  const t = useTranslations("Settings.validation");
  const https = optional((v) => /^https:\/\/\S+\.\S+/i.test(v), t("url_invalid"));
  const phone = optional((v) => PHONE.test(v), t("phone_invalid"));

  return z.object({
    storeNameEn: z
      .string()
      .trim()
      .min(1, { message: t("required") })
      .max(100),
    storeNameAr: z
      .string()
      .trim()
      .min(1, { message: t("required") })
      .max(100),
    supportEmail: optional((v) => z.email().safeParse(v).success, t("email_invalid")),
    supportPhone: phone,
    whatsapp: phone,
    facebookUrl: https,
    instagramUrl: https,
    tiktokUrl: https,
    xUrl: https,
    youtubeUrl: https,
    telegramUrl: https,
    discordUrl: https,
    ordersEnabled: z.boolean(),
    autoFulfill: z.boolean(),
    tryNextProvider: z.boolean(),
    maxCostIncreasePct: z
      .string()
      .trim()
      .refine((v) => DECIMAL.test(v) && Number(v) >= 0 && Number(v) <= 100, {
        message: t("percent"),
      }),
    maxOrderQuantity: z
      .string()
      .trim()
      .refine((v) => WHOLE.test(v) && Number(v) >= 1 && Number(v) <= 100, {
        message: t("quantity"),
      }),
    defaultMarginPct: z
      .string()
      .trim()
      .refine((v) => DECIMAL.test(v) && Number(v) >= 0 && Number(v) <= 500, {
        message: t("margin"),
      }),
    testMode: z.boolean(),
    requirePhoneOtp: z.boolean(),
    maintenanceMode: z.boolean(),
    maintenanceMessageEn: z.string().trim().max(500),
    maintenanceMessageAr: z.string().trim().max(500),
  });
};

export type SettingsFields = z.output<ReturnType<typeof useSettingsSchema>>;

// --- Server action input ---

export const settingsSchema = z
  .object({
    storeNameEn: z.string().trim().min(1).max(100),
    storeNameAr: z.string().trim().min(1).max(100),
    supportEmail: z.string().trim().max(254),
    supportPhone: z.string().trim().max(20),
    whatsapp: z.string().trim().max(20),
    facebookUrl: z.string().trim().max(255),
    instagramUrl: z.string().trim().max(255),
    tiktokUrl: z.string().trim().max(255),
    xUrl: z.string().trim().max(255),
    youtubeUrl: z.string().trim().max(255),
    telegramUrl: z.string().trim().max(255),
    discordUrl: z.string().trim().max(255),
    ordersEnabled: z.boolean(),
    autoFulfill: z.boolean(),
    tryNextProvider: z.boolean(),
    maxCostIncreasePct: z.number().min(0).max(100),
    maxOrderQuantity: z.number().int().min(1).max(100),
    defaultMarginPct: z.number().min(0).max(500),
    testMode: z.boolean(),
    requirePhoneOtp: z.boolean(),
    maintenanceMode: z.boolean(),
    maintenanceMessageEn: z.string().trim().max(500),
    maintenanceMessageAr: z.string().trim().max(500),
    just2payEnabled: z.boolean(),
    cashlyEnabled: z.boolean(),
  })
  .partial();
