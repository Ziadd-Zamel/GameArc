import { useTranslations } from "next-intl";
import { z } from "zod";

const MONEY = /^\d{1,7}(\.\d{1,2})?$/;
const WHOLE = /^[1-9]\d{0,5}$/;
const CODE = /^[A-Z0-9_-]{3,30}$/;

// --- Forms ---

/** How much comes off: shared by coupons and the first-purchase discount */
const useDiscountRule = () => {
  const t = useTranslations("Discounts.validation");
  const optionalMoney = z
    .string()
    .trim()
    .refine((v) => v === "" || (MONEY.test(v) && Number(v) > 0), { message: t("amount") });
  return {
    t,
    optionalMoney,
    fields: {
      type: z.enum(["FIXED", "PERCENT"]),
      value: z
        .string()
        .trim()
        .refine((v) => MONEY.test(v) && Number(v) > 0, { message: t("amount") }),
      /** PERCENT: the most it takes off */
      maxDiscount: optionalMoney,
      minOrder: optionalMoney,
    },
    percent: (v: { type: DiscountType; value: string }, ctx: z.RefinementCtx) => {
      if (v.type === "PERCENT" && Number(v.value) > 100)
        ctx.addIssue({ code: "custom", path: ["value"], message: t("percent") });
    },
  };
};

export const useCouponSchema = () => {
  const { t, fields, percent } = useDiscountRule();
  const uses = z
    .string()
    .trim()
    .refine((v) => v === "" || WHOLE.test(v), { message: t("uses") });
  return z
    .object({
      ...fields,
      code: z
        .string()
        .trim()
        .refine((v) => CODE.test(v), { message: t("code") }),
      /** Days (yyyy-MM-dd): from the start of the first to the end of the last */
      startsOn: z.string().nullable(),
      endsOn: z.string().nullable(),
      maxUses: uses,
      maxUsesPerUser: uses,
      targets: z.array(
        z.object({
          id: z.string(),
          type: z.enum(["CATEGORY", "PRODUCT", "PACKAGE"]),
          nameEn: z.string(),
          nameAr: z.string(),
        }),
      ),
      isActive: z.boolean(),
    })
    .superRefine((v, ctx) => {
      percent(v, ctx);
      if (v.startsOn && v.endsOn && v.endsOn < v.startsOn)
        ctx.addIssue({ code: "custom", path: ["endsOn"], message: t("end_before_start") });
    });
};
export type CouponFields = z.output<ReturnType<typeof useCouponSchema>>;

export const useFirstPurchaseSchema = () => {
  const { fields, percent } = useDiscountRule();
  return z.object({ ...fields, enabled: z.boolean(), topupsOnly: z.boolean() }).superRefine(percent);
};
export type FirstPurchaseFields = z.output<ReturnType<typeof useFirstPurchaseSchema>>;

// --- Services ---

const money = z.number().positive().max(100_000_000);
const uses = z.number().int().min(1).max(1_000_000).nullable();
const ids = z.array(z.uuid()).max(200);

export const createCouponSchema = z
  .object({
    code: z.string().regex(CODE),
    type: z.enum(["FIXED", "PERCENT"]),
    value: money,
    maxDiscount: money.nullable(),
    minOrder: money.nullable(),
    startsAt: z.iso.datetime().nullable(),
    endsAt: z.iso.datetime().nullable(),
    maxUses: uses,
    maxUsesPerUser: uses,
    categoryIds: ids,
    productIds: ids,
    packageIds: ids,
    isActive: z.boolean(),
  })
  .strict();
export type CouponBody = z.input<typeof createCouponSchema>;

export const updateCouponSchema = createCouponSchema.partial().extend({ id: z.uuid() }).strict();
export const couponIdSchema = z.object({ id: z.uuid() }).strict();
export const couponTargetsSchema = z.object({ search: z.string().trim().min(1).max(100) }).strict();

export const firstPurchaseSchema = z
  .object({
    firstPurchaseEnabled: z.boolean(),
    firstPurchaseType: z.enum(["FIXED", "PERCENT"]),
    firstPurchaseValue: money,
    firstPurchaseMaxDiscount: money.nullable(),
    firstPurchaseMinOrder: z.number().min(0).max(100_000_000),
    firstPurchaseTopupsOnly: z.boolean(),
  })
  .strict();
