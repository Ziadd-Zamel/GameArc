import { z } from 'zod';
import { searchField } from '../../utils/validators';
import { imagePathField, optionalText } from './products.schema';

const uuid = z.string().uuid();

export const productParams = z.object({ id: uuid });
export const productRegionParams = z.object({ id: uuid, linkId: uuid });
export const packageParams = z.object({ id: uuid, packageId: uuid });

export const addRegionBody = z.object({ regionId: uuid }).strict();

export const updateRegionBody = z
  .object({
    isActive: z.boolean().optional(),
    /** The picture of the region's packages that have none of their own; null removes it */
    imagePath: imagePathField.nullable().optional(),
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export type UpdateRegionBody = z.infer<typeof updateRegionBody>;

/** The new order: every id of the list, top first */
export const sortBody = z
  .object({ ids: z.array(uuid).min(1).max(500) })
  .strict()
  .refine((v) => new Set(v.ids).size === v.ids.length, 'Each id once');

/** Money in a zone's currency: up to 2 decimals */
const money = z
  .number()
  .min(0)
  .max(100_000_000)
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, { message: 'Use at most 2 decimals' });

const zonePrice = z
  .object({
    zoneId: uuid,
    price: money,
    /** The struck-through "was" price; must be higher than price */
    compareAtPrice: money.nullable().default(null),
    /** How the discount from compareAtPrice was set. price must be its result, rounded up to a whole number */
    discountType: z.enum(['FIXED', 'PERCENT']).nullable().default(null),
    discountValue: money.nullable().default(null),
    /** Steam games: price follows the supplier's cost and keeps this margin (% of the price). null = the price as sent */
    autoMarginPct: z.number().min(0).max(90).nullable().default(null),
  })
  .strict()
  .refine((v) => v.compareAtPrice === null || v.compareAtPrice > v.price, {
    message: 'The "was" price must be higher than the price',
    path: ['compareAtPrice'],
  })
  .refine((v) => (v.discountType === null) === (v.discountValue === null), {
    message: 'Send discountType and discountValue together',
    path: ['discountValue'],
  })
  .refine((v) => v.discountType === null || v.compareAtPrice !== null, {
    message: 'A discount needs the price before it',
    path: ['compareAtPrice'],
  });

export const packageBadge = z.enum(['HOT', 'POPULAR', 'NEW', 'LIMITED']);

/** How many units the package gives (325 UC, 10 USD): above 0, up to 2 decimals */
const units = z
  .number()
  .positive()
  .max(1_000_000_000)
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, { message: 'Use at most 2 decimals' });

/** How the package shows on the store; each can be left empty */
const displayFields = {
  /** One of the product's package groups */
  groupId: uuid.nullable(),
  imagePath: imagePathField.nullable(),
  units: units.nullable(),
  /** The free part of units (already counted in units) */
  bonusUnits: units.nullable(),
  bonusEn: optionalText(40),
  bonusAr: optionalText(40),
  badge: packageBadge.nullable(),
};

/** 2 = a double: one purchase tops the same account up twice (top-ups only) */
const deliverTimes = z.number().int().min(1).max(2);

const packageFields = z.object({
  ...displayFields,
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  isActive: z.boolean(),
  deliverTimes,
  /** One price per zone it is sold in. A zone left out doesn't sell the package */
  prices: z
    .array(zonePrice)
    .max(100)
    .refine((v) => new Set(v.map((p) => p.zoneId)).size === v.length, 'Each zone once'),
  /** Provider items (top-up packages or gift cards, matching the product's kind) that can fulfil it */
  offerIds: z
    .array(uuid)
    .max(30)
    .refine((v) => new Set(v).size === v.length, 'Each provider item once'),
});

export const createPackageBody = packageFields
  .extend({
    isActive: z.boolean().default(true),
    deliverTimes: deliverTimes.default(1),
    groupId: displayFields.groupId.default(null),
    imagePath: displayFields.imagePath.default(null),
    units: displayFields.units.default(null),
    bonusUnits: displayFields.bonusUnits.default(null),
    bonusEn: displayFields.bonusEn.default(null),
    bonusAr: displayFields.bonusAr.default(null),
    badge: displayFields.badge.default(null),
  })
  .strict();

/**
 * The product's package groups, top first. Rows with an id are kept (and renamed), rows without one are
 * added, and groups left out are deleted: their packages move to "no group".
 */
export const saveGroupsBody = z
  .object({
    groups: z
      .array(
        z
          .object({
            id: uuid.optional(),
            nameEn: z.string().trim().min(1).max(60),
            nameAr: z.string().trim().min(1).max(60),
            /** The picture of the group's packages that have none of their own */
            imagePath: imagePathField.nullable().default(null),
          })
          .strict(),
      )
      .max(20)
      .refine((v) => {
        const ids = v.flatMap((g) => (g.id ? [g.id] : []));
        return new Set(ids).size === ids.length;
      }, 'Each group once'),
  })
  .strict();

export const updatePackageBody = packageFields
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'Provide at least one field');

export const offerSearchQuery = z.object({
  search: searchField,
  /** Our region code (GLB, US, TR…): matching provider items are listed first */
  regionCode: z.string().trim().toUpperCase().max(10).optional(),
  inStock: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    // prefault: the default goes through the transform (Zod 4's .default would skip it)
    .prefault('false'),
});

export type CreatePackageBody = z.infer<typeof createPackageBody>;
export type UpdatePackageBody = z.infer<typeof updatePackageBody>;
export type OfferSearchQuery = z.infer<typeof offerSearchQuery>;
export type SaveGroupsBody = z.infer<typeof saveGroupsBody>;
