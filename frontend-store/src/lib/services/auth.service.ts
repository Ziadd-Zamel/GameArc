"use server";

import { endSession, getRefreshToken, hasSession, rememberShopper, saveSession } from "@/lib/auth/session";
import { api } from "@/lib/connection/api-client";
import { noInput, storeAction } from "@/lib/connection/store-action";
import {
  forgotPasswordSchema,
  loginSchema,
  recoverAccountSchema,
  registerSchema,
  resetPasswordSchema,
  sendEmailCodeSchema,
  sendRecoveryCodeSchema,
  sendRegisterOtpSchema,
  verifyEmailSchema,
} from "@/lib/schemas/auth.schema";

/**
 * Sign-up, sign-in and account recovery. Tokens never leave the server: answers that carry tokens are stored as
 * httpOnly cookies here, and only the customer is returned to the browser.
 */

/** Saves the session of an auth answer and returns the customer */
async function signedIn(res: ApiResult<AuthAnswer>): Promise<ApiResult<Customer>> {
  if (!res.ok) return res;
  await saveSession(res.data);
  await rememberShopper(res.data.user);
  return { ok: true, status: res.status, data: res.data.user };
}

/** Sign-up step 1: checks the details and texts a code when the store asks for one (otpRequired) */
export const sendRegisterOtpService = storeAction(sendRegisterOtpSchema, (data) =>
  api.post<RegisterOtpSent>("/auth/register/send-otp", { json: data }),
);

/** Sign-up step 2: creates the account and signs in. 409 ACCOUNT_EXISTS when the email or phone has an account */
export const registerService = storeAction(registerSchema, async (data) =>
  signedIn(await api.post<AuthAnswer>("/auth/register", { json: data })),
);

/** Wrong email or password: 401 (the same answer either way, so accounts can't be discovered) */
export const loginService = storeAction(loginSchema, async (data) =>
  signedIn(await api.post<AuthAnswer>("/auth/login", { json: data })),
);

/** Logs this device out. The cookies are removed even when the API can't be reached */
export const logoutService = storeAction(noInput, async () => {
  const refreshToken = await getRefreshToken();
  if (refreshToken) await api.post("/auth/logout", { json: { refreshToken } });
  await endSession();
  return { ok: true, status: 204, data: undefined };
});

/** Logs out every device of the account */
export const logoutAllService = storeAction(
  noInput,
  async (_input, ctx) => {
    const res = await api.post("/auth/logout-all", { ...ctx.auth });
    if (res.ok) await endSession();
    return res;
  },
  { auth: "required" },
);

/** Emails a reset link. Always succeeds (204) whether the account exists or not */
export const forgotPasswordService = storeAction(forgotPasswordSchema, (data) =>
  api.post("/auth/forgot-password", { json: data }),
);

/** Sets the new password from the emailed link. Every session ends, this one too: the customer logs in again */
export const resetPasswordService = storeAction(resetPasswordSchema, async (data) => {
  const res = await api.post("/auth/reset-password", { json: data });
  if (res.ok && (await hasSession())) await endSession();
  return res;
});

/** Emails a 6-digit code to verify the signed-in account's email (one every resendInSeconds) */
export const sendEmailCodeService = storeAction(
  sendEmailCodeSchema,
  (data, ctx) => api.post<EmailCodeSent>("/auth/email/send-code", { json: data, ...ctx.auth }),
  { auth: "required" },
);

/** Verifies the email with the code. Other sessions of the account end; this one stays */
export const verifyEmailService = storeAction(
  verifyEmailSchema,
  async (data, ctx) => {
    const res = await api.post<{ user: Customer }>("/auth/email/verify", { json: data, ...ctx.auth });
    return res.ok ? { ok: true, status: res.status, data: res.data.user } : res;
  },
  { auth: "required" },
);

/** Emails an account recovery code. Always succeeds (204) whether the account exists or not */
export const sendRecoveryCodeService = storeAction(sendRecoveryCodeSchema, (data) =>
  api.post("/auth/recover/send-code", { json: data }),
);

/** The recovery code and a new password: the email's owner takes the account and is signed in */
export const recoverAccountService = storeAction(recoverAccountSchema, async (data) =>
  signedIn(await api.post<AuthAnswer>("/auth/recover/verify", { json: data })),
);

/**
 * The signed-in customer, or null when signed out. Never fails for a missing or ended session (that is just
 * "signed out"); other failures (network) come back as failures so the UI doesn't log someone out by mistake.
 */
export const getSessionService = storeAction(
  noInput,
  async (_input, ctx): Promise<ApiResult<Customer | null>> => {
    const res = (await hasSession()) ? await api.get<Customer>("/users/me", { ...ctx.auth }) : null;
    if (!res || (!res.ok && res.status === 401)) {
      await rememberShopper(null);
      return { ok: true, status: 200, data: null };
    }
    if (res.ok) await rememberShopper(res.data);
    return res;
  },
  { auth: "optional" },
);
