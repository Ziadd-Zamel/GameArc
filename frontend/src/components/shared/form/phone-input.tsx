"use client";

import type * as React from "react";
import { ZoneFlag } from "@/components/shared/zone-with-flag";
import { Input } from "@/components/ui/input";

type PhoneInputProps = Omit<React.ComponentProps<"input">, "type" | "dir"> & {
  /** The country the number belongs to: its flag and dial code are shown before the field and can't be changed. */
  zone: Zone;
};

/** The local part of a phone number, after the zone's fixed dial code (like Acwady's PhoneInputSelect with the country locked). */
export function PhoneInput({ zone, className, ...props }: PhoneInputProps) {
  return (
    // Phone numbers read left to right in both languages
    <div dir="ltr" className="flex w-full items-stretch gap-2">
      <span className="flex h-10 shrink-0 items-center gap-1.5 rounded-sm border border-border-default bg-surface-neutral px-3 text-sm font-medium text-strong">
        <ZoneFlag zone={zone} />
        {zone.dialCode}
      </span>
      <Input
        {...props}
        type="tel"
        inputMode="numeric"
        inputSize="dashboard"
        radius="sm"
        className={className}
      />
    </div>
  );
}
