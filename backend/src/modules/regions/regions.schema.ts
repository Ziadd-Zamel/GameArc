import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';

const regionFields = z.object({
  /** A country's ISO code (US, EG) or an area code (EU, MENA, LATAM). Stored upper case */
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,10}$/, 'Code must be 2 to 10 letters, e.g. US or MENA'),
  nameEn: z.string().trim().min(1).max(100),
  nameAr: z.string().trim().min(1).max(100),
  isActive: z.boolean(),
});

export const createRegionBody = regionFields.extend({ isActive: z.boolean().default(true) }).strict();

export const updateRegionBody = regionFields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const listRegionsQuery = paginationQuery.extend({
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: searchField.optional(),
});

export type CreateRegionBody = z.infer<typeof createRegionBody>;
export type UpdateRegionBody = z.infer<typeof updateRegionBody>;
export type ListRegionsQuery = z.infer<typeof listRegionsQuery>;
