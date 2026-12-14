"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FieldMessage,
  FieldShell,
  surface,
  toAsciiDigits,
  type FieldForce,
  type FieldShellProps,
} from "./field";

/**
 * Currency amount. The digits are always left to right with thousands separators; the currency sits where
 * the language puts it ("EGP 1,250" in English, "1,250 ج.م" in Arabic). Stores a plain decimal string.
 */
export function CurrencyField({
  currency,
  currencyPosition,
  min,
  max,
  texts,
  defaultValue = "",
  force,
  disabled,
  ...shell
}: FieldShellProps & {
  currency: string;
  currencyPosition: "before" | "after";
  min: number;
  max: number;
  texts: { range: string };
  defaultValue?: string;
  force?: FieldForce;
  disabled?: boolean;
}) {
  const id = useId();
  const [raw, setRaw] = useState(defaultValue);
  const [touched, setTouched] = useState(!!defaultValue);
  const n = Number(raw);
  const err =
    shell.error ??
    (touched && raw !== "" && (n < min || n > max) ? texts.range : undefined);
  const display =
    raw === ""
      ? ""
      : (() => {
          const [i, d] = raw.split(".");
          const int = Number(i || "0").toLocaleString("en-US");
          return d !== undefined ? `${int}.${d}` : int;
        })();
  const cur = (
    <span className="ds-affix" aria-hidden="true">
      {currency}
    </span>
  );
  return (
    <FieldShell id={id} {...shell} error={err}>
      <div
        className="ds-control"
        {...surface({ invalid: !!err, disabled, force })}
      >
        {currencyPosition === "before" ? cur : null}
        <input
          id={id}
          className="ds-input t-num"
          dir="ltr"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          placeholder="0.00"
          value={display}
          onChange={(e) => {
            let v = toAsciiDigits(e.target.value)
              .replace(/٫/g, ".")
              .replace(/[^\d.]/g, "");
            const [i, ...rest] = v.split(".");
            v = rest.length ? `${i}.${rest.join("").slice(0, 2)}` : i;
            setRaw(v.replace(/^0+(?=\d)/, "").slice(0, 12));
          }}
          onBlur={() => setTouched(true)}
          aria-invalid={err ? true : undefined}
          aria-describedby={`${id}-cur ${id}-msg`}
        />
        <span id={`${id}-cur`} className="sr-only">
          {currency}
        </span>
        {currencyPosition === "after" ? cur : null}
      </div>
    </FieldShell>
  );
}

/** Quantity stepper: − value +, typed or stepped, clamped to min…max. Digits and order never mirror. */
export function QuantityStepper({
  label,
  min = 1,
  max = 10,
  defaultValue = 1,
  texts,
  helper,
  disabled,
  className,
  onValueChange,
}: {
  label: string;
  min?: number;
  max?: number;
  defaultValue?: number;
  texts: { decrease: string; increase: string; limit: string };
  helper?: string;
  disabled?: boolean;
  className?: string;
  /** Called with the clamped value whenever it changes. */ onValueChange?: (
    value: number,
  ) => void;
}) {
  const id = useId();
  const [v, setV] = useState(defaultValue);
  const [text, setText] = useState(String(defaultValue));
  const set = (n: number) => {
    const c = Math.min(max, Math.max(min, n));
    setV(c);
    setText(String(c));
    if (c !== v) onValueChange?.(c);
  };
  return (
    <div className={cn("ds-field", className)}>
      <div className="ds-field__head">
        <label htmlFor={id} className="ds-label">
          {label}
        </label>
      </div>
      <div
        className="ds-control"
        dir="ltr"
        {...surface({ disabled, kind: "stepper" })}
      >
        <button
          type="button"
          className="ds-stepper__btn"
          aria-label={texts.decrease}
          disabled={disabled || v <= min}
          onClick={() => set(v - 1)}
        >
          <Minus aria-hidden="true" />
        </button>
        <input
          id={id}
          className="ds-input ds-stepper__value t-num"
          role="spinbutton"
          inputMode="numeric"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={v}
          aria-describedby={`${id}-msg`}
          disabled={disabled}
          value={text}
          onChange={(e) =>
            setText(
              toAsciiDigits(e.target.value).replace(/\D/g, "").slice(0, 3),
            )
          }
          onBlur={() => set(Number(text) || min)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              set(v + 1);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              set(v - 1);
            }
          }}
        />
        <button
          type="button"
          className="ds-stepper__btn"
          aria-label={texts.increase}
          disabled={disabled || v >= max}
          onClick={() => set(v + 1)}
        >
          <Plus aria-hidden="true" />
        </button>
      </div>
      <FieldMessage
        id={`${id}-msg`}
        helper={v >= max ? texts.limit : helper}
        live
      />
    </div>
  );
}

/**
 * One-time code: one real input (one-time-code autofill, paste, numeric keyboard, normal deletion) drawn
 * as separate cells. Always left to right.
 */
export function OtpField({
  label,
  length = 6,
  defaultValue = "",
  error,
  helper,
  disabled,
  force,
  className,
}: {
  label: string;
  length?: number;
  defaultValue?: string;
  error?: string;
  helper?: string;
  disabled?: boolean;
  force?: boolean;
  className?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const active =
    (focused || force) && !disabled ? Math.min(value.length, length - 1) : -1;
  return (
    <div className={cn("ds-field", className)}>
      <div className="ds-field__head">
        <label htmlFor={id} className="ds-label">
          {label}
        </label>
      </div>
      <div
        className="ds-otp"
        dir="ltr"
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onClick={() => ref.current?.focus()}
      >
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="ds-otp__cell"
            data-active={i === active ? "" : undefined}
            aria-hidden="true"
          >
            {value[i] ?? ""}
          </span>
        ))}
        <input
          ref={ref}
          id={id}
          className="ds-otp__input"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          disabled={disabled}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) =>
            setValue(
              toAsciiDigits(e.target.value).replace(/\D/g, "").slice(0, length),
            )
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-msg`}
        />
      </div>
      <FieldMessage id={`${id}-msg`} error={error} helper={helper} />
    </div>
  );
}
