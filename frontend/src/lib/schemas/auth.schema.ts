import { useTranslations } from "next-intl";
import { z } from "zod";

// --- Login ---

export const useLoginSchema = () => {
  const t = useTranslations("Auth.errors");

  return z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, { message: t("email_required") })
      .email({ message: t("email_invalid") })
      .max(254),

    password: z
      .string()
      .min(1, { message: t("password_required") })
      .max(128),
  });
};

export type LoginFields = z.infer<ReturnType<typeof useLoginSchema>>;
