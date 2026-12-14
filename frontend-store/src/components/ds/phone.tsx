"use client";

import { useId, useState } from "react";
import { FieldShell, surface, toAsciiDigits, type FieldForce, type FieldShellProps } from "./field";

/** Egypt's flag: red, white and black bands with the gold Eagle of Saladin (simplified for 26×18). */
export function EgyptFlag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 27 18" aria-hidden="true" focusable="false">
      <rect width="27" height="6" fill="#CE1126" />
      <rect y="6" width="27" height="6" fill="#FFFFFF" />
      <rect y="12" width="27" height="6" fill="#000000" />
      <g fill="#C09300">
        <path d="M13.5 6.55c-.5 0-.85.38-.85.86 0 .3.12.52.3.68l-.9.52c-.55.3-1.05.12-1.4-.15l.35 1.1c.3.35.8.45 1.2.32l-.4.95h3.4l-.4-.95c.4.13.9.03 1.2-.32l.35-1.1c-.35.27-.85.45-1.4.15l-.9-.52c.18-.16.3-.38.3-.68 0-.48-.35-.86-.85-.86z" />
        <rect x="12.1" y="10.75" width="2.8" height=".55" rx=".2" />
      </g>
    </svg>
  );
}

/**
 * Normalises what people type, paste or autofill into the national significant number after +20:
 * "01012345678", "+20 101 234 5678", "0020101…", "20101…" and Arabic digits all become "1012345678".
 * Only a recognised international or trunk prefix is removed; other digits are kept as typed.
 */
export function normalizeEgypt(raw: string) {
  let d = toAsciiDigits(raw).replace(/[^\d+]/g, "");
  if (d.startsWith("+20")) d = d.slice(3);
  else if (d.startsWith("0020")) d = d.slice(4);
  else if (d.startsWith("20") && d.length === 12) d = d.slice(2);
  d = d.replace(/\D/g, "");
  if (d.startsWith("0")) d = d.slice(1); // trunk prefix of local numbers (010…, 02…)
  return d.slice(0, 10);
}

/** Groups: mobile 10 1234 5678; Cairo/Alexandria landlines 2 1234 5678; other areas 40 123 4567. */
export function formatEgypt(d: string) {
  const groups = d.startsWith("1") ? [2, 4, 4] : /^[23]/.test(d) ? [1, 4, 4] : [2, 3, 4];
  const out: string[] = [];
  let i = 0;
  for (const g of groups) {
    if (i >= d.length) break;
    out.push(d.slice(i, i + g));
    i += g;
  }
  return out.join(" ");
}

export const isEgyptMobile = (d: string) => /^1[0125]\d{8}$/.test(d);

/**
 * Egyptian phone number: one field. Inside it, always left to right: flag · fixed +20 · the number.
 * The label and messages follow the interface; the number never mirrors.
 * Submits E.164 (+201012345678) through a hidden input, so the backend contract is unchanged.
 */
export function PhoneField({
  texts,
  defaultValue = "",
  force,
  disabled,
  name,
  error,
  ...shell
}: Omit<FieldShellProps, "error"> & {
  texts: { incomplete: string; notMobile: string; dialLabel: string };
  defaultValue?: string;
  force?: FieldForce;
  disabled?: boolean;
  name?: string;
  error?: string;
}) {
  const id = useId();
  const [digits, setDigits] = useState(normalizeEgypt(defaultValue));
  const [touched, setTouched] = useState(normalizeEgypt(defaultValue).length > 6);
  const autoError = touched && digits ? (digits.length < 10 ? texts.incomplete : !isEgyptMobile(digits) ? texts.notMobile : undefined) : undefined;
  const err = error ?? autoError;
  return (
    <FieldShell id={id} {...shell} error={err}>
      <div className="ds-control" dir="ltr" {...surface({ invalid: !!err, disabled, force, kind: "phone" })}>
        <EgyptFlag className="ds-phone__flag" />
        <span className="ds-affix ds-phone__dial t-num" aria-hidden="true">
          +20
        </span>
        <input
          id={id}
          className="ds-input ds-phone__number t-num"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          disabled={disabled}
          placeholder="10 1234 5678"
          value={formatEgypt(digits)}
          onChange={(e) => setDigits(normalizeEgypt(e.target.value))}
          onPaste={(e) => {
            e.preventDefault();
            setDigits(normalizeEgypt(e.clipboardData.getData("text")));
            setTouched(true);
          }}
          onBlur={() => setTouched(true)}
          aria-invalid={err ? true : undefined}
          aria-required={shell.required || undefined}
          aria-describedby={`${id}-dial ${id}-msg`}
        />
        <span id={`${id}-dial`} className="sr-only">
          {texts.dialLabel}
        </span>
        {name ? <input type="hidden" name={name} value={digits ? `+20${digits}` : ""} /> : null}
      </div>
    </FieldShell>
  );
}
