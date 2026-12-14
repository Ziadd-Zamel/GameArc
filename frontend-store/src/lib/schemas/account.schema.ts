import { z } from "zod";
import { egyptMobileField, passwordField, uuidField } from "./shared.schema";

/** Mirrors backend/src/modules/users/users.schema.ts (updateMeBody, changePasswordBody) */

export const updateMeSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    /** A new number is unverified until checked */
    phone: egyptMobileField,
    /** One of getStoreAvatars(), or null for none */
    avatarId: uuidField.nullable(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Provide at least one field");

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1).max(128), newPassword: passwordField })
  .strict();

export type UpdateMeInput = z.input<typeof updateMeSchema>;
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;
