"use client";

import { AlertCircle, Check, Info, Minus } from "lucide-react";
import { Checkbox as CheckboxP, RadioGroup as RadioP, Switch as SwitchP } from "radix-ui";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { IconBox } from "./display";

/** Review-only: shows a state without interacting. */
export type ChoiceForce = "hover" | "focus";

/* ------------------------------------------------------------------------------------------------ */
/* Checkbox                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

type CheckboxProps = Omit<ComponentProps<typeof CheckboxP.Root>, "children"> & {
  label: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  /** Id of an error message elsewhere (e.g. a group error) to announce with the box. */
  errorId?: string;
  force?: ChoiceForce;
};

/**
 * 20px rounded square. The label and description are one click target; the box is named by the label
 * only, and the description is announced as its description. Indeterminate shows a dash.
 * Consent and marketing boxes must start unchecked in real flows.
 */
export function Checkbox({ label, description, invalid, errorId, force, className, ...props }: CheckboxProps) {
  const id = useId();
  const describedBy = [description ? `${id}-d` : null, errorId ?? null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("ds-choice", className)} data-disabled={props.disabled || undefined} data-force={force}>
      <CheckboxP.Root id={id} className="ds-check" data-invalid={invalid || undefined} aria-invalid={invalid || undefined} aria-labelledby={`${id}-t`} aria-describedby={describedBy} {...props}>
        <CheckboxP.Indicator className="ds-check__mark">
          <Check className="ds-check__tick" aria-hidden="true" />
          <Minus className="ds-check__dash" aria-hidden="true" />
        </CheckboxP.Indicator>
      </CheckboxP.Root>
      <label htmlFor={id} className="ds-choice__text">
        <span id={`${id}-t`} className="ds-choice__title">
          {label}
        </span>
        {description ? (
          <span id={`${id}-d`} className="ds-choice__desc">
            {description}
          </span>
        ) : null}
      </label>
    </div>
  );
}

export type ChoiceOption = { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean };

/**
 * A group of checkboxes under one legend, with an optional select-all box that shows the indeterminate
 * state when only some options are chosen. Disabled options are never changed by select-all.
 */
