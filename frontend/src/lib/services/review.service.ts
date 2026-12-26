"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import { moderateReviewSchema, reviewIdSchema } from "@/lib/schemas/review.schema";

export const moderateReviewService = adminAction(moderateReviewSchema, async ({ id, status }) =>
  api.patch<StoreReview>(`/reviews/${id}`, { json: { status } }),
);

export const deleteReviewService = adminAction(reviewIdSchema, async ({ id }) =>
  api.delete(`/reviews/${id}`),
);
