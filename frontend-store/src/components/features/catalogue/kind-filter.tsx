"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { GiftIcon, LayoutGridIcon, ZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Chip, ChipGroup } from "@/components/ui/chip";
import { usePathname, useRouter } from "@/i18n/navigation";

/*
 * The category page's type filter: All / Direct top-ups / Gift cards, as the kit's chips (one selected). Choosing
 * one changes ?kind= in the address (back to page 1), so the list is a real link that can be shared and reloaded;
 * the page reads it on the server. Shown only when the category sells both types.
 */
const KINDS = [
  { value: null, key: "all", icon: <LayoutGridIcon aria-hidden /> },
  { value: "TOPUP", key: "topup", icon: <ZapIcon aria-hidden /> },
  { value: "GIFT_CARD", key: "gift", icon: <GiftIcon aria-hidden /> },
] as const;

export default function KindFilter({
  current,
  onChoose,
}: {
  current: ProductKind | null;
  /** Changes the list in place (the store page); without it the address changes and the server reads it */
  onChoose?: (kind: ProductKind | null) => void;
}) {
  const t = useTranslations("Store.category");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = React.useTransition();

  const choose = (kind: ProductKind | null) => {
    if (kind === current) return;
    if (onChoose) return onChoose(kind);
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    if (kind) next.set("kind", kind);
    else next.delete("kind");
    const query = next.toString();
    start(() =>
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      }),
    );
  };

  return (
    <ChipGroup
      label={t("filterLabel")}
      scroll
      className={pending ? "opacity-70 transition-opacity" : undefined}
    >
      {KINDS.map((k) => (
        <Chip key={k.key} pressed={current === k.value} onPressedChange={() => choose(k.value)} icon={k.icon}>
          {t(`kinds.${k.key}`)}
        </Chip>
      ))}
    </ChipGroup>
  );
}
