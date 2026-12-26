import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { authMetadata, leaveIfSignedIn, safeNext } from "../_components/auth-page";
import AuthShell from "../_components/auth-shell";
import LoginForm from "../_components/login-form";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/* /login: email and password; links to register (keeping ?next=) and forgot password. Never indexed. */
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return authMetadata(locale, "login");
}

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const next = safeNext((await searchParams).next);
  await leaveIfSignedIn(locale, next);

  // Translation
  const t = await getTranslations("Store.auth");

  return (
    <AuthShell title={t("login.heading")} subtitle={t("login.subtitle")} tabs="login" next={next}>
      <LoginForm next={next} />
    </AuthShell>
  );
}
