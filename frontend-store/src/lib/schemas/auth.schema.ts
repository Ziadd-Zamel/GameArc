import { z } from "zod";
import { egyptMobileField, emailField, localeField, passwordField, sixDigitCode } from "./shared.schema";

/** Mirrors backend/src/modules/auth/auth.schema.ts */

export const registerFields = {
  name: z.string().trim().min(2).max(100),
  email: emailField,
  phone: egyptMobileField,
  password: passwordField,
};

export const sendRegisterOtpSchema = z.object({ ...registerFields, locale: localeField }).strict();

export const registerSchema = z
  .object({ ...registerFields, emailCode: sixDigitCode, otp: sixDigitCode.optional() })
  .strict();

export const loginSchema = z.object({ email: emailField, password: z.string().min(1).max(128) }).strict();

export const forgotPasswordSchema = z.object({ email: emailField, locale: localeField }).strict();

export const resetPasswordSchema = z
  .object({ token: z.string().min(1).max(200), password: passwordField })
  .strict();

export const sendEmailCodeSchema = z.object({ locale: localeField }).strict();

export const verifyEmailSchema = z.object({ code: sixDigitCode }).strict();

export const sendRecoveryCodeSchema = z.object({ email: emailField, locale: localeField }).strict();

export const recoverAccountSchema = z
  .object({ email: emailField, code: sixDigitCode, password: passwordField })
  .strict();

export type SendRegisterOtpInput = z.input<typeof sendRegisterOtpSchema>;
export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
export type SendEmailCodeInput = z.input<typeof sendEmailCodeSchema>;
export type VerifyEmailInput = z.input<typeof verifyEmailSchema>;
export type SendRecoveryCodeInput = z.input<typeof sendRecoveryCodeSchema>;
export type RecoverAccountInput = z.input<typeof recoverAccountSchema>;
