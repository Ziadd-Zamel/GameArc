"use client";

import { UserRound } from "lucide-react";
import { useTranslations } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { Link } from "@/i18n/navigation";

import LanguageSwitch from "./language-switch";
import ThemeSwitch from "./theme-switch";

/*
 * The navy bar's actions from md (phones have their own PhoneBar and keep all of this in the menu drawer):
 * one rounded control holding language and light/dark, then the white "Log in / Sign up" pill, which becomes the
 * customer's initial and "My account" once signed in.
 */
export default function HeaderActions() {
  const t = useTranslations("Store.header");
  const session = useSession();
  const user = session.data;
  const initial = user?.name?.trim().charAt(0) || user?.email?.charAt(0)?.toUpperCase();
  const href = user ? "/account" : "/login";
  const label = user ? t("account") : t("login");

  return (
    <div className="hidden min-w-0 items-center gap-2.5 md:flex">
      <div className="flex h-9 flex-none items-center rounded-full bg-white/[0.07] p-0.5 ring-1 ring-white/12 lg:h-10 lg:p-1">
        <LanguageSwitch />
        <span aria-hidden className="mx-0.5 h-4 w-px bg-white/15" />
        <ThemeSwitch />
      </div>

      <Link
        href={href}
        className="inline-flex h-9 flex-none items-center gap-2 rounded-full bg-white px-4 text-[13px] font-bold whitespace-nowrap text-navy no-underline outline-none transition-colors hover:bg-[#e8edf4] focus-visible:ring-2 focus-visible:ring-lime lg:h-10 lg:px-5 lg:text-[14px]"
      >
        {user && initial ? (
          <span
            aria-hidden
            className="-ms-2 flex size-7 items-center justify-center rounded-full bg-lime text-[13px] text-navy"
          >
            {initial}
          </span>
        ) : (
          <UserRound aria-hidden className="size-4" />
        )}
        {label}
      </Link>
    </div>
  );
}
