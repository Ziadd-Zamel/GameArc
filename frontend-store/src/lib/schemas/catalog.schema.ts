import { z } from "zod";
import { pageQuery } from "./shared.schema";

/** Mirrors the store reads' queries (backend/src/modules/store/store.routes.ts) */

export const zoneField = z.string().trim().length(2).optional();
export const kindField = z.enum(["TOPUP", "GIFT_CARD", "STEAM_GAME"]).optional();
const limit = z.coerce.number().int().min(1).max(48).default(24);

export const productsSchema = z
  .object({ ...pageQuery, limit, zone: zoneField, q: z.string().trim().max(100).optional(), kind: kindField })
  .strict();

export const categoryProductsSchema = z
  .object({ slug: z.string().trim().min(1).max(120), ...pageQuery, limit, zone: zoneField, kind: kindField })
  .strict();

export const productReviewsSchema = z
  .object({ slug: z.string().trim().min(1).max(120), ...pageQuery, limit: z.number().int().min(1).max(20) })
  .strict();

export type ProductsInput = z.input<typeof productsSchema>;
export type CategoryProductsInput = z.input<typeof categoryProductsSchema>;
