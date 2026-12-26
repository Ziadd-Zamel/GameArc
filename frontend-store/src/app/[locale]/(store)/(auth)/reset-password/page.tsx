import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { authMetadata } from "../_components/auth-page";
import AuthShell from "../_components/auth-shell";
import ResetForm from "../_components/reset-form";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/*
 * /reset-password?token=: the page the reset email links to (the API builds `${APP_URL}/${locale}/reset-password?token=`).
 * Open to signed-in customers too (the reset ends every session anyway). Never indexed.
 */
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return authMetadata(locale, "reset");
}

export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const raw = (await searchParams).token;
  const token = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 200) || null;

  // Translation
  const t = await getTranslations("Store.auth");

  return (
    <AuthShell title={t("reset.title")} subtitle={t("reset.subtitle")}>
      <ResetForm token={token} />
    </AuthShell>
  );
}
