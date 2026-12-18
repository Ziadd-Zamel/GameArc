import * as React from "react";
import { cn } from "cn";

import { fieldStates, fieldText } from "@/components/ui/input";

/*
 * GameArc textarea: the shadcn/ui Textarea restyled to the approved inputs. Same surface and states as
 * the input; multi-line keeps proportional 20px corners instead of the pill.
 */
function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea"> & { "data-force"?: "hover" | "focus" }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "block min-h-[120px] w-full min-w-0 resize-y rounded-[20px] bg-field px-5 py-3.5 text-[16px] leading-[1.6] text-fg-strong outline-none transition-[box-shadow,opacity] duration-(--duration-fast)",
        fieldText,
        "leading-[1.6]",
        fieldStates,
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
