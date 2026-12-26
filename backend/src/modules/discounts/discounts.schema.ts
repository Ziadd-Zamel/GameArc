import { z } from 'zod';
import { paginationQuery } from '../../utils/pagination';
import { moneyField, searchField } from '../../utils/validators';
import { couponCodeField } from '../orders/orders.schema';

const ids = z
  .array(z.string().uuid())
  .max(200)
  .refine((v) => new Set(v).size === v.length, 'Each one once');
const uses = z.number().int().min(1).max(1_000_000).nullable();
const date = z.iso.datetime({ offset: true }).pipe(z.coerce.date()).nullable();

const fields = z.object({
  code: couponCodeField,
  type: z.enum(['FIXED', 'PERCENT']),
  value: moneyField.gt(0),
  /** PERCENT: the most it takes off */
  maxDiscount: moneyField.gt(0).nullable(),
  minOrder: moneyField.gt(0).nullable(),
  startsAt: date,
  endsAt: date,
  maxUses: uses,
  maxUsesPerUser: uses,
  /** What it works on (any match); all three empty = everything */
  categoryIds: ids,
  productIds: ids,
  packageIds: ids,
  isActive: z.boolean(),
});

export const createCouponBody = fields
  .extend({
    maxDiscount: fields.shape.maxDiscount.default(null),
    minOrder: fields.shape.minOrder.default(null),
    startsAt: date.default(null),
    endsAt: date.default(null),
    maxUses: uses.default(null),
    maxUsesPerUser: uses.default(null),
    categoryIds: ids.default([]),
    productIds: ids.default([]),
    packageIds: ids.default([]),
    isActive: z.boolean().default(true),
  })
  .strict();
export type CreateCouponBody = z.infer<typeof createCouponBody>;

export const updateCouponBody = fields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');
export type UpdateCouponBody = z.infer<typeof updateCouponBody>;

export const listCouponsQuery = paginationQuery.extend({ search: searchField.optional() });
export type ListCouponsQuery = z.infer<typeof listCouponsQuery>;

export const targetsQuery = z.object({ search: searchField });
