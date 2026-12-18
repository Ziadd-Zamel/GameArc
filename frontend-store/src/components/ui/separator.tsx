"use client";

import * as React from "react";
import { cn } from "cn";
import { Separator as SeparatorPrimitive } from "radix-ui";

/*
 * GameArc divider: the shadcn/ui Separator in the kit's quiet hairline. Horizontal or vertical; with a
 * `label` it becomes a labelled divider ("or", "أو") with lines on both sides.
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  label,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & { label?: React.ReactNode }) {
  if (label)
    return (
      <div
        data-slot="separator"
        role={decorative ? undefined : "separator"}
        className={cn(
          "flex items-center gap-3 text-[14px] font-semibold text-fg-muted before:h-px before:flex-1 before:bg-line-subtle after:h-px after:flex-1 after:bg-line-subtle",
          className,
        )}
      >
        {label}
      </div>
    );
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-line-subtle data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className,
      )}
      {...props}
    />
  );
}

export { Separator };
