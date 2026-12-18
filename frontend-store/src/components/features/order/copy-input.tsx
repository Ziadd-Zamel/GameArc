"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

/* Read-only value with a copy button inside the field (an order number, a link). */
function CopyInput({
  value,
  texts,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "readOnly"> & {
  value: string;
  texts: { copy: string; copied: string };
}) {
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <InputGroup className={className}>
      <InputGroupInput
        value={value}
        readOnly
        dir="ltr"
        className="tracking-[0.04em] tabular-nums"
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          aria-label={done ? texts.copied : texts.copy}
          data-done={done}
          onClick={() =>
            navigator.clipboard?.writeText(value).then(
              () => setDone(true),
              () => undefined,
            )
          }
        >
          {done ? <Check aria-hidden /> : <Copy aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
      <span className="sr-only" aria-live="polite">
        {done ? texts.copied : ""}
      </span>
    </InputGroup>
  );
}

export { CopyInput };