export function CheckboxGroup({
  legend,
  options,
  defaultValue = [],
  selectAll,
  error,
  className,
}: {
  legend: ReactNode;
  options: ChoiceOption[];
  defaultValue?: string[];
  /** Label of the select-all box; omit for a plain group. */
  selectAll?: ReactNode;
  error?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [value, setValue] = useState<string[]>(defaultValue);
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  const chosen = enabled.filter((v) => value.includes(v));
  const all = chosen.length === enabled.length && enabled.length > 0;
  const toggle = (v: string, on: boolean) => setValue((cur) => (on ? [...cur, v] : cur.filter((x) => x !== v)));
  const items = options.map((o) => (
    <Checkbox
      key={o.value}
      label={o.label}
      description={o.description}
      disabled={o.disabled}
      checked={value.includes(o.value)}
      onCheckedChange={(c) => toggle(o.value, c === true)}
      invalid={!!error}
      errorId={error ? `${id}-e` : undefined}
    />
  ));
  return (
    <fieldset className={cn("ds-fieldset", className)}>
      <legend className="ds-label">{legend}</legend>
      {selectAll ? (
        <>
          <Checkbox
            label={selectAll}
            checked={all ? true : chosen.length ? "indeterminate" : false}
            onCheckedChange={(c) => setValue((cur) => (c === true ? Array.from(new Set([...cur, ...enabled])) : cur.filter((v) => !enabled.includes(v))))}
          />
          <div className="ds-choice-list">{items}</div>
        </>
      ) : (
        items
      )}
      {error ? (
        <p id={`${id}-e`} className="ds-group-error">
          <AlertCircle aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* Radio                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

/** Simple radio group. Arrow keys move and select (Radix, direction aware). */
export function RadioGroup({
  label,
  options,
  defaultValue,
  orientation = "vertical",
  force,
  error,
  className,
}: {
  label: ReactNode;
  options: ChoiceOption[];
  defaultValue?: string;
  orientation?: "vertical" | "horizontal";
  force?: { value: string; state: ChoiceForce };
  error?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("ds-fieldset", className)}>
      <span id={`${id}-l`} className="ds-label">
        {label}
      </span>
      <RadioP.Root
        defaultValue={defaultValue}
        orientation={orientation}
        className="ds-radio-group"
        data-orientation={orientation}
        aria-labelledby={`${id}-l`}
        aria-describedby={error ? `${id}-e` : undefined}
        aria-invalid={error ? true : undefined}
      >
        {options.map((o) => (
          <div key={o.value} className="ds-choice" data-disabled={o.disabled || undefined} data-force={force?.value === o.value ? force.state : undefined}>
            <RadioP.Item id={`${id}-${o.value}`} value={o.value} disabled={o.disabled} className="ds-radio" aria-labelledby={`${id}-${o.value}-t`} aria-describedby={o.description ? `${id}-${o.value}-d` : undefined}>
              <RadioP.Indicator className="ds-radio__dot" />
            </RadioP.Item>
            <label htmlFor={`${id}-${o.value}`} className="ds-choice__text">
              <span id={`${id}-${o.value}-t`} className="ds-choice__title">
                {o.label}
              </span>
              {o.description ? (
                <span id={`${id}-${o.value}-d`} className="ds-choice__desc">
                  {o.description}
                </span>
              ) : null}
            </label>
          </div>
        ))}
      </RadioP.Root>
      {error ? (
        <p id={`${id}-e`} className="ds-group-error">
          <AlertCircle aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type RadioCardOption = ChoiceOption & {
  icon?: ReactNode;
  /** Extra information at the end of the card: a price, a time, a badge. */
  trailing?: ReactNode;
  /** Why the option can't be chosen; shown under the text. */
  reason?: ReactNode;
};

/**
 * Radio cards for choices that carry more information (icon, description, price). The whole card is the
 * target; selection is a royal edge on a soft royal tint plus the filled radio.
 */
export function RadioCardGroup({
  label,
  options,
  defaultValue,
  columns = 1,
  force,
  className,
}: {
  label: ReactNode;
  options: RadioCardOption[];
  defaultValue?: string;
  columns?: 1 | 2;
  force?: { value: string; state: ChoiceForce };
  className?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  return (
    <div className={cn("ds-fieldset", className)}>
      <span id={`${id}-l`} className="ds-label">
        {label}
      </span>
      <RadioP.Root value={value} onValueChange={setValue} className="ds-rcards" data-columns={columns} aria-labelledby={`${id}-l`}>
        {options.map((o) => {
          const oid = `${id}-${o.value}`;
          const described = [o.description ? `${oid}-d` : null, o.reason ? `${oid}-r` : null].filter(Boolean).join(" ") || undefined;
          return (
            <label
              key={o.value}
              htmlFor={oid}
              className="ds-rcard"
              data-checked={value === o.value || undefined}
              data-disabled={o.disabled || undefined}
              data-force={force?.value === o.value ? force.state : undefined}
            >
              <RadioP.Item id={oid} value={o.value} disabled={o.disabled} className="ds-radio" aria-labelledby={`${oid}-t`} aria-describedby={described}>
                <RadioP.Indicator className="ds-radio__dot" />
              </RadioP.Item>
              {o.icon ? <IconBox tone="neutral">{o.icon}</IconBox> : null}
              <span className="ds-rcard__text">
                <span id={`${oid}-t`} className="ds-rcard__title">
                  {o.label}
                </span>
                {o.description ? (
                  <span id={`${oid}-d`} className="ds-rcard__desc">
                    {o.description}
                  </span>
                ) : null}
                {o.reason ? (
                  <span id={`${oid}-r`} className="ds-rcard__reason">
                    <Info aria-hidden="true" />
                    {o.reason}
                  </span>
                ) : null}
              </span>
              {o.trailing ? <span className="ds-rcard__trail">{o.trailing}</span> : null}
            </label>
          );
        })}
      </RadioP.Root>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* Switch                                                                                            */
/* ------------------------------------------------------------------------------------------------ */

/**
 * Switch for settings that apply immediately (never for consent). Text at the start, switch at the end;
 * "on" moves the thumb toward the end of the reading direction. While saving, the thumb shows a spinner
 * and the switch is busy.
 */
export function Switch({
  label,
  description,
  loading,
  force,
  className,
  disabled,
  ...props
}: Omit<ComponentProps<typeof SwitchP.Root>, "children"> & { label: ReactNode; description?: ReactNode; loading?: boolean; force?: ChoiceForce }) {
  const id = useId();
  return (
    <div className={cn("ds-choice ds-choice--switch", className)} data-disabled={disabled || undefined} data-force={force}>
      <label htmlFor={id} className="ds-choice__text">
        <span id={`${id}-t`} className="ds-choice__title">
          {label}
        </span>
        {description ? (
          <span id={`${id}-d`} className="ds-choice__desc">
            {description}
          </span>
        ) : null}
      </label>
      <SwitchP.Root
        id={id}
        className="ds-switch"
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        aria-labelledby={`${id}-t`}
        aria-describedby={description ? `${id}-d` : undefined}
        {...props}
      >
        <SwitchP.Thumb className="ds-switch__thumb">{loading ? <span className="ds-spinner" aria-hidden="true" /> : null}</SwitchP.Thumb>
      </SwitchP.Root>
    </div>
  );
}
