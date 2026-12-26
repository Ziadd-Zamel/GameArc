"use client";

import { Gamepad2Icon, GiftIcon, KeyRoundIcon, ZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

/*
 * What a product is (gift card, direct top-up, login top-up, Steam game): a white pill with the kind's own coloured disc. The one
 * badge for it, on the product card's picture and beside the picture on the product page (phones).
 */
export function KindBadge({
  kind,
  login,
  className,
  labelClassName,
}: {
  kind: ProductKind;
  login?: boolean;
  className?: string;
  labelClassName?: string;
}) {
  const t = useTranslations("Store");
  const gift = kind === "GIFT_CARD";
  const steam = kind === "STEAM_GAME";
  const Icon = gift ? GiftIcon : steam ? Gamepad2Icon : login ? KeyRoundIcon : ZapIcon;
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full bg-white/92 ps-[3px] pe-[7px] text-[12px] leading-none font-bold whitespace-nowrap text-navy shadow-[0_2px_8px_rgb(4_12_32/0.22)]",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-3.5 flex-none place-items-center rounded-full [&>svg]:size-[9px] [&>svg]:stroke-[2.6]",
          gift
            ? "bg-navy text-lime"
            : steam
              ? "bg-navy text-white"
              : login
                ? "bg-lime text-navy"
                : "bg-royal text-white [&>svg]:fill-current",
        )}
      >
        <Icon aria-hidden />
      </span>
      <span className={labelClassName}>
        {gift ? t("gift") : steam ? t("steamGift") : login ? t("cardLogin") : t("topup")}
      </span>
    </span>
  );
}
