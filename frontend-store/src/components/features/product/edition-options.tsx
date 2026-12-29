"use client";

import * as React from "react";
import Image from "next/image";
import { CheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { cn } from "cn";

import { Reflection } from "@/components/features/catalogue/game-card";
import { Amount, OldPrice, discountPct } from "@/components/features/catalogue/price";
import type { Artwork, PackageOption } from "@/components/features/types";
import { isRtl } from "@/i18n/routing";
import { track } from "@/lib/tracking/client";

/*
 * A Steam game's editions: a game has one to four, so each is a full-width row on the game's own artwork (blurred and
 * dark, as on the hot deals' cards), with its cover, name, what the sale saves and the price. A radio group; the
 * chosen one, when there are several, has a lime ring and a filled tick, never colour alone.
 */
export function EditionOptions({
  label,
  options,
  value,
  onValueChange,
  cover,
  wide,
}: {
  label: string;
  options: PackageOption[];
  value?: string;
  onValueChange: (id: string) => void;
  /** The game's tall cover */
  cover: Artwork | null;
  /** Its wide artwork, or the cover again */
  wide: Artwork | null;
}) {
  // Translation
  const t = useTranslations("Store");
  const rtl = isRtl(useLocale());

  // State
  const id = React.useId();

  // Variables
  // Nothing to choose: no tick, no ring
  const only = options.length === 1;

  // Functions
  const pick = (next: string) => {
    onValueChange(next);
    const option = options.find((o) => o.id === next);
    track({ type: "SELECT_PACKAGE", packageId: next, name: option?.name, value: option?.price });
  };

  return (
    <RadioPrimitive.Root
      value={value ?? ""}
      onValueChange={pick}
      dir={rtl ? "rtl" : "ltr"}
      aria-label={label}
      className="@container/editions flex flex-col gap-3"
    >
      {options.map((o) => {
        const pct = o.inStock ? discountPct(o.price, o.compareAtPrice) : 0;
        return (
          <RadioPrimitive.Item
            key={o.id}
            value={o.id}
            disabled={!o.inStock}
            aria-labelledby={`${id}-${o.id}-name ${id}-${o.id}-price`}
            className={cn(
              "dark group/ed relative isolate flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-[18px] p-3 text-start text-fg-strong shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)] outline-none @[560px]/editions:gap-5 @[560px]/editions:p-4",
              "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)] after:transition-shadow after:content-['']",
              "not-disabled:hover:after:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.5)]",
              !only && "data-[state=checked]:after:shadow-[inset_0_0_0_2.5px_var(--color-lime)]!",
              "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus-ring focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {wide ? <Reflection src={wide.src} /> : <span className="absolute inset-0 -z-10 bg-navy" />}
            {cover ? (
              <Image
                src={cover.src}
                alt=""
                width={96}
                height={144}
                className="h-[84px] w-14 flex-none rounded-[8px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_12px_22px_-8px_rgb(0_0_0/0.8)] @[560px]/editions:h-24 @[560px]/editions:w-16"
              />
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col gap-2 @[560px]/editions:flex-row @[560px]/editions:items-center @[560px]/editions:gap-5">
              <span className="flex min-w-0 flex-1 flex-col items-start gap-2">
                <span
                  id={`${id}-${o.id}-name`}
                  className={cn(
                    "max-w-full font-heading text-[16px] leading-snug font-extrabold @[560px]/editions:text-[20px]",
                    !only && "pe-8 @[560px]/editions:pe-0",
                  )}
                >
                  <bdi>{o.name}</bdi>
                </span>
                {pct ? (
                  <span className="inline-flex h-7 items-center gap-1 rounded-full bg-lime/15 px-3 text-[13px] font-bold text-lime @max-[559.98px]/editions:hidden [&_[data-slot=amount]]:text-[length:inherit] [&_[data-slot=amount]]:text-inherit [&_[data-slot=amount-cur]]:text-inherit">
                    {t("save")} <Amount value={o.compareAtPrice! - o.price} />
                  </span>
                ) : null}
              </span>
              {/* One block, as on Steam: what the sale takes off, joined to the old price over the new */}
              <span
                id={`${id}-${o.id}-price`}
                className="flex min-h-[56px] w-fit max-w-full items-stretch overflow-hidden rounded-[14px] bg-black/40 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] @[560px]/editions:min-h-[72px] @[560px]/editions:rounded-[16px]"
              >
                {pct ? (
                  <span
                    aria-hidden
                    dir="ltr"
                    className="grid flex-none place-items-center bg-lime px-2.5 font-heading text-[19px] leading-none font-extrabold text-navy tabular-nums @[560px]/editions:w-[92px] @[560px]/editions:px-0 @[560px]/editions:text-[24px]"
                  >
                    -{pct}%
                  </span>
                ) : null}
                {o.inStock ? (
                  <span className="flex flex-col items-start justify-center gap-1.5 px-3 py-2 @[560px]/editions:min-w-[160px] @[560px]/editions:px-4">
                    {pct ? (
                      <OldPrice
                        value={o.compareAtPrice!}
                        size="sm"
                        className="leading-none text-white/75 [&_[data-slot=amount]]:text-inherit"
                      />
                    ) : null}
                    <Amount
                      value={o.price}
                      size="xl"
                      className="text-[22px] leading-none font-extrabold @[560px]/editions:text-[30px]"
                    />
                  </span>
                ) : (
                  <span className="grid place-items-center px-4 text-[14px] font-bold text-white/85">
                    {t("outOfStock")}
                  </span>
                )}
              </span>
            </span>
            {only ? null : (
              <span
                aria-hidden
                className="grid size-6 flex-none place-items-center rounded-full bg-black/25 text-transparent shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.55)] group-data-[state=checked]/ed:bg-lime group-data-[state=checked]/ed:text-navy group-data-[state=checked]/ed:shadow-none @max-[559.98px]/editions:absolute @max-[559.98px]/editions:end-3 @max-[559.98px]/editions:top-3"
              >
                <CheckIcon className="size-3.5 stroke-3" />
              </span>
            )}
          </RadioPrimitive.Item>
        );
      })}
    </RadioPrimitive.Root>
  );
}
