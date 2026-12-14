import { z } from "zod";

/**
 * Field rules copied from the backend (backend/src/utils/validators.ts), so a form can check what the API will
 * check before sending. The API stays the authority: it validates everything again.
 */

export const emailField = z.string().trim().toLowerCase().email().max(254);

export const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

/**
 * An Egyptian mobile (010, 011, 012, 015) typed any usual way: 01012345678, 1012345678, +201012345678 or
 * 00201012345678, spaces and dashes allowed. Comes out as +201012345678, exactly as the backend normalises it.
 */
export const egyptMobileField = z
  .string()
  .trim()
  .max(20)
  .transform((v) => {
    let d = v.replace(/[\s-]/g, "").replace(/^\+/, "").replace(/^00/, "");
    if (d.startsWith("20") && d.length === 12) d = d.slice(2);
    if (d.startsWith("0")) d = d.slice(1);
    return `+20${d}`;
  })
  .refine((v) => /^\+201[0125]\d{8}$/.test(v), "Enter an Egyptian mobile number, e.g. 01012345678");

/** The 6-digit code from an SMS or an email */
export const sixDigitCode = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "The code is 6 digits");

export const localeField = z.enum(["ar", "en"]).default("ar");

export const uuidField = z.string().uuid();

export const idSchema = z.object({ id: uuidField }).strict();

export const pageQuery = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
};
