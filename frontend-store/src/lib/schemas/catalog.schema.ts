import { z } from "zod";
import { pageQuery } from "./shared.schema";

/** Mirrors the store reads' queries (backend/src/modules/store/store.routes.ts) */

export const zoneField = z.string().trim().length(2).optional();
export const kindField = z.enum(["TOPUP", "GIFT_CARD", "STEAM_GAME"]).optional();
const limit = z.coerce.number().int().min(1).max(48).default(24);

export const productsSchema = z
  .object({
    ...pageQuery,
    limit,
    zone: zoneField,
    q: z.string().trim().max(100).optional(),
    kind: kindField,
    minPrice: z.number().int().min(0).optional(),
    maxPrice: z.number().int().min(1).optional(),
    /** Tag keys, separated by commas */
    tags: z.string().max(200).optional(),
  })
  .strict();

export const productReviewsSchema = z
  .object({ slug: z.string().trim().min(1).max(120), ...pageQuery, limit: z.number().int().min(1).max(20) })
  .strict();

export type ProductsInput = z.input<typeof productsSchema>;
