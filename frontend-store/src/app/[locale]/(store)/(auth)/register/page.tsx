import type { Metadata } from "next"
import { UserRoundPlusIcon } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { authMetadata, leaveIfSignedIn, safeNext } from "../_components/auth-page"
import AuthShell from "../_components/auth-shell"
import RegisterForm from "../_components/register-form"

/* /register: the sign-up form (details, then the SMS code when the store asks for one); link to log in. Never indexed. */
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  return authMetadata(locale, "register")
}

export default async function RegisterPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const next = safeNext((await searchParams).next)
  await leaveIfSignedIn(locale, next)

  // Translation
  const t = await getTranslations("Store.auth")

  return (
    <AuthShell icon={<UserRoundPlusIcon aria-hidden />} title={t("register.heading")} subtitle={t("register.subtitle")} tabs="register" next={next}>
      <RegisterForm next={next} />
    </AuthShell>
  )
}
