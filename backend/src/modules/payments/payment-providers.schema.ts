import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';

export const listPaymentsQuery = paginationQuery.extend({
  status: z.enum(['CREATING', 'OPEN', 'PROCESSING', 'PAID', 'FAILED', 'EXPIRED']).optional(),
  /** Only payments that could not be accepted */
  issues: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});
export type ListPaymentsQuery = z.infer<typeof listPaymentsQuery>;
