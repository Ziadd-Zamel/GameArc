"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

/** What needs a look on an edition of ours: not for sale, out of stock, sold at a loss, or a supplier sale that ends */
export default function EditionBadges({ edition: e }: { edition: AddedSteamEdition }) {
  const t = useTranslations("SteamGames");
  const format = useFormatter();

  return (
    <>
      {e.isActive ? null : (
        <Badge variant="neutral" tone="subtle" shape="rounded">
          {t("edition_off")}
        </Badge>
      )}
      {e.profit !== null && e.profit < 0 ? (
        <Badge variant="error" tone="subtle" shape="rounded">
          {t("at_loss")}
        </Badge>
      ) : null}
      {!e.inStock ? (
        <Badge variant="error" tone="subtle" shape="rounded">
          {t("out_of_stock")}
        </Badge>
      ) : e.saleEndsAt ? (
        <Badge variant="success" tone="subtle" shape="rounded">
          {t("sale_until", {
            date: format.dateTime(new Date(e.saleEndsAt), { day: "numeric", month: "short" }),
          })}
        </Badge>
      ) : null}
    </>
  );
}
