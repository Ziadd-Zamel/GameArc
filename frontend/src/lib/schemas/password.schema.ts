import { useTranslations } from "next-intl";
import { z } from "zod";

// --- Change my password (form) ---

export const useChangePasswordSchema = () => {
  const t = useTranslations("ChangePassword.errors");

  return z
    .object({
      currentPassword: z
        .string()
        .min(1, { message: t("current_required") })
        .max(128),
      newPassword: z
        .string()
        .min(8, { message: t("min") })
        .max(128, { message: t("max") }),
      confirmPassword: z.string(),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
      path: ["confirmPassword"],
      message: t("mismatch"),
    })
    .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: t("same") });
};

export type ChangePasswordFields = z.infer<ReturnType<typeof useChangePasswordSchema>>;

// --- Service (server) ---

/** Same rule as the API */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(8).max(128),
  })
  .strict();
