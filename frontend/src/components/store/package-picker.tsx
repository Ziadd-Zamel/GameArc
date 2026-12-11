"use client";

import { Check } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type Pack = {
  id: string;
  amount: string;
  bonus?: string;
  price: string;
  oldPrice?: string;
  ribbon?: string;
  icon?: ReactNode;
};

/**
 * Top-up pack picker. Each pack is a radio: amount on top, price on its own band at the bottom,
 * old price struck beside it. The selected pack gets a royal outline and a tick.
 */
export default function PackagePicker({
  packs,
  value,
  onValueChange,
  className,
}: {
  packs: Pack[];
  value?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {packs.map((p) => (
        <RadioGroupPrimitive.Item
          key={p.id}
          value={p.id}
          className={cn(
            "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg bg-surface-raised text-center shadow-xs outline-none",
            "ring-1 ring-border-default transition-[box-shadow,transform] duration-150 hover:ring-border-weaker",
            "data-[state=checked]:ring-2 data-[state=checked]:ring-primary-500",
            "focus-visible:ring-2 focus-visible:ring-primary-500",
          )}
        >
          {p.ribbon ? (
            <span className="absolute top-0 start-0 rounded-ee-md bg-cta px-2 py-0.5 text-xs font-bold text-on-cta">
              {p.ribbon}
            </span>
          ) : null}
          <span className="absolute top-2 end-2 hidden size-5 items-center justify-center rounded-full bg-primary-500 text-white group-data-[state=checked]:flex">
            <Check className="size-3 stroke-[3.5]" />
          </span>

          <span className="flex flex-1 flex-col items-center gap-1.5 px-3 pt-6 pb-4">
            {p.icon ? (
              <span className="flex h-10 items-center [&_img]:h-10 [&_svg]:size-9">
                {p.icon}
              </span>
            ) : null}
            <span className="text-base font-bold text-strong" dir="ltr">
              {p.amount}
            </span>
            {p.bonus ? (
              <span
                className="rounded-full bg-brand-primary-weakest px-2 py-0.5 text-xs font-semibold text-brand-primary"
                
              >
                {p.bonus}
              </span>
            ) : null}
          </span>

          <span className="flex items-baseline justify-center gap-2 bg-surface-neutral px-3 py-2.5 transition-colors group-data-[state=checked]:bg-brand-primary-weakest">
            <span className="text-[15px] font-bold text-brand-primary">
              {p.price}
            </span>
            {p.oldPrice ? (
              <span className="text-[13px] text-weakest line-through">
                {p.oldPrice}
              </span>
            ) : null}
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
