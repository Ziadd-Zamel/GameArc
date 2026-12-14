"use client";

import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./button";

/*
 * Input anatomy, shared by the whole family:
 *   label row  (label, required * or "(optional)", optional label action)   7px
 *   field      (52px soft well; leading zone · value · trailing zone)
 *   message    (helper | error | warning | correct format | verified)       6px
 *
 * States, identical everywhere: default · hover · focus · filled · invalid · disabled · read-only.
 * "Correct format" and "verified" are messages, never a green field: a valid email is not a verified one.
 */

export type FieldForce = "hover" | "focus";
export type MessageTone = "help" | "error" | "warning" | "format" | "verified";

export type FieldShellProps = {
  label: string;
  required?: boolean;
  /** Text after the label for optional fields, e.g. "اختياري". */
  optional?: string;
  helper?: ReactNode;
  error?: ReactNode;
  /** Shown instead of the helper when the format is correct. Neutral, no colour. */
  formatOk?: ReactNode;
  /** Only after a real verification (OTP, account lookup). */
  verified?: ReactNode;
  warning?: ReactNode;
  labelAction?: ReactNode;
  /** Content at the end of the message line (e.g. a character count). */
  messageEnd?: ReactNode;
  className?: string;
};

export function FieldMessage({
  id,
  error,
  warning,
  verified,
  formatOk,
  helper,
  end,
  live,
}: {
  id: string;
  error?: ReactNode;
  warning?: ReactNode;
  verified?: ReactNode;
  formatOk?: ReactNode;
  helper?: ReactNode;
  end?: ReactNode;
  live?: boolean;
}) {
  const tone: MessageTone | null = error
    ? "error"
    : warning
      ? "warning"
      : verified
        ? "verified"
        : formatOk
          ? "format"
          : helper
            ? "help"
            : null;
  const text = error ?? warning ?? verified ?? formatOk ?? helper;
  const Icon =
    tone === "error"
      ? AlertCircle
      : tone === "warning"
        ? AlertTriangle
        : tone === "verified"
          ? ShieldCheck
          : null;
  return (
    <div
      id={id}
      className="ds-msg"
      data-tone={tone ?? undefined}
      aria-live={live ? "polite" : undefined}
    >
      {Icon ? <Icon aria-hidden="true" /> : null}
      {text ? <span>{text}</span> : null}
      {end ? <span className="ds-msg__end">{end}</span> : null}
    </div>
  );
}

export function FieldShell({
  id,
  labelId,
  label,
  required,
  optional,
  helper,
  error,
  formatOk,
  verified,
  warning,
  labelAction,
  messageEnd,
  className,
  asGroup,
  live,
  children,
}: FieldShellProps & {
  id: string;
  labelId?: string;
  asGroup?: boolean;
  live?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("ds-field", className)}
      role={asGroup ? "group" : undefined}
      aria-labelledby={asGroup ? labelId : undefined}
    >
      <div className="ds-field__head">
        {asGroup ? (
          <span id={labelId} className="ds-label">
            {label}
            <LabelMark required={required} optional={optional} />
          </span>
        ) : (
          <label id={labelId} htmlFor={id} className="ds-label">
            {label}
            <LabelMark required={required} optional={optional} />
          </label>
        )}
        {labelAction ? (
          <span className="ds-field__action">{labelAction}</span>
        ) : null}
      </div>
      {children}
      <FieldMessage
        id={`${id}-msg`}
        error={error}
        warning={warning}
        verified={verified}
        formatOk={formatOk}
        helper={helper}
        end={messageEnd}
        live={live}
      />
    </div>
  );
}

function LabelMark({
  required,
  optional,
}: {
  required?: boolean;
  optional?: string;
}) {
  if (required)
    return (
      <span className="ds-label__req" aria-hidden="true">
        *
      </span>
    );
  if (optional) return <span className="ds-label__opt">({optional})</span>;
  return null;
}

