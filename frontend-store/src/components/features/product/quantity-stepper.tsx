"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "cn";

import { fieldShape } from "@/components/ui/input";

const stepBtn =
  "grid size-9 flex-none place-items-center rounded-full bg-surface text-fg-strong shadow-[0_1px_2px_rgb(11_31_61/0.08),inset_0_0_0_1px_rgb(11_31_61/0.08)] outline-none transition-colors duration-(--duration-fast) hover:not-disabled:bg-accent-subtle hover:not-disabled:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-fg-disabled disabled:shadow-none [&>svg]:size-[18px] [&>svg]:stroke-[2.25]";

/* Quantity: − value + inside one 152px pill. */
function QuantityStepper({
  texts,
  value: controlled,
  defaultValue = 1,
  min = 1,
  max = 99,
  disabled,
  onValueChange,
  className,
  id,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  texts: { decrease: string; increase: string };
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onValueChange?: (v: number) => void;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const value = controlled ?? inner;
  const set = (v: number) => {
    const next = Math.min(max, Math.max(min, v));
    setInner(next);
    onValueChange?.(next);
  };
  return (
    <div
      data-slot="quantity-stepper"
      className={cn(
        fieldShape,
        "w-[152px] gap-0 px-1.5!",
        disabled && "cursor-not-allowed opacity-55",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        className={stepBtn}
        aria-label={texts.decrease}
        disabled={disabled || value <= min}
        onClick={() => set(value - 1)}
      >
        <Minus aria-hidden />
      </button>
      <input
        id={id}
        inputMode="numeric"
        dir="ltr"
        disabled={disabled}
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""));
          if (!Number.isNaN(n)) set(n);
        }}
        className="h-full w-0 flex-1 bg-transparent text-center text-[17px] font-bold text-fg-strong tabular-nums outline-none disabled:cursor-not-allowed"
      />
      <button
        type="button"
        className={stepBtn}
        aria-label={texts.increase}
        disabled={disabled || value >= max}
        onClick={() => set(value + 1)}
      >
        <Plus aria-hidden />
      </button>
    </div>
  );
}

export { QuantityStepper };
