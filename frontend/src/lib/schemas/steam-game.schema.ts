import { useTranslations } from "next-intl";
import { z } from "zod";
import { NONE } from "./product-package.schema";

/** A typed number: 12, 12.5 or 12,5 */
const NUMBER = /^\d{1,6}([.,]\d{1,2})?$/;

/** Its value, or null while it is empty or not a number */
export const toPercent = (v: string) => (NUMBER.test(v.trim()) ? Number(v.trim().replace(",", ".")) : null);

const isMargin = (v: string) => (toPercent(v) ?? 100) <= 90;

// --- Add a game (form) ---

export const useAddSteamGameSchema = () => {
  const t = useTranslations("SteamGames");
  return z.object({
    marginPct: z.string().refine(isMargin, { message: t("margin_invalid") }),
    packageIds: z.array(z.number()).min(1, { message: t("editions_required") }),
  });
};

export type AddSteamGameFields = z.infer<ReturnType<typeof useAddSteamGameSchema>>;

// --- The editions of an added game (form) ---

export const useSteamEditionsSchema = () => {
  const t = useTranslations("SteamGames");
  return z.object({
    editions: z.array(
      z
        .object({
          id: z.string(),
          isActive: z.boolean(),
          marginPct: z.string().refine(isMargin, { message: t("margin_invalid") }),
          discountType: z.enum([NONE, "PERCENT", "FIXED"]),
          discountValue: z.string(),
        })
        .superRefine((v, ctx) => {
          if (v.discountType === NONE) return;
          const value = toPercent(v.discountValue);
          if (!value || (v.discountType === "PERCENT" ? value >= 100 : value > 100_000))
            ctx.addIssue({ code: "custom", path: ["discountValue"], message: t("discount_invalid") });
        }),
    ),
  });
};

export type SteamEditionsFields = z.infer<ReturnType<typeof useSteamEditionsSchema>>;

// --- Services (server) ---

export const addSteamGameSchema = z
  .object({
    appId: z.number().int().positive(),
    packageIds: z.array(z.number().int().positive()).min(1).max(20),
    marginPct: z.number().min(0).max(90),
  })
  .strict();

export const refreshSteamGamesSchema = z.object({}).strict();

export const saveSteamEditionsSchema = z
  .object({
    id: z.uuid(),
    editions: z
      .array(
        z
          .object({
            id: z.uuid(),
            isActive: z.boolean(),
            marginPct: z.number().min(0).max(90),
            discount: z
              .object({ type: z.enum(["FIXED", "PERCENT"]), value: z.number().positive().max(100_000) })
              .strict()
              .nullable(),
          })
          .strict(),
      )
      .min(1)
      .max(50),
  })
  .strict();

export const addSteamEditionsSchema = addSteamGameSchema
  .omit({ appId: true })
  .extend({ id: z.uuid() })
  .strict();