/** Field surface attributes: the same for every input. */
export function surface(p: {
  invalid?: boolean;
  disabled?: boolean;
  force?: FieldForce;
  kind?: string;
}) {
  return {
    "data-invalid": p.invalid || undefined,
    "data-disabled": p.disabled || undefined,
    "data-force": p.force,
    "data-kind": p.kind,
  } as const;
}

export function aria(id: string, p: { invalid?: boolean; required?: boolean }) {
  return {
    "aria-invalid": p.invalid || undefined,
    "aria-required": p.required || undefined,
    "aria-describedby": `${id}-msg`,
  } as const;
}

type BaseInput = FieldShellProps &
  Omit<ComponentProps<"input">, "size" | "className" | "required"> & {
    force?: FieldForce;
    leading?: ReactNode;
    trailing?: ReactNode;
    /** Text inside the field before / after the value (https://, %, EGP). Secondary, no container. */
    prefix?: string;
    suffix?: string;
    /** "ltr" for emails, codes, IDs, URLs and numbers; "auto" for names and free text. */
    valueDir?: "ltr" | "auto";
  };

/** The base input. Every other text-like input is this one, configured. */
export function TextField({
  label,
  required,
  optional,
  helper,
  error,
  formatOk,
  verified,
  warning,
  labelAction,
  messageEnd,
  className,
  force,
  leading,
  trailing,
  prefix,
  suffix,
  valueDir = "auto",
  ...input
}: BaseInput) {
  const id = useId();
  const fid = input.id ?? id;
  return (
    <FieldShell
      id={fid}
      label={label}
      required={required}
      optional={optional}
      helper={helper}
      error={error}
      formatOk={formatOk}
      verified={verified}
      warning={warning}
      labelAction={labelAction}
      messageEnd={messageEnd}
      className={className}
    >
      <div
        className="ds-control"
        {...surface({ invalid: !!error, disabled: input.disabled, force })}
        dir={
          prefix || suffix
            ? valueDir === "ltr"
              ? "ltr"
              : undefined
            : undefined
        }
      >
        {leading ? <span className="ds-control__lead">{leading}</span> : null}
        {prefix ? (
          <span className="ds-affix" aria-hidden="true">
            {prefix}
          </span>
        ) : null}
        <input
          id={fid}
          className="ds-input"
          dir={valueDir}
          required={required}
          {...aria(fid, { invalid: !!error, required })}
          {...input}
        />
        {suffix ? (
          <span className="ds-affix" aria-hidden="true">
            {suffix}
          </span>
        ) : null}
        {trailing ? (
          <span className="ds-control__trail">{trailing}</span>
        ) : null}
      </div>
    </FieldShell>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Email: typed left to right; syntax is checked on blur. A correct format is never called "verified". */
export function EmailField({
  texts,
  defaultValue = "",
  verified,
  error,
  ...props
}: Omit<BaseInput, "type" | "valueDir" | "defaultValue"> & {
  defaultValue?: string;
  texts: { invalid: string; formatOk?: string };
}) {
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(!!defaultValue);
  const syntaxBad = touched && value !== "" && !EMAIL.test(value);
  return (
    <TextField
      type="email"
      inputMode="email"
      autoComplete="email"
      spellCheck={false}
      autoCapitalize="off"
      {...props}
      valueDir="ltr"
      value={value}
      onChange={(e) => setValue(e.target.value.trim())}
      onBlur={() => setTouched(true)}
      error={error ?? (syntaxBad ? texts.invalid : undefined)}
      verified={verified}
      formatOk={
        !syntaxBad && !verified && touched && value && texts.formatOk
          ? texts.formatOk
          : undefined
      }
    />
  );
}

/** Password: the same field; a recognisable eye toggle with a 40px target. */
export function PasswordField({
  labels,
  defaultVisible,
  ...props
}: Omit<BaseInput, "type" | "trailing" | "valueDir"> & {
  labels: { show: string; hide: string };
  defaultVisible?: boolean;
}) {
  const [shown, setShown] = useState(!!defaultVisible);
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoComplete={props.autoComplete ?? "current-password"}
      valueDir="ltr"
      spellCheck={false}
      trailing={
        <button
          type="button"
          className="ds-control__btn"
          aria-label={shown ? labels.hide : labels.show}
          aria-pressed={shown}
          title={shown ? labels.hide : labels.show}
          onClick={() => setShown((s) => !s)}
          disabled={props.disabled}
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      }
    />
  );
}

/** Arabic-Indic and Persian digits to ASCII, so "٣٢٥" and "325" are the same number. */
export const toAsciiDigits = (s: string) =>
  s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/** Whole number with a range. Accepts Arabic digits; checks the range on blur. */
export function NumberField({
  min,
  max,
  texts,
  defaultValue = "",
  ...props
}: Omit<BaseInput, "type" | "valueDir" | "defaultValue" | "min" | "max"> & {
  min: number;
  max: number;
  defaultValue?: string;
  texts: { range: string };
}) {
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(!!defaultValue);
  const n = Number(value);
  const bad = touched && value !== "" && (n < min || n > max);
  return (
    <TextField
      {...props}
      type="text"
      inputMode="numeric"
      valueDir="ltr"
      className={cn("t-num", props.className)}
      value={value}
      onChange={(e) =>
        setValue(toAsciiDigits(e.target.value).replace(/\D/g, "").slice(0, 9))
      }
      onBlur={() => setTouched(true)}
      error={props.error ?? (bad ? texts.range : undefined)}
    />
  );
}

/** Order ID: uppercase, no spaces, a fixed shape (GA-XXXXXX). */
export function OrderIdField({
  texts,
  defaultValue = "",
  ...props
}: Omit<BaseInput, "valueDir" | "defaultValue"> & {
  defaultValue?: string;
  texts: { invalid: string };
}) {
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(!!defaultValue);
  const bad = touched && value !== "" && !/^GA-[A-Z0-9]{6}$/.test(value);
  return (
    <TextField
      {...props}
      valueDir="ltr"
      autoComplete="off"
      spellCheck={false}
      autoCapitalize="characters"
      className={cn("t-code", props.className)}
      value={value}
      onChange={(e) => {
        let v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
        if (/^GA[A-Z0-9]/.test(v)) v = `GA-${v.slice(2)}`;
        setValue(v.slice(0, 9));
      }}
      onBlur={() => setTouched(true)}
      error={props.error ?? (bad ? texts.invalid : undefined)}
    />
  );
}

/** Textarea: the same surface, grows by hand; optional character count at the end of the message line. */
export function TextareaField({
  label,
  required,
  optional,
  helper,
  error,
  className,
  force,
  maxLength,
  defaultValue = "",
  ...rest
}: FieldShellProps &
  Omit<
    ComponentProps<"textarea">,
    "className" | "defaultValue" | "required"
  > & { force?: FieldForce; defaultValue?: string }) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      optional={optional}
      helper={helper}
      error={error}
      className={className}
      messageEnd={
        maxLength ? (
          <bdi
            dir="ltr"
            className="t-num"
          >{`${value.length}/${maxLength}`}</bdi>
        ) : undefined
      }
    >
      <div
        className="ds-control"
        {...surface({
          invalid: !!error,
          disabled: rest.disabled,
          force,
          kind: "textarea",
        })}
      >
        <textarea
          id={id}
          className="ds-textarea"
          dir="auto"
          maxLength={maxLength}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required={required}
          {...aria(id, { invalid: !!error, required })}
          {...rest}
        />
      </div>
    </FieldShell>
  );
}

