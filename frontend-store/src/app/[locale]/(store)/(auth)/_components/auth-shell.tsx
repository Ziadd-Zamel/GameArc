import type * as React from "react"
import Image from "next/image"
import { getTranslations } from "next-intl/server"
import { cn } from "cn"

import { Link } from "@/i18n/navigation"

/*
 * The frame of the sign-in pages (login, register, forgot and reset password): one centred card on the page.
 *  - The top of the card: the logo, the Log in / New account switch (login and register only), the page's icon,
 *    heading and one line.
 *  - The form sits on the tinted field panel inside the card, where the kit's white fields are designed to sit, so
 *    every field shows clearly with the kit's own look.
 *  - An optional line under the form.
 * Phones: the card takes the width inside the page gutter; from sm it is 540px wide and centred.
 */
export default async function AuthShell({
  title,
  subtitle,
  icon,
  tabs,
  next,
  children,
  footer,
}: {
  title: string
  subtitle?: React.ReactNode
  /** The page's icon beside the heading. */
  icon: React.ReactNode
  /** Shows the Log in / New account switch, with this side selected. */
  tabs?: "login" | "register"
  /** Kept on the switch's links (?next=). */
  next?: string | null
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  // Translation
  const t = await getTranslations("Store.auth")
  const withNext = (href: string) => (next ? `${href}?next=${encodeURIComponent(next)}` : href)

  return (
    <div className="flex w-full flex-1 justify-center bg-page px-gutter py-6 sm:py-12 lg:py-16">
      <div className="w-full max-w-[540px] rounded-[28px] bg-surface p-2 shadow-[0_1px_2px_rgb(11_31_61/0.06),0_24px_56px_-30px_rgb(11_31_61/0.4)] ring-1 ring-line-subtle dark:bg-raised">
        {/* Top of the card */}
        <div className="flex flex-col gap-5 px-4 pt-5 pb-5 sm:px-6 sm:pt-6">
          <div dir="ltr" className="flex items-center justify-center gap-2">
            <Image src="/brand/icon.png" alt="" width={277} height={203} priority className="h-auto w-9 dark:hidden" />
            <Image src="/brand/icon-reversed.png" alt="" width={277} height={203} priority className="hidden h-auto w-9 dark:block" />
            <Image src="/brand/wordmark.png" alt="GameArc" width={496} height={57} priority className="h-auto w-28 dark:hidden" />
            <Image src="/brand/wordmark-reversed.png" alt="GameArc" width={496} height={57} priority className="hidden h-auto w-28 dark:block" />
          </div>

          {tabs ? (
            <nav aria-label={t("switchLabel")} className="grid grid-cols-2 rounded-full bg-field-panel p-1">
              {(["login", "register"] as const).map((side) => (
                <Link
                  key={side}
                  href={withNext(side === "login" ? "/login" : "/register")}
                  aria-current={tabs === side ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center justify-center rounded-full text-[14px] font-bold no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus-ring",
                    tabs === side ? "bg-navy text-white dark:bg-lime dark:text-navy" : "text-fg-body hover:text-fg-strong"
                  )}
                >
                  {t(`switch.${side}`)}
                </Link>
              ))}
            </nav>
          ) : null}

          <div className="flex items-start gap-3">
            <span className="inline-grid size-11 flex-none place-items-center rounded-[14px] bg-lime text-navy [&>svg]:size-[22px]">{icon}</span>
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="font-heading text-[22px] leading-[1.3] font-bold text-fg-strong sm:text-[24px]">{title}</h1>
              {subtitle ? <p className="text-[14px] leading-6 text-fg-muted">{subtitle}</p> : null}
            </div>
          </div>
        </div>

        {/* The form, on the field panel */}
        <div className="rounded-[22px] bg-field-panel px-4 py-5 sm:px-6 sm:py-6">{children}</div>

        {footer ? <div className="px-4 pt-4 pb-3 text-center text-[14px] text-fg-muted sm:px-6">{footer}</div> : null}
      </div>
    </div>
  )
}
