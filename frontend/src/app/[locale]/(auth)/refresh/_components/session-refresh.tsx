"use client";

import { useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { ImSpinner2 } from "react-icons/im";
import { DASHBOARD_LOGIN_PATH, DASHBOARD_PATH, STORE_LOGIN_PATH } from "@/config/routes";
import { safeCallback } from "@/lib/utils/safe-callback";

/**
 * Loading the session runs the NextAuth jwt callback, which renews the access token and writes the
 * cookie. Then it goes back to the page the admin asked for, or to login if the session is over.
 */
export default function SessionRefresh() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const done = useRef(false);

  useEffect(() => {
    if (status === "loading" || done.current) return;
    done.current = true;

    const callback = safeCallback(searchParams.get("callbackUrl"), locale);
    if (status === "authenticated" && !session?.error) {
      window.location.replace(callback);
    } else {
      // Staff go back to the dashboard login, customers to the store's
      const login = callback.startsWith(`/${locale}${DASHBOARD_PATH}`) ? DASHBOARD_LOGIN_PATH : STORE_LOGIN_PATH;
      void signOut({ callbackUrl: `/${locale}${login}?expired=1` });
    }
  }, [status, session?.error, searchParams, locale]);

  return (
    <p role="status" className="flex items-center gap-2 text-sm text-weak">
      <ImSpinner2 className="size-4 animate-spin" />
      {t("refreshing")}
    </p>
  );
}
