import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { searchField } from '../../utils/validators';

export const ACTIVITY_AREAS = [
  'ORDER',
  'PAYMENT',
  'PROVIDER',
  'CATALOG',
  'CUSTOMER',
  'STORE',
  'SETTINGS',
  'ACCOUNT',
] as const;

export const listActivityQuery = paginationQuery.extend({
  area: z.enum(ACTIVITY_AREAS).optional(),
  level: z.enum(['INFO', 'WARNING', 'ERROR']).optional(),
  /** Words in the message, the target's name or who did it */
  search: searchField.optional(),
  /** Everything about one thing: an order, a product, a provider… */
  targetId: z.string().trim().min(1).max(100).optional(),
  /** Only what people did (true) or only what the system did (false) */
  byPerson: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export type ListActivityQuery = z.infer<typeof listActivityQuery>;
