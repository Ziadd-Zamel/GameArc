import { z } from 'zod';
import { egyptMobileField, emailField, passwordField } from '../../utils/validators';

/** A new customer: all required. Egyptian mobiles only (the store sells in Egypt) */
export const registerFields = {
  name: z.string().trim().min(2).max(100),
  email: emailField,
  phone: egyptMobileField,
  password: passwordField,
};

/** A 6-digit code (the SMS code, the sign-up email code) */
export const otpField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'The code is 6 digits');

// .strict() rejects unknown fields (blocks mass assignment, e.g. sending "role": "ADMIN")
/**
 * Step 1: checks the details, emails the sign-up code and, when the store asks for it, texts a code too. Nothing is
 * saved but the codes. locale: the language of the email
 */
export const sendRegisterOtpBody = z
  .object({ ...registerFields, locale: z.enum(['ar', 'en']).default('ar') })
  .strict();

/**
 * Step 2: the same details, the emailed code (emailCode, always) and the SMS code when the store asks for it
 * (requirePhoneOtp). Creates the account with the email verified and signs in (tokens in the answer)
 */
export const registerBody = z
  .object({ ...registerFields, emailCode: otpField, otp: otpField.optional() })
  .strict();

export const loginBody = z
  .object({
    email: emailField,
    password: z.string().min(1).max(128),
  })
  .strict();

const tokenField = z.string().min(1).max(200);

export const refreshTokenBody = z.object({ refreshToken: tokenField }).strict();
/** The store's language: the email is written in it and its link opens the page in it */
export const localeField = z.enum(['ar', 'en']).default('ar');
export type Locale = z.infer<typeof localeField>;

export const forgotPasswordBody = z.object({ email: emailField, locale: localeField }).strict();
export const resetPasswordBody = z.object({ token: tokenField, password: passwordField }).strict();

/** The 6-digit code from the email */
export const emailCodeField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'The code is 6 digits');

export const sendEmailCodeBody = z.object({ locale: localeField }).strict();
export const verifyEmailBody = z.object({ code: emailCodeField }).strict();
export const sendRecoveryCodeBody = z.object({ email: emailField, locale: localeField }).strict();
/** The code from the email and the new password: the account becomes the email owner's, signed in at once */
export const recoverAccountBody = z
  .object({ email: emailField, code: emailCodeField, password: passwordField })
  .strict();

export type SendRegisterOtpBody = z.infer<typeof sendRegisterOtpBody>;
export type RegisterBody = z.infer<typeof registerBody>;
export type LoginBody = z.infer<typeof loginBody>;
