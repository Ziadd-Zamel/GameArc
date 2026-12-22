"use client";

import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { FiLogOut } from "react-icons/fi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-auth";
import { isRtl } from "@/i18n/routing";
import ChangePasswordDialog from "./change-password-dialog";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function UserMenu() {
  const { data: session } = useSession();
  const locale = useLocale();
  const t = useTranslations("Header");
  const { logout, isPending } = useLogout();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const user = session?.user;
  if (!user) return null;

  return (
    <>
      <DropdownMenu dir={isRtl(locale) ? "rtl" : "ltr"}>
        <DropdownMenuTrigger
          className="flex-center size-9 cursor-pointer rounded-full bg-navy text-sm font-bold text-lime outline-none ring-offset-2 ring-offset-surface-raised focus-visible:ring-2 focus-visible:ring-ring dark:bg-lime dark:text-navy"
          aria-label={user.name}
        >
          {initials(user.name || user.email)}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-60 rounded-xl border-border-default bg-surface-raised p-2"
        >
          <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
            <span className="truncate text-sm font-semibold text-strong">{user.name}</span>
            <span className="truncate text-xs font-normal text-weaker">{user.email}</span>
            <span className="mt-1 w-fit rounded-full bg-brand-primary-weakest px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
              {t("admin")}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setPasswordOpen(true)}
            className="cursor-pointer gap-2 rounded-lg px-2 py-2"
          >
            <KeyRound className="size-4" />
            {t("change_password")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isPending}
            onClick={logout}
            className="cursor-pointer gap-2 rounded-lg px-2 py-2 text-error focus:bg-red-weakest focus:text-error"
          >
            <FiLogOut className="size-4" />
            {t("sign_out")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </>
  );
}
