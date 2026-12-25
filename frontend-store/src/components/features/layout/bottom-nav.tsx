"use client";

import * as React from "react";
import { House, LayoutGrid, Search, Store, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { SearchSheet } from "@/components/features/search/search-sheet";
import { useShopper } from "@/hooks/use-session";
import { Link, usePathname } from "@/i18n/navigation";

/*
 * Phones only (below md): the app-style tab bar within thumb reach on every page: Home, Store, Categories, Search
 * (opens the full-screen SearchSheet) and Account (the account when signed in, else Log in). Full width,
 * fixed to the bottom, of frosted glass: the page shows through it, blurred. The open tab's icon sits on a small lime capsule that slides from tab to tab
 * (aria-current; the capsule is a shape, so the state never depends on colour alone). It sits above the phone's home
 * indicator (safe area), and a spacer keeps the footer's last line clear of it.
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

/** One of the five places: never wider than a fifth, so the first tabs do not start wide while the rest is arriving */
const PLACE = "flex max-w-[calc(20%+0.1px)] flex-1";
const TAB =
  "relative z-[1] flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center gap-[9px] rounded-[14px] pt-[11px] text-[11px] leading-none font-semibold text-navy/80 no-underline outline-none transition-[color,scale] duration-200 active:scale-95 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring motion-reduce:transition-none aria-[current]:font-extrabold aria-[current]:text-navy data-on:font-extrabold data-on:text-navy dark:text-white/80 dark:aria-[current]:text-white dark:data-on:text-white dark:aria-[current]:[&>svg]:text-navy dark:data-on:[&>svg]:text-navy [-webkit-tap-highlight-color:transparent]";

export default function BottomNav() {
  const t = useTranslations("Store.nav");
  const th = useTranslations("Store.header");
  const pathname = usePathname();
  const user = useShopper();
  const [searchOpen, setSearchOpen] = React.useState(false);

  // Which of the five places the lime capsule is under; none on pages outside the tabs
  const accountActive = isActivePath(pathname, "/account") || isActivePath(pathname, "/login");
  const on = searchOpen ? 3 : accountActive ? 4 : LINKS.findIndex((l) => isActivePath(pathname, l.href));

  return (
    <>
      {/* Keeps the end of the page clear of the bar */}
      <div
        aria-hidden
        className="h-[calc(64px+env(safe-area-inset-bottom))] bg-navy dark:bg-surface md:hidden"
      />
      <nav
        aria-label={t("tabs")}
        className="fixed inset-x-0 bottom-0 z-40 bg-white/60 pb-[env(safe-area-inset-bottom)] shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_-1px_0_rgb(11_31_61/0.08),0_-10px_28px_-10px_rgb(4_12_32/0.25)] backdrop-blur-xl backdrop-saturate-[1.8] md:hidden dark:bg-[#1b2742]/60 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_-10px_28px_-10px_rgb(0_0_0/0.6)]"
      >
        <ul className="relative mx-auto flex h-16 max-w-lg items-stretch px-2">
          <li
            aria-hidden
            role="presentation"
            style={{ "--on": Math.max(on, 0) } as React.CSSProperties}
            className={cn(
              "pointer-events-none absolute start-2 top-[7px] flex w-[calc((100%-16px)/5)] translate-x-[calc(var(--on)*100%)] justify-center transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none rtl:translate-x-[calc(var(--on)*-100%)]",
              on < 0 && "opacity-0",
            )}
          >
            <span className="h-[30px] w-[54px] rounded-full bg-[linear-gradient(180deg,#cdf266,#b0e02f)] shadow-[inset_0_1px_0_rgb(255_255_255/0.75),inset_0_0_0_1px_rgb(255_255_255/0.25),0_4px_12px_-3px_rgb(120_170_20/0.65)]" />
          </li>
          {LINKS.map(({ href, key, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href} className={PLACE}>
                <Link href={href} aria-current={active ? "page" : undefined} className={TAB}>
                  <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.4 : 2} />
                  {t(key)}
                </Link>
              </li>
            );
          })}
          <li className={PLACE}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSearchOpen(true)}
              data-on={searchOpen || undefined}
              className={TAB}
            >
              <Search aria-hidden className="size-[22px]" strokeWidth={searchOpen ? 2.4 : 2} />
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
                  PLACE,
                  user === undefined && (mine ? "hidden signed-in:flex" : "signed-in:hidden"),
                )}
              >
                <Link href={href} aria-current={accountActive ? "page" : undefined} className={TAB}>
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
