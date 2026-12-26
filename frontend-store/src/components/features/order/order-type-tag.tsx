"use client";

import { cn } from "cn";
import { Gamepad2Icon, GiftIcon, KeyRoundIcon, ZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";

/* What an order is for, in the product cards' own badge colours: direct top-up, login top-up or gift card. */
const LOOK = {
  topup: { Icon: ZapIcon, label: "topup", className: "bg-royal" },
  login: { Icon: KeyRoundIcon, label: "loginShort", className: "bg-navy [&>svg]:text-lime" },
  steam: { Icon: Gamepad2Icon, label: "steamGift", className: "bg-navy" },
  gift: { Icon: GiftIcon, label: "gift", className: "bg-[#4b5a78]" },
} as const;

export function OrderTypeTag({ order }: { order: Pick<MyOrder, "kind" | "loginTopup"> }) {
  const t = useTranslations("Store");
  const look =
    LOOK[
      order.kind === "GIFT_CARD"
        ? "gift"
        : order.kind === "STEAM_GAME"
          ? "steam"
          : order.loginTopup
            ? "login"
            : "topup"
    ];
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit flex-none items-center gap-1 rounded-full px-2.5 text-[12px] leading-none font-bold whitespace-nowrap text-white dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)] [&>svg]:size-[13px] [&>svg]:stroke-[2.4]",
        look.className,
      )}
    >
      <look.Icon aria-hidden />
      {t(look.label)}
    </span>
  );
}
