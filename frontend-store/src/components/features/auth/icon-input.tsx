import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

/* A field with its icon inside, for forms without visible labels (the checkout). Give it a screen-reader label. While
   empty, an Arabic placeholder reads in the page direction even when the value is typed left to right. */
export function IconInput({
  icon: Icon,
  className,
  ...props
}: React.ComponentProps<"input"> & { icon: LucideIcon }) {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Icon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput {...props} className={cn("rtl:placeholder-shown:[direction:rtl]", className)} />
    </InputGroup>
  );
}
