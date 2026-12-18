"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

/**
 * Search: a pill with a search icon, a clear button once something is typed, a spinner while loading
 * and, optionally, a lime submit attached to the end of the field (full height, square inner side).
 * Search keeps its resting edge while typing (no focus border).
 */
function SearchInput({
  clearLabel,
  submitLabel,
  loading = false,
  loadingLabel,
  defaultValue,
  className,
  force,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "defaultValue"> & {
  clearLabel: string;
  submitLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  defaultValue?: string;
  force?: "hover" | "focus";
}) {
  const [value, setValue] = React.useState(defaultValue ?? "");
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <InputGroup
      data-force={force}
      className={cn(
        "has-[[data-slot=input-group-control]:focus]:shadow-none data-[force=focus]:shadow-none",
        submitLabel && "overflow-hidden pe-0",
        className,
      )}
    >
      <InputGroupAddon>
        <Search aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={ref}
        type="search"
        dir="auto"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        {...props}
      />
      <InputGroupAddon align="inline-end" className={cn(submitLabel && "me-1")}>
        {loading ? (
          <span
            role="status"
            aria-label={loadingLabel}
            className="block size-[18px] animate-spin rounded-full border-2 border-[rgb(46_111_214/0.22)] border-t-royal"
          />
        ) : value ? (
          <InputGroupButton
            aria-label={clearLabel}
            onClick={() => {
              setValue("");
              ref.current?.focus();
            }}
          >
            <X aria-hidden />
          </InputGroupButton>
        ) : null}
      </InputGroupAddon>
      {submitLabel ? (
        <Button
          type="submit"
          className="order-last h-auto! self-stretch rounded-s-none! rounded-e-full px-[22px] shadow-none! is-hover:translate-y-0 is-focus:ring-0 is-focus:shadow-[inset_0_0_0_2px_var(--navy)]!"
        >
          {submitLabel}
        </Button>
      ) : null}
    </InputGroup>
  );
}

export { SearchInput };
