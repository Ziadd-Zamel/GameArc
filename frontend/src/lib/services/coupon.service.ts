"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  couponIdSchema,
  couponTargetsSchema,
  createCouponSchema,
  firstPurchaseSchema,
  updateCouponSchema,
} from "@/lib/schemas/coupon.schema";

export const createCouponService = adminAction(createCouponSchema, async (data) =>
  api.post<Coupon>("/coupons", { json: data }),
);

export const updateCouponService = adminAction(updateCouponSchema, async ({ id, ...data }) =>
  api.patch<Coupon>(`/coupons/${id}`, { json: data }),
);

export const deleteCouponService = adminAction(couponIdSchema, async ({ id }) =>
  api.delete(`/coupons/${id}`),
);

/** What a coupon can be limited to; a read, so the page isn't refreshed */
export const searchCouponTargetsService = adminAction(
  couponTargetsSchema,
  async ({ search }) => api.get<CouponTarget[]>("/coupons/targets", { query: { search } }),
  { readOnly: true },
);

export const updateFirstPurchaseService = adminAction(firstPurchaseSchema, async (data) =>
  api.put<StoreSettings>("/settings", { json: data }),
);
