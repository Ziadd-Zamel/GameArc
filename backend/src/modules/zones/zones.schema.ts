import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';

const zoneFields = z.object({
  /** ISO 3166-1 alpha-2, stored upper case */
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'Code must be 2 letters, e.g. EG'),
  nameEn: z.string().trim().min(1).max(100),
  nameAr: z.string().trim().min(1).max(100),
  dialCode: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{0,3}$/, 'Dial code must look like +20'),
  /** ISO 4217, stored upper case */
  currencyCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Currency code must be 3 letters, e.g. EGP'),
  currencyEn: z.string().trim().min(1).max(50),
  currencyAr: z.string().trim().min(1).max(50),
  isActive: z.boolean(),
});

export const createZoneBody = zoneFields.extend({ isActive: z.boolean().default(true) }).strict();

export const updateZoneBody = zoneFields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listZonesQuery = paginationQuery.extend({
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: searchField.optional(),
});

export type CreateZoneBody = z.infer<typeof createZoneBody>;
export type UpdateZoneBody = z.infer<typeof updateZoneBody>;
export type ListZonesQuery = z.infer<typeof listZonesQuery>;
