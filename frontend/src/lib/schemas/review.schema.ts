import { z } from "zod";

export const reviewIdSchema = z.object({ id: z.uuid() }).strict();
export const moderateReviewSchema = reviewIdSchema
  .extend({ status: z.enum(["PENDING", "APPROVED", "REJECTED"]) })
  .strict();
