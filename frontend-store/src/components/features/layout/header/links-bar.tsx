"use client";

import { useTranslations } from "next-intl";
import { cn } from "cn";

import { isActivePath, storeLinks } from "@/components/features/layout/store-links";
import { Link, usePathname } from "@/i18n/navigation";

/*
 * The page links (Home, Top-ups, Gift cards, Gift games) on their own light row under the navy bar, from md (phones get the bottom
 * tab bar instead, BottomNav): a pill switch on the tinted
 * panel, the current page as a lime pill.
 */
export default function LinksBar({ games, className }: { games: boolean; className?: string }) {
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
          {storeLinks(games).map(({ href, key, icon: Icon }) => {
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
