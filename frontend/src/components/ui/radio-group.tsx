"use client";

import { useLocale } from "next-intl";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

const sizeVariants = {
  sm: { item: "size-3", dot: "size-1" },
  md: { item: "size-4", dot: "size-1.5" },
  lg: { item: "size-5", dot: "size-2" },
  default: { item: "size-[18px]", dot: "size-[7px]" },
};

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  const locale = useLocale();
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      dir={locale === "ar" ? "rtl" : "ltr"}
      {...props}
    />
  );
}

/** Radio: an empty ring, or royal blue with a white dot when chosen. */
function RadioGroupItem({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  size?: keyof typeof sizeVariants;
}) {
  const { item, dot } = sizeVariants[size];

  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group relative aspect-square shrink-0 cursor-pointer rounded-full transition-colors",
        item,
        "border border-border-weak bg-surface-raised hover:border-primary-500",
        "data-[state=checked]:bg-primary data-[state=checked]:border-primary",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex h-full w-full items-center justify-center"
      >
        <span className={cn("rounded-full bg-white", dot)} />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
