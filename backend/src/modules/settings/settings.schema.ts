import { z } from 'zod';
import { emailField, moneyField as money, phoneField } from '../../utils/validators';

const url = z
  .string()
  .trim()
  .max(255)
  .url()
  .refine((v) => /^https:\/\//i.test(v), 'Use an https:// link');
/** A store path (/top-ups/valorant) or an https:// link */
export const storeLink = z
  .string()
  .trim()
  .max(255)
  .refine(
    (v) => /^\/(?!\/)[\w\-./?=&%#]*$/.test(v) || /^https:\/\/\S+$/i.test(v),
    'Use a store path like /top-ups/pubg-mobile or an https:// link',
  );
const optional = <T extends z.ZodTypeAny>(field: T) =>
  z.preprocess((v) => (v === '' ? null : v), field.nullable()).optional();

/** One discount for orders from `from` to just under `to` (null = no end) */
const firstPurchaseLevel = z
  .object({
    from: money,
    to: money.gt(0).nullable(),
    type: z.enum(['FIXED', 'PERCENT']),
    value: money.gt(0),
    /** PERCENT: the most it takes off */
    maxDiscount: money.gt(0).nullable(),
  })
  .strict()
  .refine((l) => l.type === 'FIXED' || l.value <= 100, 'A percentage is at most 100')
  .refine((l) => l.to === null || l.to > l.from, 'A level must end above where it starts');
export type FirstPurchaseLevel = z.infer<typeof firstPurchaseLevel>;

const firstPurchaseLevels = z
  .array(firstPurchaseLevel)
  .max(10)
  .transform((levels) => levels.sort((a, b) => a.from - b.from))
  .refine(
    (levels) => levels.every((l, i) => !levels[i + 1] || (l.to !== null && l.to <= levels[i + 1]!.from)),
    'Two levels cover the same orders',
  );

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
    /** Just2Pay (cards, and what else it takes) and Cashly (e-wallets, InstaPay) offered at checkout: one at a time */
    just2payEnabled: z.boolean(),
    cashlyEnabled: z.boolean(),
    // First-purchase discount (Discounts page)
    firstPurchaseEnabled: z.boolean(),
    firstPurchaseLevels,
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
