import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { authMetadata, leaveIfSignedIn, safeNext } from "../_components/auth-page";
import AuthShell from "../_components/auth-shell";
import RegisterForm from "../_components/register-form";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/* /register: the sign-up form (details, then the SMS code when the store asks for one); link to log in. Never indexed. */
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return authMetadata(locale, "register");
}

export default async function RegisterPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const next = safeNext((await searchParams).next);
  await leaveIfSignedIn(locale, next);

  // Translation
  const t = await getTranslations("Store.auth");

  return (
    <AuthShell title={t("register.heading")} subtitle={t("register.subtitle")} tabs="register" next={next}>
      <RegisterForm next={next} />
    </AuthShell>
  );
}
