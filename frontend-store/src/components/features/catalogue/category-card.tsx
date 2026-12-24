"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { ArtFrame, ArtPending } from "@/components/features/catalogue/product-art";
import type { CardForce } from "@/components/features/catalogue/product-card";
import type { CatalogueCategory } from "@/components/features/types";
import { Link } from "@/i18n/navigation";

/*
 * CategoryCard (from the old commerce kit): a category as a card. Categories never look like products: no price, no
 * favourite, the whole card is one link, and the 4:5 category artwork is shown whole and stays dominant.
 * Two looks:
 *  - "editorial" (default): the artwork untouched, a strong title beneath with a lime rule that grows on hover, and
 *    optionally a line naming some of the games inside (`games`). The name stays on one line, a size smaller in narrow
 *    tiles (≤ 200px); the narrowest (≤ 160px) allow two lines and leave the game names out.
 *  - "framed": the artwork inset in a light tile, the title and count beneath, a direction cue that turns lime on hover
 */
const CATEGORY_CARD_VARIANTS = ["editorial", "framed"] as const;
type CategoryCardVariant = (typeof CATEGORY_CARD_VARIANTS)[number];

const SIZES = "(min-width: 1200px) 220px, (min-width: 768px) 25vw, 45vw";

type CategoryCardProps = {
  category: CatalogueCategory;
  variant?: CategoryCardVariant;
  sizes?: string;
  /** Shows the product count. */
  showCount?: boolean;
  /** Formats the product count; setting it also shows the count. */
  countLabel?: (n: number) => string;
  /** Review pages only: shows a state without interaction. */
  force?: CardForce;
  priority?: boolean;
  /** "editorial": names of some games in the category, shown on one line under the count. */
  games?: string[];
};

function CategoryCard({ variant = "editorial", ...p }: CategoryCardProps) {
  const t = useTranslations("Store");
  const n = p.showCount || p.countLabel ? p.category.productCount : undefined;
  const count = n ? (p.countLabel ? p.countLabel(n) : t("products", { n })) : null;
  return variant === "framed" ? <Framed {...p} count={count} /> : <Editorial {...p} count={count} />;
}

type P = Omit<CategoryCardProps, "variant"> & { count: string | null };

/* ------------------------------------------------ editorial ------------------------------------------------ */

function Editorial({ category, sizes = SIZES, force, priority, count, games }: P) {
  return (
    <Link
      href={category.href}
      data-force={force}
      className="group/cat @container/cat relative flex h-full min-w-0 flex-col rounded-[20px] text-fg-strong no-underline outline-none [-webkit-tap-highlight-color:transparent]"
    >
      <span
        className={cn(
          "relative isolate block aspect-[4/5] overflow-hidden rounded-[20px] bg-[#142443] transition-[translate,scale,box-shadow] duration-[260ms] ease-out motion-reduce:transition-none",
          "group-focus-visible/cat:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]! group-data-[force=focus]/cat:shadow-[0_0_0_3px_var(--bg-page),0_0_0_5px_var(--focus-ring)]!",
          "group-active/cat:scale-[0.975] group-active/cat:duration-[90ms] group-data-[force=pressed]/cat:scale-[0.975]",
          "shadow-[0_10px_22px_-16px_rgb(11_26_58/0.55)] group-hover/cat:-translate-y-[5px] group-hover/cat:shadow-[0_22px_30px_-18px_rgb(11_26_58/0.6)] group-data-[force=hover]/cat:-translate-y-[5px] motion-reduce:translate-y-0!",
        )}
      >
        {category.art ? (
          <Image
            src={category.art.src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
        ) : (
          <ArtPending ratio="4/5" name={category.name} />
        )}
      </span>
      <span className="flex flex-col items-start gap-1.5 px-0.5 pt-3 @max-[160px]/cat:gap-1 @max-[160px]/cat:pt-2.5">
        <span className="relative pb-2 font-heading text-[18px] leading-[1.25] max-w-full truncate font-extrabold whitespace-nowrap text-fg-strong @max-[200px]/cat:text-[15px] @max-[160px]/cat:pb-1.5 @max-[160px]/cat:text-[14px] @max-[160px]/cat:leading-[1.35] @max-[160px]/cat:line-clamp-2 @max-[160px]/cat:whitespace-normal after:absolute after:start-0 after:bottom-0 after:h-[3px] after:w-[22px] after:rounded-[3px] after:bg-lime after:transition-[width] after:duration-[260ms] group-hover/cat:after:w-full group-data-[force=hover]/cat:after:w-full motion-reduce:after:transition-none">
          {category.name}
        </span>
        {count ? (
          <span className="text-[13px] font-semibold text-fg-muted @max-[160px]/cat:text-[12px]">
            {count}
          </span>
        ) : null}
        {games?.length ? (
          <span
            dir="auto"
            className="w-full truncate text-[13px] leading-5 text-fg-body @max-[160px]/cat:hidden"
          >
            {games.join(" · ")}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

/* ------------------------------------------------ framed ------------------------------------------------ */

function Framed({ category, sizes = SIZES, force, priority, count }: P) {
  return (
    <Link
      href={category.href}
      data-force={force}
      className="group/cat relative flex h-full min-w-0 flex-col rounded-[18px] bg-surface p-1.5 text-fg-strong no-underline shadow-[0_1px_2px_rgb(11_31_61/0.05),0_2px_8px_-2px_rgb(11_31_61/0.06)] outline-none transition-[translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-3 data-[force=focus]:outline-focus-ring data-[force=hover]:-translate-y-0.5 motion-reduce:transition-none"
    >
      {category.art ? (
        <ArtFrame
          art={category.art}
          ratio="4/5"
          sizes={sizes}
          priority={priority}
          className="rounded-[12px]"
        />
      ) : (
        <ArtPending ratio="4/5" name={category.name} className="rounded-[12px]" />
      )}
      <span className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1">
        <span className="flex min-w-0 flex-col">
          <span
            dir="auto"
            className="font-heading text-[15px] leading-[1.3] font-bold [overflow-wrap:anywhere]"
          >
            {category.name}
          </span>
          {count ? <span className="text-[13px] font-medium text-fg-muted">{count}</span> : null}
        </span>
        <span
          aria-hidden
          className="inline-grid size-[30px] flex-none place-items-center rounded-full bg-hover transition-colors group-hover/cat:bg-lime group-hover/cat:text-navy group-data-[force=hover]/cat:bg-lime group-data-[force=hover]/cat:text-navy"
        >
          <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
        </span>
      </span>
    </Link>
  );
}

export { CATEGORY_CARD_VARIANTS, CategoryCard };
export type { CategoryCardVariant };
