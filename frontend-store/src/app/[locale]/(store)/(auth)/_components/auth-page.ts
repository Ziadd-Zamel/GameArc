import "server-only"

import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { redirect } from "@/i18n/navigation"
import { hasSession } from "@/lib/auth/session"

/*
 * Helpers shared by the sign-in pages:
 *  - safeNext: the page to return to after signing in (?next=), only a path inside the store (never another site).
 *  - authMetadata: the page title; sign-in pages are never indexed.
 *  - leaveIfSignedIn: a signed-in customer opening login, register or forgot password goes back where they were going.
 */
export function safeNext(next: string | string[] | undefined) {
  const value = Array.isArray(next) ? next[0] : next
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : null
}

export async function authMetadata(locale: string, key: "login" | "register" | "forgot" | "reset"): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Store.auth" })
  return { title: { absolute: `${t(`${key}.title`)} · GameArc` }, robots: { index: false, follow: false } }
}

export async function leaveIfSignedIn(locale: string, next: string | null) {
  if (await hasSession()) redirect({ href: next ?? "/", locale })
}
