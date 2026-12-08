import { useTranslations } from "next-intl";
import { z } from "zod";

/** Same rule as the API: E.164, e.g. +966500000001 */
export const phoneRegex = /^\+[1-9]\d{7,14}$/;

// --- Edit customer (form) ---

export const useCustomerSchema = () => {
  const t = useTranslations("Customers.validation");

  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { message: t("name_required") })
      .max(100, { message: t("name_max") }),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, { message: t("email_required") })
      .email({ message: t("email_invalid") })
      .max(254),

    // The local number after the zone's dial code. Optional: an empty field removes the phone
    phone: z
      .string()
      .trim()
      .refine((value) => value === "" || /^0?\d{6,15}$/.test(value), {
        message: t("phone_invalid"),
      }),

    isActive: z.boolean(),
  });
};

export type CustomerFields = z.infer<ReturnType<typeof useCustomerSchema>>;

// --- Services (server): every action input is validated again on the server ---

const idField = z.uuid();

export const customerIdSchema = z.object({ id: idField }).strict();

export const customerStatusSchema = z
  .object({ id: idField, isActive: z.boolean() })
  .strict();

export const updateCustomerSchema = z
  .object({
    id: idField,
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().email().max(254),
    phone: z.string().trim().regex(phoneRegex).nullable(),
    isActive: z.boolean(),
  })
  .strict();

export type UpdateCustomerPayload = z.infer<typeof updateCustomerSchema>;
