"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

function Checkbox({
  className,
  showInactiveIcon = true,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  showInactiveIcon?: boolean;
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group relative peer size-5 shrink-0 cursor-pointer rounded-sm border shadow-xs transition-shadow outline-none",
        "bg-[var(--bg-surface-neutral)] border-[var(--border-default)] dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)] ",
        "data-[state=checked]:bg-[var(--bg-brand-primary-strong)] dark:data-[state=checked]:bg-[var(--bg-brand-primary-strong)] data-[state=checked]:border-transparent",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {/* Inactive image */}
      {showInactiveIcon && (
        <Image
          src="/Icons/circle-check.svg"
          alt=""
          className="object-contain absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-data-[state=checked]:hidden!"
          width={12}
          height={12}
          aria-hidden
        />
      )}

      {/* Active image */}
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center w-full h-full"
      >
        <Image
          src="/Icons/circle-cheked.svg"
          alt=""
          className="object-contain"
          width={12}
          height={12}
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
