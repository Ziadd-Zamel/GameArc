import { z } from 'zod';
import { emailField, moneyField as money, phoneField } from '../../utils/validators';

const url = z
  .string()
  .trim()
  .max(255)
  .url()
  .refine((v) => /^https:\/\//i.test(v), 'Use an https:// link');
/** A store path (/products/valorant) or an https:// link */
export const storeLink = z
  .string()
  .trim()
  .max(255)
  .refine(
    (v) => /^\/(?!\/)[\w\-./?=&%#]*$/.test(v) || /^https:\/\/\S+$/i.test(v),
    'Use a store path like /products/valorant or an https:// link',
  );
const optional = <T extends z.ZodTypeAny>(field: T) =>
  z.preprocess((v) => (v === '' ? null : v), field.nullable()).optional();

export const updateSettingsBody = z
  .object({
    // Store
    storeNameEn: z.string().trim().min(1).max(100),
    storeNameAr: z.string().trim().min(1).max(100),
    // Support & social
    supportEmail: optional(emailField),
    supportPhone: optional(phoneField),
    whatsapp: optional(phoneField),
    facebookUrl: optional(url),
    instagramUrl: optional(url),
    tiktokUrl: optional(url),
    xUrl: optional(url),
    youtubeUrl: optional(url),
    telegramUrl: optional(url),
    discordUrl: optional(url),
    // Orders
    ordersEnabled: z.boolean(),
    autoFulfill: z.boolean(),
    tryNextProvider: z.boolean(),
    maxCostIncreasePct: z.number().min(0).max(100),
    maxOrderQuantity: z.number().int().min(1).max(100),
    defaultMarginPct: z.number().min(0).max(500),
    testMode: z.boolean(),
    // First-purchase discount (Discounts page)
    firstPurchaseEnabled: z.boolean(),
    firstPurchaseType: z.enum(['FIXED', 'PERCENT']),
    firstPurchaseValue: money.gt(0),
    firstPurchaseMaxDiscount: money.gt(0).nullable(),
    firstPurchaseMinOrder: money,
    firstPurchaseTopupsOnly: z.boolean(),
    // Sign-up
    requirePhoneOtp: z.boolean(),
    // Maintenance
    maintenanceMode: z.boolean(),
    maintenanceMessageEn: optional(z.string().trim().max(500)),
    maintenanceMessageAr: optional(z.string().trim().max(500)),
    // Store content
    announcementEn: optional(z.string().trim().max(200)),
    announcementAr: optional(z.string().trim().max(200)),
    announcementUrl: optional(storeLink),
    // Home page search-engine texts (edited in the home page manager)
    homeMetaTitleEn: optional(z.string().trim().max(255)),
    homeMetaTitleAr: optional(z.string().trim().max(255)),
    homeMetaDescriptionEn: optional(z.string().trim().max(500)),
    homeMetaDescriptionAr: optional(z.string().trim().max(500)),
    // Store page (/store) search-engine texts
    storeMetaTitleEn: optional(z.string().trim().max(255)),
    storeMetaTitleAr: optional(z.string().trim().max(255)),
    storeMetaDescriptionEn: optional(z.string().trim().max(500)),
    storeMetaDescriptionAr: optional(z.string().trim().max(500)),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export type UpdateSettingsBody = z.infer<typeof updateSettingsBody>;
