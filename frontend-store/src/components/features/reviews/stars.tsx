"use client";

import * as React from "react";
import { StarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { cn } from "cn";

const FIVE = [1, 2, 3, 4, 5];
const star = "fill-current stroke-[1.5]";
const ON = "text-[#f5a524]";
const OFF = "text-line-subtle";

/** A rating as five stars (halves included), read out as "4.5 out of 5" */
export function Stars({ value, className }: { value: number; className?: string }) {
  const t = useTranslations("Store.reviews");
  return (
    <span
      role="img"
      aria-label={t("stars", { n: value })}
      className={cn("inline-flex flex-none gap-0.5 [&_svg]:size-4", className)}
    >
      {FIVE.map((n) => {
        const part = Math.max(0, Math.min(1, value - n + 1));
        return (
          <span key={n} aria-hidden className={cn("relative block", OFF)}>
            <StarIcon className={star} />
            {part > 0 ? (
              <span
                className={cn("absolute inset-y-0 start-0 overflow-hidden", ON)}
                style={{ width: `${part * 100}%` }}
              >
                <StarIcon className={star} />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

/** Five stars to choose from: a radio group, so arrow keys work. 0 = nothing chosen yet */
export function StarPicker({
  value,
  onValueChange,
  label,
}: {
  value: number;
  onValueChange: (n: number) => void;
  label: string;
}) {
  const t = useTranslations("Store.order.review");
  return (
    <RadioPrimitive.Root
      aria-label={label}
      value={value ? String(value) : ""}
      onValueChange={(v) => onValueChange(Number(v))}
      orientation="horizontal"
      className="-ms-1.5 flex"
    >
      {FIVE.map((n) => (
        <RadioPrimitive.Item
          key={n}
          value={String(n)}
          aria-label={t("star", { n })}
          className={cn(
            "grid size-11 place-items-center rounded-full outline-none transition-colors hover:text-[#f5a524] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-focus-ring [&>svg]:size-8",
            n <= value ? ON : OFF,
          )}
        >
          <StarIcon aria-hidden className={star} />
        </RadioPrimitive.Item>
      ))}
    </RadioPrimitive.Root>
  );
}
