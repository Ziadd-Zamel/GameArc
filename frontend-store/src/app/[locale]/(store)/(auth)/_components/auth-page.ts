import "server-only";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { getMe } from "@/lib/api/user.api";
import { getAccessToken } from "@/lib/auth/session";
import { needsRenewal } from "@/lib/auth/tokens";
import catchError from "@/lib/utils/catch-error";

/*
 * Helpers shared by the sign-in pages:
 *  - safeNext: the page to return to after signing in (?next=), only a path inside the store (never another site).
 *    Browsers drop tabs and line breaks and read \ as /, so those are refused anywhere in it.
 *  - authMetadata: the page title; sign-in pages are never indexed.
 *  - leaveIfSignedIn: a signed-in customer opening login, register or forgot password goes back where they were going.
 *    Only when the API still knows the session: a token can outlive it (logged out everywhere, blocked), and those
 *    dead cookies must never lock the customer out of signing in again.
 */
export function safeNext(next: string | string[] | undefined) {
  const value = Array.isArray(next) ? next[0] : next;
  return value && /^\/(?!\/)[^\\\t\r\n]*$/.test(value) ? value : null;
}

export async function authMetadata(
  locale: string,
  key: "login" | "register" | "forgot" | "reset",
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Store.auth" });
  return { title: { absolute: `${t(`${key}.title`)} · GameArc` }, robots: { index: false, follow: false } };
}

export async function leaveIfSignedIn(locale: string, next: string | null) {
  const token = await getAccessToken();
  if (!token || needsRenewal(token)) return;
  const [user] = await catchError(() => getMe());
  if (user) redirect({ href: next ?? "/", locale });
}
