"use client";

import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import type {
  ForgotPasswordInput,
  LoginInput,
  RecoverAccountInput,
  RegisterInput,
  ResetPasswordInput,
  SendEmailCodeInput,
  SendRecoveryCodeInput,
  SendRegisterOtpInput,
  VerifyEmailInput,
} from "@/lib/schemas/auth.schema";
import {
  forgotPasswordService,
  getSessionService,
  loginService,
  logoutAllService,
  logoutService,
  recoverAccountService,
  registerService,
  resetPasswordService,
  sendEmailCodeService,
  sendRecoveryCodeService,
  sendRegisterOtpService,
  verifyEmailService,
} from "@/lib/services/auth.service";
import { clearDraft } from "@/lib/purchase/draft";
import { callAction } from "@/lib/utils/call-action";

/**
 * The customer's session in the browser. `useSession().data` is the customer, null when signed out, undefined
 * while loading. Signing in or out updates it everywhere at once; orders are dropped on sign-out.
 */

export function useSession() {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: async () => {
      const user = await callAction(getSessionService, undefined);
      // The session ended on the server (logout elsewhere, expiry): drop the last customer's orders and gift codes.
      // Never for a guest: it would drop the checkout's price on its way, and the button would wait for it forever
      if (!user && qc.getQueryData(queryKeys.session)) qc.removeQueries({ queryKey: queryKeys.orders.all });
      return user;
    },
    staleTime: 5 * 60_000,
  });
}

/**
 * The customer for the header and tab bar, which are cached with the page: undefined until the browser knows, and
 * always undefined while the server's HTML is taken over. Meanwhile show both states with `signed-in:` classes.
 */
export function useShopper() {
  const { data } = useSession();
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return ready ? data : undefined;
}

/** Stores the signed-in customer and refreshes everything that depends on who is signed in */
function useSignedIn() {
  const qc = useQueryClient();
  return (user: Customer) => {
    qc.setQueryData(queryKeys.session, user);
    // Another customer may have used this tab: never show their orders, even for a moment
    qc.removeQueries({ queryKey: queryKeys.orders.all });
  };
}

/** Forgets the customer. The unfinished order goes too, unless the same person is about to sign in again */
function useSignedOut({ keepDraft = false } = {}) {
  const qc = useQueryClient();
  return () => {
    qc.setQueryData(queryKeys.session, null);
    qc.removeQueries({ queryKey: queryKeys.orders.all });
    if (keepDraft) return;
    // A shared device: the next person must not see this customer's Player ID at checkout
    clearDraft();
  };
}

export function useLogin() {
  const signedIn = useSignedIn();
  return useMutation({
    mutationFn: (input: LoginInput) => callAction(loginService, input),
    onSuccess: signedIn,
  });
}

/** Sign-up step 1. When the answer says otpRequired, ask for the SMS code, then useRegister with `otp` */
export function useSendRegisterOtp() {
  return useMutation({
    mutationFn: (input: SendRegisterOtpInput) => callAction(sendRegisterOtpService, input),
  });
}

/** Sign-up step 2: creates the account and signs in. error.code ACCOUNT_EXISTS: offer to log in */
export function useRegister() {
  const signedIn = useSignedIn();
  return useMutation({
    mutationFn: (input: RegisterInput) => callAction(registerService, input),
    onSuccess: signedIn,
  });
}

/** Logs this device out. The browser forgets the customer even if the API couldn't be reached */
export function useLogout() {
  const signedOut = useSignedOut();
  return useMutation({ mutationFn: () => callAction(logoutService, undefined), onSettled: signedOut });
}

export function useLogoutAll() {
  const signedOut = useSignedOut();
  return useMutation({ mutationFn: () => callAction(logoutAllService, undefined), onSuccess: signedOut });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => callAction(forgotPasswordService, input),
  });
}

/** After a reset every session ends: send the customer to log in, then back to the order they left */
export function useResetPassword() {
  const signedOut = useSignedOut({ keepDraft: true });
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => callAction(resetPasswordService, input),
    onSuccess: signedOut,
  });
}

/** Wait `resendInSeconds` from the answer before offering to send again */
export function useSendEmailCode() {
  return useMutation({ mutationFn: (input: SendEmailCodeInput) => callAction(sendEmailCodeService, input) });
}

export function useVerifyEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VerifyEmailInput) => callAction(verifyEmailService, input),
    onSuccess: (user) => qc.setQueryData(queryKeys.session, user),
  });
}

export function useSendRecoveryCode() {
  return useMutation({
    mutationFn: (input: SendRecoveryCodeInput) => callAction(sendRecoveryCodeService, input),
  });
}

/** The recovery code and a new password: the customer is signed in */
export function useRecoverAccount() {
  const signedIn = useSignedIn();
  return useMutation({
    mutationFn: (input: RecoverAccountInput) => callAction(recoverAccountService, input),
    onSuccess: signedIn,
  });
}
