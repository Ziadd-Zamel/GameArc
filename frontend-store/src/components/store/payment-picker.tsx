"use client";

import { Check } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type PaymentMethod = {
  id: string;
  name: string;
  note?: string;
  logo: ReactNode;
  disabled?: boolean;
};

/** Payment methods as radio cards: logo, name, fee or speed note. */
export default function PaymentPicker({
  methods,
  value,
  onValueChange,
  className,
}: {
  methods: PaymentMethod[];
  value?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={cn("grid gap-3 sm:grid-cols-2", className)}
    >
      {methods.map((m) => (
        <RadioGroupPrimitive.Item
          key={m.id}
          value={m.id}
          disabled={m.disabled}
          className={cn(
            "group flex cursor-pointer items-center gap-3 rounded-lg bg-surface-raised p-3 text-start outline-none",
            "ring-1 ring-border-default transition-shadow hover:ring-border-weaker",
            "data-[state=checked]:ring-2 data-[state=checked]:ring-primary-500 focus-visible:ring-2 focus-visible:ring-primary-500",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md bg-surface-neutral">
            {m.logo}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-strong">
              {m.name}
            </span>
            {m.note ? (
              <span className="block text-[13px] text-weaker">{m.note}</span>
            ) : null}
          </span>
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full ring-1 ring-border-weak group-data-[state=checked]:bg-primary-500 group-data-[state=checked]:ring-primary-500">
            <Check className="hidden size-3 stroke-[3.5] text-white group-data-[state=checked]:block" />
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
