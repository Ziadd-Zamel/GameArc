import type * as React from "react";
import { getTranslations } from "next-intl/server";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";

/*
 * The frame of the sign-in pages (login, register, forgot and reset password): one centred card on the page.
 *  - The top of the card: the Log in / New account switch (the kit's tabs, as links; login and register only), the
 *    page's heading and one line, centred. No logo here: the store header above already shows it.
 *  - The form sits on the tinted field panel inside the card, where the kit's white fields are designed to sit, so
 *    every field shows clearly with the kit's own look.
 *  - An optional line under the form.
 * Phones: the card takes the width inside the page gutter; from sm it is 540px wide and centred.
 */
export default async function AuthShell({
  title,
  subtitle,
  tabs,
  next,
  children,
  footer,
}: {
  title: string;
  subtitle?: React.ReactNode;
  /** Shows the Log in / New account switch, with this side selected. */
  tabs?: "login" | "register";
  /** Kept on the switch's links (?next=). */
  next?: string | null;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  // Translation
  const t = await getTranslations("Store.auth");
  const withNext = (href: string) => (next ? `${href}?next=${encodeURIComponent(next)}` : href);

  return (
    <div className="flex w-full flex-1 justify-center bg-page px-gutter py-6 sm:py-12 lg:py-16">
      <div className="w-full max-w-[540px] rounded-[28px] bg-surface p-2 shadow-[0_1px_2px_rgb(11_31_61/0.06),0_24px_56px_-30px_rgb(11_31_61/0.4)] ring-1 ring-line-subtle dark:bg-raised">
        {/* Top of the card */}
        <div className="flex flex-col gap-5 px-4 pt-5 pb-5 sm:px-6 sm:pt-6">
          {tabs ? (
            <Tabs value={tabs}>
              <TabsList aria-label={t("switchLabel")}>
                {(["login", "register"] as const).map((side) => (
                  <TabsTrigger key={side} value={side} asChild className="flex-1">
                    <Link
                      href={withNext(side === "login" ? "/login" : "/register")}
                      aria-current={tabs === side ? "page" : undefined}
                    >
                      {t(`switch.${side}`)}
                    </Link>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          ) : null}

          <div className="flex flex-col items-center gap-1.5 pt-1 text-center">
            <h1 className="font-heading text-[24px] leading-[1.3] font-bold text-balance text-fg-strong lg:text-[32px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="max-w-[40ch] text-[14px] leading-6 text-pretty text-fg-muted sm:text-[15px]">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {/* The form, on the field panel */}
        <div className="rounded-[22px] bg-field-panel px-4 py-5 sm:px-6 sm:py-6">{children}</div>

        {footer ? (
          <div className="px-4 pt-4 pb-3 text-center text-[14px] text-fg-muted sm:px-6">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
