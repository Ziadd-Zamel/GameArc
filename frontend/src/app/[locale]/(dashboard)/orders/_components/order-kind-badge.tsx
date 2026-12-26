"use client";

import { Gamepad2, Gift, KeyRound, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

/** What was bought. A login top-up stands out: the provider signs in to the game account, so it takes longer */
export function OrderKindBadge({ order }: { order: Pick<OrderListItem, "kind" | "loginTopup"> }) {
  const t = useTranslations("Orders");
  const [Icon, label, variant] =
    order.kind === "GIFT_CARD"
      ? ([Gift, "kind_gift_card", "neutral"] as const)
      : order.kind === "STEAM_GAME"
        ? ([Gamepad2, "kind_steam_game", "info"] as const)
        : order.loginTopup
          ? ([KeyRound, "kind_login_topup", "warning"] as const)
          : ([Zap, "kind_topup", "primary"] as const);
  return (
    <Badge variant={variant} tone="subtle" shape="rounded">
      <Icon className="size-3.5" />
      {t(label)}
    </Badge>
  );
}
