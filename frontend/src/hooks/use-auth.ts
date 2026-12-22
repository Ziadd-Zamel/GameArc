"use client";

import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import type { LoginFields } from "@/lib/schemas/auth.schema";
import { DASHBOARD_LOGIN_PATH, DASHBOARD_PATH } from "@/config/routes";
import { changePasswordService } from "@/lib/services/account.service";
import { callAction } from "@/lib/utils/call-action";
import { safeCallback } from "@/lib/utils/safe-callback";

export function useAdminLogin() {
  const locale = useLocale();
  const searchParams = useSearchParams();

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: async (values: LoginFields) => {
      const result = await signIn("admin-login", {
        ...values,
        redirect: false,
      });
      // result.error is the message the backend returned (see authorize in src/auth.ts)
      if (!result?.ok) throw new Error(result?.error ?? "Login failed");
    },

    onSuccess: () => {
      // Full navigation so the server layout picks up the new session cookie
      window.location.assign(safeCallback(searchParams.get("callbackUrl"), locale, DASHBOARD_PATH));
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    adminLogin: mutate,
    // Stay busy while the page navigates away
    isPending: isPending || isSuccess,
  };
}

/** Signs out of NextAuth; its signOut event revokes the refresh token on the API (logoutService). */
export function useLogout() {
  const locale = useLocale();

  const { mutate, isPending } = useMutation({
    mutationFn: () => signOut({ callbackUrl: `/${locale}${DASHBOARD_LOGIN_PATH}` }),
  });

  return { logout: () => mutate(), isPending };
}

/** Changes the admin's own password. The API then ends every session, so the admin signs in again with the new one. */
export function useChangePassword() {
  const locale = useLocale();
  const t = useTranslations("ChangePassword");

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (values: { currentPassword: string; newPassword: string }) =>
      callAction(changePasswordService, values),

    onSuccess: () => {
      toast.success(t("changed"));
      void signOut({ callbackUrl: `/${locale}${DASHBOARD_LOGIN_PATH}` });
    },

    onError: (error: Error) => {
      toast.error(
        error.message === "Current password is incorrect" ? t("errors.current_wrong") : error.message,
      );
    },
  });

  // Stay busy while the page navigates away
  return { changePassword: mutate, isPending: isPending || isSuccess };
}
