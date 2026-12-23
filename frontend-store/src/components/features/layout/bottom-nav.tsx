"use client";

import * as React from "react";
import { House, LayoutGrid, Search, Store, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { SearchSheet } from "@/components/features/search/search-sheet";
import { useShopper } from "@/hooks/use-session";
import { Link, usePathname } from "@/i18n/navigation";

/*
 * Phones only (below md): the app-style tab bar fixed to the bottom of the screen, within thumb reach on every page:
 * Home, Store, Categories, Search (opens the full-screen SearchSheet) and Account (the account when signed in, else
 * Log in). The current page's tab is lime with a small bar above it (aria-current), so the state never depends on
 * colour alone. It sits above the phone's home indicator (safe area), and a spacer of the same height keeps the
 * footer's last line clear of it. Replaces the page-links row on phones.
 */
const LINKS = [
  { href: "/", key: "home", icon: House },
  { href: "/shop", key: "shop", icon: Store },
  { href: "/categories", key: "categories", icon: LayoutGrid },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const TAB =
  "relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] leading-none font-bold no-underline outline-none transition-colors focus-visible:bg-white/10 [-webkit-tap-highlight-color:transparent]";

function Mark({ active }: { active: boolean }) {
  return active ? <span aria-hidden className="absolute top-0 h-[3px] w-8 rounded-b-full bg-lime" /> : null;
}

export default function BottomNav() {
  const t = useTranslations("Store.nav");
  const th = useTranslations("Store.header");
  const pathname = usePathname();
  const user = useShopper();
  const [searchOpen, setSearchOpen] = React.useState(false);

  const accountActive = isActivePath(pathname, "/account") || isActivePath(pathname, "/login");

  return (
    <>
      {/* Keeps the end of the page clear of the bar */}
      <div aria-hidden className="h-[calc(64px+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label={t("tabs")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgb(4_12_32/0.25)] backdrop-blur-md md:hidden dark:bg-surface/95"
      >
        <ul className="mx-auto flex h-16 max-w-lg items-stretch">
          {LINKS.map(({ href, key, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href} className="flex flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(TAB, active ? "text-lime" : "text-white/70 hover:text-white")}
                >
                  <Mark active={active} />
                  <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.4 : 2} />
                  {t(key)}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSearchOpen(true)}
              className={cn(TAB, "text-white/70 hover:text-white")}
            >
              <Search aria-hidden className="size-[22px]" />
              {t("search")}
            </button>
          </li>
          {(["/account", "/login"] as const).map((href) => {
            const mine = href === "/account";
            if (mine ? user === null : user) return null;
            return (
              <li
                key={href}
                className={cn(
                  "flex flex-1",
                  user === undefined && (mine ? "hidden signed-in:flex" : "signed-in:hidden"),
                )}
              >
                <Link
                  href={href}
                  aria-current={accountActive ? "page" : undefined}
                  className={cn(TAB, accountActive ? "text-lime" : "text-white/70 hover:text-white")}
                >
                  <Mark active={accountActive} />
                  <UserRound aria-hidden className="size-[22px]" strokeWidth={accountActive ? 2.4 : 2} />
                  {mine ? th("account") : t("login")}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <SearchSheet open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
