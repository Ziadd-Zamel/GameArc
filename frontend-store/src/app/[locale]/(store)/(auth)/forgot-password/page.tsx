import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";

import { authMetadata, leaveIfSignedIn } from "../_components/auth-page";
import AuthShell from "../_components/auth-shell";
import ForgotForm from "../_components/forgot-form";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/* /forgot-password: the email for a reset link, then "check your email". Never indexed. */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return authMetadata(locale, "forgot");
}

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await leaveIfSignedIn(locale, null);

  // Translation
  const t = await getTranslations("Store.auth");

  return (
    <AuthShell
      title={t("forgot.title")}
      subtitle={t("forgot.subtitle")}
      footer={
        <p>
          {t("forgot.remembered")}{" "}
          <Link href="/login" className="font-bold text-accent-text no-underline hover:underline">
            {t("register.toLogin")}
          </Link>
        </p>
      }
    >
      <ForgotForm />
    </AuthShell>
  );
}
