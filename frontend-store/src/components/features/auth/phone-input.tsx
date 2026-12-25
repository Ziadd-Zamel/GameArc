"use client";

import * as React from "react";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { latinDigits } from "@/lib/utils/latin-digits";

/* Egypt's flag, drawn (never an emoji, which some systems show as letters). Wrapped in its own box so the field's
   icon sizing (which makes a direct svg child a 20px square) never squeezes it out of its 3:2 shape. */
function EgyptFlag() {
  return (
    <span
      aria-hidden
      className="inline-flex h-[18px] w-[26px] flex-none overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(11_31_61/0.12)] in-data-[field-size=sm]:h-3.5 in-data-[field-size=sm]:w-[21px]"
    >
      <svg viewBox="0 0 26 18" preserveAspectRatio="none" className="block size-full">
        <rect width="26" height="6" fill="#ce1126" />
        <rect y="6" width="26" height="6" fill="#ffffff" />
        <rect y="12" width="26" height="6" fill="#000000" />
        <circle cx="13" cy="9" r="1.6" fill="#c09300" />
      </svg>
    </span>
  );
}

/**
 * Phone: flag · +2 · number (Egypt is written "+2 010…": the local number keeps its 0) in one field, always left to right (also on Arabic pages).
 * A pasted "+20 …" or "0020 …" is reduced to the local number.
 */
function PhoneInput({
  dialLabel,
  className,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & { dialLabel: string }) {
  return (
    // The prefix is part of the field: switched off with it
    <InputGroup dir="ltr" aria-disabled={props.disabled || undefined} className={className}>
      <InputGroupAddon className="gap-0">
        <EgyptFlag />
        <span className="ms-2.5 me-2" aria-label={dialLabel}>
          +2
        </span>
      </InputGroupAddon>
      <InputGroupInput
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        dir="ltr"
        className="font-semibold tracking-[0.03em] placeholder:tracking-[0.03em]"
        onChange={(e) => {
          const clean = normalizePhone(e.target.value);
          if (clean !== e.target.value && /^\d*$/.test(clean)) e.target.value = clean;
          onChange?.(e);
        }}
        {...props}
      />
    </InputGroup>
  );
}

/** Normalises a pasted Egyptian mobile number: "+20 101 234 5678" → "01012345678". */
function normalizePhone(value: string) {
  return latinDigits(value)
    .replace(/[\s-]/g, "")
    .replace(/^(\+20|0020)/, "0");
}

/** A saved number as the field shows it: "+201012345678" → "01012345678". */
const localPhone = (p: string | null) => (p ? p.replace(/^\+?20(?=1\d{9}$)/, "0") : "");

export { PhoneInput, EgyptFlag, localPhone, normalizePhone };
