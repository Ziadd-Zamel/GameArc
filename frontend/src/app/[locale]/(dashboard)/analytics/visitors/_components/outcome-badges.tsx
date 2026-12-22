"use client";

import { CreditCard, LogOut, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

/** Bought / reached checkout / left after one page / just browsed */
export function OutcomeBadges({ session }: { session: AnalyticsSessionRow }) {
  const t = useTranslations("Analytics");
  // Same rule as the API: one page and no product opened
  const bounce =
    !session.checkout && !session.purchased && session.pages <= 1 && session.products.length === 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1">
      {session.purchased ? (
        <Badge variant="success" tone="subtle" shape="rounded" className="gap-1">
          <ShoppingBag className="size-3.5" />
          {t("badge.purchased")}
        </Badge>
      ) : session.checkout ? (
        <Badge variant="warning" tone="subtle" shape="rounded" className="gap-1">
          <CreditCard className="size-3.5" />
          {t("badge.checkout")}
        </Badge>
      ) : bounce ? (
        <Badge variant="neutral" tone="subtle" shape="rounded" className="gap-1">
          <LogOut className="size-3.5" />
          {t("badge.bounce")}
        </Badge>
      ) : (
        <Badge variant="info" tone="subtle" shape="rounded">
          {t("badge.browsed")}
        </Badge>
      )}
    </div>
  );
}
