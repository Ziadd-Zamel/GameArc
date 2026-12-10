import { useTranslations } from "next-intl";
import { z } from "zod";

// --- Low-balance alert (form) ---

export const useLowBalanceAlertSchema = () => {
  const t = useTranslations("Providers.validation");

  return z.object({
    // Empty turns the alert off
    amount: z
      .string()
      .trim()
      .refine(
        (v) =>
          v === "" ||
          (/^\d+(\.\d{1,4})?$/.test(v) && Number(v) <= 1_000_000_000),
        {
          message: t("alert_invalid"),
        },
      ),
  });
};

export type LowBalanceAlertFields = z.infer<
  ReturnType<typeof useLowBalanceAlertSchema>
>;

// --- Services (server): every action input is validated again on the server ---

export const providerActiveSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean(),
});

export const providerIdSchema = z.object({ id: z.uuid() }).strict();

export const lowBalanceAlertSchema = z
  .object({
    id: z.uuid(),
    lowBalanceAlert: z.number().nonnegative().max(1_000_000_000).nullable(),
  })
  .strict();
