"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils/cn";
import Image from "next/image";
import { useLocale } from "next-intl";

const sizeVariants = {
  sm: { item: "size-3", image: 4 },
  md: { item: "size-4", image: 18 },
  lg: { item: "size-5", image: 12 },
  default: { item: "size-6", image: 16 },
};

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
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

function RadioGroupItem({
  className,
  size = "default",
  showInactiveIcon = true,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  size?: keyof typeof sizeVariants;
  showInactiveIcon?: boolean;
}) {
  const { item, image } = sizeVariants[size];

  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group relative aspect-square shrink-0 rounded-full outline-none cursor-pointer transition-all duration-200",
        item,
        "border border-[var(--border-default)] bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)]",
        "data-[state=checked]:bg-[var(--bg-brand-primary-strong)] dark:data-[state=checked]:bg-[var(--bg-brand-primary-strong)] data-[state=checked]:border-transparent",
        "focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {/* Inactive image — hidden when checked */}
      {showInactiveIcon && (
        <Image
          src="/Icons/circle-check.svg"
          alt=""
          className="object-contain group-data-[state=checked]:hidden! absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          width={image}
          height={image}
          aria-hidden
        />
      )}

      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center w-full h-full"
      >
        <Image
          src="/Icons/circle-cheked.svg"
          alt=""
          className="object-contain"
          width={image}
          height={image}
          aria-hidden
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
