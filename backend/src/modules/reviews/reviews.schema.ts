import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';

export const createReviewBody = z
  .object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(500).optional(),
  })
  .strict();
export type CreateReviewBody = z.infer<typeof createReviewBody>;

const status = z.enum(['PENDING', 'APPROVED', 'REJECTED']);

export const listReviewsQuery = paginationQuery.extend({ status: status.optional() });
export type ListReviewsQuery = z.infer<typeof listReviewsQuery>;

export const moderateReviewBody = z.object({ status }).strict();
export type ModerateReviewBody = z.infer<typeof moderateReviewBody>;
