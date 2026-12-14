"use client";

import { Check, ChevronDown } from "lucide-react";
import { Select as SelectP } from "radix-ui";
import { useId, type ReactNode } from "react";
import { FieldShell, surface, type FieldForce, type FieldShellProps } from "./field";
import { DsPortalScope } from "./root";

export type SelectOption = {
  value: string;
  label: string;
  meta?: string;
  tag?: string;
  disabled?: boolean;
  keywords?: string;
  /** Optional leading mark (a flag, a globe), shown in the menu row and in the trigger. Decorative. */
  icon?: ReactNode;
};
export type SelectGroup = { label?: string; options: SelectOption[] };

/**
 * Select on Radix (arrows, Home/End, type-ahead, Escape, RTL, collision). Trigger = the field surface.
 * Choosing an option is not a validation: no green state. Menu: 42px rows, group headings, a check in a
 * reserved slot for the selected option, a subtle fill for the active one, readable disabled options.
 */
export function Select({
  placeholder,
  groups,
  defaultValue,
  value,
  onValueChange,
  disabled,
  force,
  ...shell
}: FieldShellProps & { placeholder: string; groups: SelectGroup[]; defaultValue?: string; value?: string; onValueChange?: (value: string) => void; disabled?: boolean; force?: FieldForce }) {
  const id = useId();
  return (
    <FieldShell id={id} {...shell}>
      <SelectP.Root defaultValue={defaultValue} value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectP.Trigger id={id} className="ds-control ds-select" {...surface({ invalid: !!shell.error, disabled, force })} aria-invalid={shell.error ? true : undefined} aria-required={shell.required || undefined} aria-describedby={`${id}-msg`}>
          <span className="ds-select__value">
            <SelectP.Value placeholder={placeholder} />
          </span>
          <SelectP.Icon asChild>
            <ChevronDown className="ds-select__chevron" aria-hidden="true" />
          </SelectP.Icon>
        </SelectP.Trigger>
        <SelectP.Portal>
          <DsPortalScope>
            <SelectP.Content position="popper" side="bottom" sideOffset={6} collisionPadding={12} className="ds-menu">
              <SelectP.Viewport className="ds-menu__viewport">
                {groups.map((g, gi) => (
                  <SelectP.Group key={g.label ?? gi} className="ds-menu__group">
                    {gi > 0 ? <SelectP.Separator className="ds-menu__sep" /> : null}
                    {g.label ? <SelectP.Label className="ds-menu__label">{g.label}</SelectP.Label> : null}
                    {g.options.map((o) => (
                      <SelectP.Item key={o.value} value={o.value} disabled={o.disabled} textValue={o.label} className="ds-menu__item">
                        <span className="ds-menu__item-text">
                          <SelectP.ItemText>
                            {o.icon ? (
                              <span className="ds-menu__icon" aria-hidden="true">
                                {o.icon}
                              </span>
                            ) : null}
                            {o.label}
                          </SelectP.ItemText>
                        </span>
                        {o.meta ? <span className="ds-menu__meta">{o.meta}</span> : null}
                        {o.tag ? <span className="ds-menu__tag">{o.tag}</span> : null}
                        <span className="ds-menu__check-slot">
                          <SelectP.ItemIndicator>
                            <Check className="ds-menu__check" aria-hidden="true" />
                          </SelectP.ItemIndicator>
                        </span>
                      </SelectP.Item>
                    ))}
                  </SelectP.Group>
                ))}
              </SelectP.Viewport>
            </SelectP.Content>
          </DsPortalScope>
        </SelectP.Portal>
      </SelectP.Root>
    </FieldShell>
  );
}

/** Review-only picture of the open menu, drawn in the page flow (same classes as the live menu). */
export function SelectOpenPreview({ label, value, groups, selected, active }: { label: string; value: string; groups: SelectGroup[]; selected: string; active: string }) {
  return (
    <div className="ds-field" aria-hidden="true">
      <div className="ds-field__head">
        <span className="ds-label">{label}</span>
      </div>
      <div className="ds-control ds-select" data-state="open">
        <span className="ds-select__value">{value}</span>
        <ChevronDown className="ds-select__chevron" />
      </div>
      <div className="ds-menu ds-menu--static">
        <div className="ds-menu__viewport">
          {groups.map((g, gi) => (
            <div key={g.label ?? gi} className="ds-menu__group">
              {gi > 0 ? <div className="ds-menu__sep" /> : null}
              {g.label ? <div className="ds-menu__label">{g.label}</div> : null}
              {g.options.map((o) => (
                <div key={o.value} className="ds-menu__item" data-state={o.value === selected ? "checked" : undefined} data-highlighted={o.value === active ? "" : undefined} data-disabled={o.disabled ? "" : undefined}>
                  <span className="ds-menu__item-text">{o.label}</span>
                  {o.tag ? <span className="ds-menu__tag">{o.tag}</span> : null}
                  <span className="ds-menu__check-slot">{o.value === selected ? <Check className="ds-menu__check" /> : null}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