/** Read-only information: the whole value is shown and wraps; it is selectable and focusable, never cut off. */
export function ReadOnlyField({
  label,
  value,
  helper,
  valueDir = "auto",
  className,
}: {
  label: string;
  value: string;
  helper?: ReactNode;
  valueDir?: "ltr" | "auto";
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("ds-field", className)}>
      <div className="ds-field__head">
        <span id={`${id}-l`} className="ds-label">
          {label}
        </span>
      </div>
      <div
        className="ds-control"
        data-readonly=""
        role="textbox"
        aria-readonly="true"
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-msg`}
        tabIndex={0}
      >
        <bdi className="ds-readonly__value" dir={valueDir}>
          {value}
        </bdi>
        <span className="ds-control__trail">
          <Lock width={18} height={18} aria-hidden="true" />
        </span>
      </div>
      <FieldMessage id={`${id}-msg`} helper={helper} />
    </div>
  );
}

/** Copyable value (gift code, link): read-only text with a copy action and an announced confirmation. */
export function CopyField({
  label,
  value,
  helper,
  texts,
  className,
}: {
  label: string;
  value: string;
  helper?: ReactNode;
  texts: { copy: string; copied: string };
  className?: string;
}) {
  const id = useId();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className={cn("ds-field", className)}>
      <div className="ds-field__head">
        <label htmlFor={id} className="ds-label">
          {label}
        </label>
      </div>
      <div className="ds-control" dir="ltr">
        <input
          id={id}
          className="ds-input t-code"
          dir="ltr"
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          aria-describedby={`${id}-msg`}
        />
        <span className="ds-control__trail">
          <button
            type="button"
            className="ds-control__btn"
            data-done={done || undefined}
            aria-label={done ? texts.copied : texts.copy}
            title={texts.copy}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(value);
              } catch {
                /* clipboard blocked: the value stays selectable */
              }
              setDone(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setDone(false), 2000);
            }}
          >
            {done ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
        </span>
      </div>
      <FieldMessage
        id={`${id}-msg`}
        helper={done ? texts.copied : helper}
        live
      />
    </div>
  );
}

/**
 * Store search: fully rounded, icon at the logical start, clear only when there is a query, Escape clears,
 * optional loading and an optional lime submit button inside the field (text only; the icon stays at the start).
 * The query keeps its own direction: Arabic stays right-aligned, English left.
 */
export function SearchField({
  label,
  clearLabel,
  loadingLabel,
  force,
  loading,
  submitLabel,
  onSearch,
  onValueChange,
  className,
  defaultValue = "",
  ...input
}: Omit<ComponentProps<"input">, "className" | "defaultValue" | "size"> & {
  label: string;
  clearLabel: string;
  loadingLabel?: string;
  force?: FieldForce;
  loading?: boolean;
  submitLabel?: string;
  onSearch?: (q: string) => void;
  /** Added 2026-12-14: every change, typing and clearing included (live suggestions). */ onValueChange?: (
    q: string,
  ) => void;
  className?: string;
  defaultValue?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [value, setOwn] = useState(defaultValue);
  const setValue = (v: string) => {
    setOwn(v);
    onValueChange?.(v);
  };
  return (
    <form
      role="search"
      className={cn("ds-field", className)}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.(value.trim());
      }}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className="ds-control"
        {...surface({ disabled: input.disabled, force, kind: "search" })}
        data-submit={submitLabel ? "" : undefined}
      >
        <span className="ds-control__lead">
          <Search aria-hidden="true" />
        </span>
        <input
          ref={ref}
          id={id}
          className="ds-input"
          type="search"
          dir="auto"
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          aria-busy={loading || undefined}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.preventDefault();
              setValue("");
            }
          }}
          {...input}
        />
        {loading ? (
          <span
            className="ds-control__spinner"
            role="status"
            aria-label={loadingLabel}
          />
        ) : null}
        {value && !input.disabled ? (
          <span className="ds-control__trail">
            <button
              type="button"
              className="ds-control__btn"
              aria-label={clearLabel}
              title={clearLabel}
              onClick={() => {
                setValue("");
                ref.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </button>
          </span>
        ) : null}
        {submitLabel ? (
          <Button
            type="submit"
            size="lg"
            className="ds-search__submit"
            disabled={input.disabled}
          >
            {submitLabel}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
