import { useTranslations } from "next-intl";
import { z } from "zod";

import { uploadPath } from "@/lib/schemas/upload-path";

// --- Add / edit package (form) ---

/** A typed amount: empty, or a number with up to 2 decimals */
const AMOUNT = /^\d{1,9}([.,]\d{1,2})?$/;

export const toAmount = (value: string) => Number(value.replace(",", "."));

/** What a package costs after its discount: rounded up to a whole number, as the API works it out */
export function priceAfter(normal: number, type: DiscountType, value: number) {
  const off = type === "FIXED" ? value : (normal * value) / 100;
  // 6 decimals hold any 2-decimal price times a 2-decimal percentage
  return Math.ceil(Number((normal - off).toFixed(6)));
}

/** The price that keeps a margin (% of the price) over the cost, as the API works it out */
export const priceWithMargin = (cost: number, marginPct: number) =>
  Math.ceil(Number((cost / (1 - marginPct / 100)).toFixed(6)));

export const PACKAGE_BADGES = ["HOT", "POPULAR", "NEW", "LIMITED"] as const;

/** "None" in the group and badge selects (a select item can't have an empty value) */
export const NONE = "none";

export const BONUS_LIMIT = 40;
export const GROUP_LIMIT = 20;

export const usePackageSchema = () => {
  const t = useTranslations("Packages.validation");

  const amount = z
    .string()
    .trim()
    .refine((v) => v === "" || AMOUNT.test(v), {
      message: t("amount_invalid"),
    });

  return z.object({
    // How it shows on the store
    groupId: z.string(),
    badge: z.enum([NONE, ...PACKAGE_BADGES]),
    image: z.object({ path: z.string(), url: z.string() }).nullable(),
    units: z
      .string()
      .trim()
      .refine((v) => v === "" || (AMOUNT.test(v) && toAmount(v) > 0), {
        message: t("units_invalid"),
      }),
    /** The free part, on top of units: 200 in 5549 + 200 UC */
    bonusUnits: z
      .string()
      .trim()
      .refine((v) => v === "" || (AMOUNT.test(v) && toAmount(v) > 0), {
        message: t("units_invalid"),
      }),
    bonusEn: z.string().trim().max(BONUS_LIMIT),
    bonusAr: z.string().trim().max(BONUS_LIMIT),
    nameEn: z
      .string()
      .trim()
      .min(1, { message: t("name_en_required") })
      .max(150),
    nameAr: z
      .string()
      .trim()
      .min(1, { message: t("name_ar_required") })
      .max(150),
    isActive: z.boolean(),
    /** Top-ups: the same account is topped up twice for one price */
    double: z.boolean(),
    /** One row per zone: the price before any discount; empty = not sold in that zone */
    prices: z.array(
      z
        .object({
          zoneId: z.string(),
          price: amount,
          discountType: z.enum([NONE, "FIXED", "PERCENT"]),
          discountValue: amount,
          /** Steam games: the margin the price keeps; empty = the price as typed */
          autoMarginPct: amount.refine((v) => v === "" || !AMOUNT.test(v) || toAmount(v) <= 90, {
            message: t("margin_too_big"),
          }),
        })
        .superRefine((v, ctx) => {
          if (v.autoMarginPct && !v.price)
            ctx.addIssue({ code: "custom", path: ["price"], message: t("price_required") });
          if (v.discountType === NONE || !AMOUNT.test(v.price || "0")) return;
          const issue = (path: string, message: string) =>
            ctx.addIssue({ code: "custom", path: [path], message });
          if (!v.price) return issue("price", t("price_required"));
          if (!v.discountValue) return issue("discountValue", t("discount_required"));
          if (!AMOUNT.test(v.discountValue)) return;
          const after = priceAfter(toAmount(v.price), v.discountType, toAmount(v.discountValue));
          if (after <= 0) issue("discountValue", t("discount_too_big"));
          else if (after >= toAmount(v.price)) issue("discountValue", t("discount_too_small"));
        }),
    ),
    offerIds: z.array(z.string()),
  });
};

export type PackageFields = z.infer<ReturnType<typeof usePackageSchema>>;

export const useGroupsSchema = () => {
  const t = useTranslations("Packages.validation");
  const name = z
    .string()
    .trim()
    .min(1, { message: t("group_name_required") })
    .max(60);
  return z.object({
    groups: z
      .array(
        z.object({
          id: z.string().optional(),
          nameEn: name,
          nameAr: name,
          image: z.object({ path: z.string(), url: z.string() }).nullable(),
          packageCount: z.number(),
        }),
      )
      .max(GROUP_LIMIT),
  });
};

export type GroupsFields = z.infer<ReturnType<typeof useGroupsSchema>>;

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();
const money = z.number().min(0).max(100_000_000);
/** A picture uploaded to the products folder */
const imagePath = uploadPath("products");

const packageBody = z.object({
  groupId: idField.nullable(),
  badge: z.enum(PACKAGE_BADGES).nullable(),
  imagePath: imagePath.nullable(),
  units: z.number().positive().max(1_000_000_000).nullable(),
  bonusUnits: z.number().positive().max(1_000_000_000).nullable(),
  bonusEn: z
    .string()
    .trim()
    .max(BONUS_LIMIT)
    .transform((v) => v || null),
  bonusAr: z
    .string()
    .trim()
    .max(BONUS_LIMIT)
    .transform((v) => v || null),
  nameEn: z.string().trim().min(1).max(150),
  nameAr: z.string().trim().min(1).max(150),
  isActive: z.boolean(),
  deliverTimes: z.number().int().min(1).max(2),
  prices: z
    .array(
      z
        .object({
          zoneId: idField,
          price: money,
          compareAtPrice: money.nullable(),
          discountType: z.enum(["FIXED", "PERCENT"]).nullable(),
          discountValue: money.nullable(),
          autoMarginPct: z.number().min(0).max(90).nullable(),
        })
        .strict(),
    )
    .max(100),
  offerIds: z.array(idField).max(30),
});

export const createPackageSchema = packageBody.extend({ productId: idField, linkId: idField }).strict();

export const updatePackageSchema = packageBody.extend({ productId: idField, packageId: idField }).strict();

export const saveGroupsSchema = z
  .object({
    productId: idField,
    groups: z
      .array(
        z
          .object({
            id: idField.optional(),
            nameEn: z.string().trim().min(1).max(60),
            nameAr: z.string().trim().min(1).max(60),
            imagePath: imagePath.nullable(),
          })
          .strict(),
      )
      .max(GROUP_LIMIT),
  })
  .strict();

export const packageIdSchema = z.object({ productId: idField, packageId: idField }).strict();

export const togglePackageSchema = packageIdSchema.extend({ isActive: z.boolean() }).strict();

export const addProductRegionSchema = z.object({ productId: idField, regionId: idField }).strict();

export const productRegionIdSchema = z.object({ productId: idField, linkId: idField }).strict();

export const toggleProductRegionSchema = productRegionIdSchema.extend({ isActive: z.boolean() }).strict();

export const sortPackagesSchema = productRegionIdSchema
  .extend({ ids: z.array(idField).min(1).max(500) })
  .strict();

export const searchOffersSchema = z
  .object({
    productId: idField,
    search: z.string().trim().min(1).max(100),
    regionCode: z.string().trim().max(10).optional(),
    inStock: z.boolean(),
  })
  .strict();

/** The picture of a region's packages that have none of their own; null removes it */
export const productRegionImageSchema = productRegionIdSchema
  .extend({ imagePath: imagePath.nullable() })
  .strict();
