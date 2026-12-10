"use client";

import { signOut, useSession } from "next-auth/react";
import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";
import { DASHBOARD_LOGIN_PATH } from "@/config/routes";

/** Signs the admin out when the API refresh token has expired or was revoked (blocked, role changed). */
export default function SessionGuard() {
  const { data: session } = useSession();
  const locale = useLocale();
  const leaving = useRef(false);

  useEffect(() => {
    if (session?.error !== "RefreshAccessTokenError" || leaving.current) return;
    leaving.current = true;
    void signOut({ callbackUrl: `/${locale}${DASHBOARD_LOGIN_PATH}?expired=1` });
  }, [session?.error, locale]);

  return null;
}
