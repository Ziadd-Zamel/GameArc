import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import SessionBoundary from "@/components/features/auth/session-boundary";
import { getPublicSettings } from "@/lib/api/settings.api";
import { getAccessToken } from "@/lib/auth/session";
import { storeContact } from "@/lib/store-contact";

import AccountView from "./_components/account-view";

// Made on every visit: it reads the request (see generateStaticParams in the [locale] layout)
export const dynamic = "force-dynamic";

/* /account: my orders, my details and security (?tab=, ?status=). Signed out → log in and come back. Never indexed. */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Store.account" });
  return { title: { absolute: t("metaTitle") }, robots: { index: false, follow: false } };
}

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  // No session cookie at all: straight to log in (an ended session is handled in the page itself)
  if (!(await getAccessToken())) redirect({ href: `/login?next=${encodeURIComponent("/account")}`, locale });
  const settings = await getPublicSettings();
  const whatsapp = storeContact(settings.ok ? settings.data : null).whatsapp;
  return (
    <SessionBoundary>
      <AccountView whatsapp={whatsapp?.href ?? null} />
    </SessionBoundary>
  );
}
