"use client";

import { House, LayoutGrid, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Link, usePathname } from "@/i18n/navigation";

/*
 * The page links (Home, Store, Categories) on their own light row under the navy bar, from md (phones get the bottom
 * tab bar instead, BottomNav): a pill switch on the tinted
 * panel, the current page as a lime pill.
 */
const links = [
  { href: "/", key: "home", icon: House },
  { href: "/shop", key: "shop", icon: Store },
  { href: "/categories", key: "categories", icon: LayoutGrid },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function LinksBar({ className }: { className?: string }) {
  const t = useTranslations("Store.nav");
  const pathname = usePathname();
  return (
    <nav
      aria-label={t("label")}
      className={cn(
        "hidden w-full border-b border-line-subtle bg-surface md:block dark:bg-raised",
        className,
      )}
    >
      <div className="container-page flex justify-center py-2.5">
        <ul className="inline-flex items-center gap-1 rounded-full bg-field-panel p-1">
          {links.map(({ href, key, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus-ring sm:h-9 sm:px-5 sm:text-[14px]",
                    active ? "bg-lime text-navy" : "text-fg-body hover:bg-surface hover:text-fg-strong",
                  )}
                >
                  <Icon aria-hidden className="size-4" />
                  {t(key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
