import {
  CreditCardIcon,
  Gamepad2Icon,
  HeadsetIcon,
  KeyRoundIcon,
  LockKeyholeIcon,
  UserRoundCheckIcon,
  WalletIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { StepsLine } from "@/components/features/layout/steps-line";

/*
 * Home: how buying works, in three numbered steps, then four short points about buying here.
 * Every line restates what the store already says (its FAQ answers, the gift card delivery text, the home description
 * from the dashboard): nothing new is promised.
 *  - Phones: the steps one under another, joined by a line; from md three columns joined across.
 *  - The points: two columns on phones, four from lg.
 */
const STEPS = [
  { key: "choose", icon: <Gamepad2Icon aria-hidden /> },
  { key: "details", icon: <UserRoundCheckIcon aria-hidden /> },
  { key: "pay", icon: <CreditCardIcon aria-hidden /> },
] as const;

const POINTS = [
  { key: "egp", icon: <WalletIcon aria-hidden /> },
  { key: "noPassword", icon: <LockKeyholeIcon aria-hidden /> },
  { key: "codes", icon: <KeyRoundIcon aria-hidden /> },
  { key: "support", icon: <HeadsetIcon aria-hidden /> },
] as const;

export default async function HomeHow() {
  // Translation
  const t = await getTranslations("Store.home.how");

  return (
    <section aria-labelledby="home-how" className="w-full bg-surface py-10 sm:py-12 lg:py-16 dark:bg-raised">
      <div className="container-page flex flex-col gap-8 lg:gap-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-[13px] font-bold text-accent-text">{t("kicker")}</p>
          <h2
            id="home-how"
            className="font-heading text-[20px] lg:text-[24px] leading-[1.25] font-bold text-fg-strong"
          >
            {t("title")}
          </h2>
          <p className="max-w-[34rem] text-[15px] leading-7 text-fg-muted">{t("subtitle")}</p>
        </div>

        {/* The steps */}
        <StepsLine
          steps={STEPS.map((s) => ({
            icon: s.icon,
            title: t(`steps.${s.key}.title`),
            text: t(`steps.${s.key}.text`),
          }))}
        />

        {/* Buying here, in four points: a navy tile with the lime icon (like the steps), the icon again large and faint in
            the corner, and a lime bar along the foot that grows on hover */}
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {POINTS.map((point) => (
            <li
              key={point.key}
              className={cn(
                "group/pt relative isolate flex flex-col gap-3 overflow-hidden rounded-[22px] p-4 sm:p-5",
                "bg-[linear-gradient(160deg,var(--bg-page)_0%,var(--bg-surface)_100%)] shadow-[inset_0_0_0_1px_var(--border-subtle),0_1px_2px_rgb(11_31_61/0.04)] dark:bg-[linear-gradient(160deg,var(--bg-surface)_0%,var(--bg-raised)_100%)]",
                "transition-[translate,box-shadow] duration-(--duration-base) ease-out hover:-translate-y-1 hover:shadow-[inset_0_0_0_1px_var(--border-subtle),0_18px_32px_-18px_rgb(11_31_61/0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                "after:absolute after:start-4 after:bottom-0 after:h-[3px] after:w-8 after:rounded-t-full after:bg-lime after:transition-[width] after:duration-300 hover:after:w-[calc(100%-2rem)] sm:after:start-5 sm:hover:after:w-[calc(100%-2.5rem)] motion-reduce:after:transition-none",
              )}
            >
              {/* The icon, large and faint, in the corner */}
              <span
                aria-hidden
                className="absolute -end-5 -bottom-6 -z-10 text-accent-text opacity-[0.07] transition-transform duration-500 group-hover/pt:-rotate-12 group-hover/pt:scale-110 motion-reduce:transition-none [&>svg]:size-28 [&>svg]:stroke-[1.5]"
              >
                {point.icon}
              </span>
              <span className="inline-grid size-11 flex-none place-items-center rounded-[15px] bg-navy text-lime shadow-[0_10px_20px_-12px_rgb(11_31_61/0.7)] sm:size-12 [&>svg]:size-[22px]">
                {point.icon}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[15px] leading-snug font-bold text-fg-strong sm:text-[16px]">
                  {t(`points.${point.key}.title`)}
                </p>
                <p className="text-[13px] leading-[1.6] text-fg-muted sm:text-[14px]">
                  {t(`points.${point.key}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
