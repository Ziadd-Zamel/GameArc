"use client";

import { useTranslations } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { Link } from "@/i18n/navigation";

/*
 * Phones: the account in the PhoneBar.
 *  - Signed out: a small white "Log in" pill (the full "Log in / Sign up" does not fit beside the logo on a phone).
 *  - Signed in: the customer's initial in a lime circle, linking to the account.
 */
export default function PhoneAccount() {
  const t = useTranslations("Store.header");
  const user = useSession().data;
  const initial = user?.name?.trim().charAt(0) || user?.email?.charAt(0)?.toUpperCase();

  if (user) {
    return (
      <Link
        href="/account"
        aria-label={t("account")}
        className="flex size-8 flex-none items-center justify-center rounded-full bg-lime text-[14px] font-bold text-navy no-underline outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <span aria-hidden>{initial}</span>
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex h-8 flex-none items-center rounded-full bg-white px-3 text-[12px] font-bold whitespace-nowrap text-navy no-underline outline-none transition-colors hover:bg-[#e8edf4] focus-visible:ring-2 focus-visible:ring-lime min-[360px]:px-3.5"
    >
      {t("loginShort")}
    </Link>
  );
}
