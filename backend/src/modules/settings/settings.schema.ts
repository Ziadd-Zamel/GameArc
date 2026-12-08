import { z } from 'zod';
import { emailField, phoneField } from '../../utils/validators';

const url = z
  .string()
  .trim()
  .max(255)
  .url()
  .refine((v) => /^https:\/\//i.test(v), 'Use an https:// link');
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
    // Maintenance
    maintenanceMode: z.boolean(),
    maintenanceMessageEn: optional(z.string().trim().max(500)),
    maintenanceMessageAr: optional(z.string().trim().max(500)),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export type UpdateSettingsBody = z.infer<typeof updateSettingsBody>;
