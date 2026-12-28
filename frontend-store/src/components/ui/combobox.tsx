"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";

import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { fieldShape, fieldStates, fieldText } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type PickerItem = {
  value: string;
  label: string;
  /** Before the name, e.g. a flag; in SearchableSelect also on the closed field */
  icon?: React.ReactNode;
  /** At the end of the row, e.g. a price */
  meta?: React.ReactNode;
  keywords?: string;
  disabled?: boolean;
};
type PickerGroup = { label?: string; items: PickerItem[] };

/** The suggestion menu's surface. */
const menuSurface =
  "relative mt-1.5 rounded-[14px] bg-raised p-1.5 text-fg-strong shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_10px_28px_-10px_rgb(11_31_61/0.22)] dark:shadow-[0_0_0_1px_var(--border-subtle),0_10px_28px_-10px_rgb(0_0_0/0.6)]";
const popSurface = "absolute inset-x-0 top-[calc(100%+6px)] z-(--z-dropdown) mt-0";

const norm = (s: string) => s.toLocaleLowerCase().normalize("NFKD").replace(/[ً-ٟ]/g, "");

/** Marks the part of `text` that matches `q`. */
function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? norm(text).indexOf(norm(q)) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Shown when nothing matches. Our own filtering decides this, not cmdk's. */
function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="px-3 py-[18px] text-center text-[14px] leading-[1.6] text-field-muted [&_strong]:block [&_strong]:font-semibold [&_strong]:text-fg-strong"
    >
      {children}
    </div>
  );
}

function filterGroups(groups: PickerGroup[], q: string) {
  if (!q) return groups;
  const n = norm(q);
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((it) => [it.label, it.value, it.keywords ?? ""].some((t) => norm(t).includes(n))),
    }))
    .filter((g) => g.items.length);
}

function Options({
  groups,
  q,
  selected,
  onPick,
}: {
  groups: PickerGroup[];
  q: string;
  selected?: string;
  onPick: (it: PickerItem) => void;
}) {
  return (
    <>
      {groups.map((g, gi) => (
        <CommandGroup key={g.label ?? gi} heading={g.label}>
          {g.items.map((it) => (
            <CommandItem
              key={it.value}
              value={it.value}
              disabled={it.disabled}
              data-checked={selected === it.value}
              onSelect={() => onPick(it)}
            >
              {it.icon}
              <span className="min-w-0 flex-1">
                <Highlight text={it.label} q={q} />
              </span>
              {it.meta ? (
                <span className="flex-none text-[13px] font-normal text-field-muted">{it.meta}</span>
              ) : null}
            </CommandItem>
          ))}
        </CommandGroup>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------------------------------------ */

/**
 * Searchable select: a select trigger whose menu starts with a search box. For long lists (games).
 */
function SearchableSelect({
  groups,
  placeholder,
  searchPlaceholder,
  texts,
  value: controlled,
  defaultValue,
  onValueChange,
  defaultQuery = "",
  disabled,
  id,
  className,
  "aria-invalid": ariaInvalid,
}: {
  groups: PickerGroup[];
  placeholder: string;
  searchPlaceholder: string;
  texts: { empty: (q: string) => React.ReactNode; listLabel: string };
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  defaultQuery?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
}) {
  const listId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [inner, setInner] = React.useState(defaultValue);
  const [q, setQ] = React.useState(defaultQuery);
  const value = controlled ?? inner;
  const current = groups.flatMap((g) => g.items).find((it) => it.value === value);
  const shown = filterGroups(groups, q);

  const menu = (
    <Command shouldFilter={false} label={texts.listLabel}>
      <CommandInput value={q} onValueChange={setQ} placeholder={searchPlaceholder} dir="auto" />
      <CommandList id={listId}>
        {shown.some((g) => g.items.length) ? null : <Empty>{texts.empty(q)}</Empty>}
        <Options
          groups={shown}
          q={q}
          selected={value}
          onPick={(it) => {
            setInner(it.value);
            onValueChange?.(it.value);
            setOpen(false);
            setQ("");
          }}
        />
      </CommandList>
    </Command>
  );

  const trigger = (
    <button
      type="button"
      id={id}
      role="combobox"
      aria-controls={listId}
      aria-expanded={open}
      aria-invalid={ariaInvalid}
      disabled={disabled}
      data-state={open ? "open" : "closed"}
      data-placeholder={current ? undefined : ""}
      className={cn(
        fieldShape,
        fieldStates,
        "group/trigger cursor-pointer justify-between text-start font-medium data-placeholder:font-normal data-placeholder:text-field-placeholder",
        className,
      )}
    >
      {current?.icon}
      <span className="min-w-0 flex-1 truncate">{current?.label ?? placeholder}</span>
      <ChevronDown
        aria-hidden
        className="size-[18px] flex-none stroke-[2.25] text-field-muted transition-transform duration-(--duration-base) group-data-[state=open]/trigger:rotate-180 group-data-[state=open]/trigger:text-royal dark:group-data-[state=open]/trigger:text-focus-ring"
      />
    </button>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="start"
        arrow={false}
        sideOffset={6}
        className="w-(--radix-popover-trigger-width) rounded-[14px] p-1.5 [filter:none] shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_10px_28px_-10px_rgb(11_31_61/0.22)] dark:[filter:none] dark:shadow-[0_0_0_1px_var(--border-subtle),0_10px_28px_-10px_rgb(0_0_0/0.6)]"
      >
        {menu}
      </PopoverContent>
    </Popover>
  );
}

/* ------------------------------------------------------------------------------------------------ */

/**
 * Combobox: the field itself is the search; the list filters as you type and one option is picked.
 * With `freeText` it is an autocomplete: any value is allowed and the list only offers suggestions
 * from `suggest`. The list opens under the field, in place.
 */
function Combobox({
  groups = [],
  suggest,
  freeText = false,
  placeholder,
  texts,
  defaultValue = "",
  onValueChange,
  defaultQuery,
  valueDir = "auto",
  inputType = "text",
  disabled,
  id,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
}: {
  groups?: PickerGroup[];
  suggest?: (q: string) => string[];
  freeText?: boolean;
  placeholder?: string;
  texts: { empty?: (q: string) => React.ReactNode; listLabel: string };
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  defaultQuery?: string;
  valueDir?: "ltr" | "auto";
  inputType?: "text" | "email";
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [q, setQ] = React.useState(defaultQuery ?? defaultValue);
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState(defaultValue);
  const list: PickerGroup[] = suggest
    ? [{ items: suggest(q).map((s) => ({ value: s, label: s })) }]
    : filterGroups(groups, q);
  const hasItems = list.some((g) => g.items.length);
  const show = open && (!!q || !freeText) && (hasItems || (!freeText && !!texts.empty));

  return (
    <Command shouldFilter={false} label={texts.listLabel} className="relative h-auto overflow-visible" loop>
      <CommandPrimitive.Input
        id={id}
        inputMode={inputType === "email" ? "email" : undefined}
        dir={valueDir}
        value={q}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={ariaInvalid}
        aria-describedby={describedBy}
        data-state={show ? "open" : "closed"}
        onValueChange={(v) => {
          setQ(v);
          setOpen(true);
          if (freeText) onValueChange?.(v);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          if (!freeText) setQ(groups.flatMap((g) => g.items).find((it) => it.value === picked)?.label ?? "");
        }}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className={cn(fieldShape, fieldText, fieldStates, valueDir === "ltr" && "text-left", className)}
      />
      {show ? (
        <div className={cn(menuSurface, popSurface)} onMouseDown={(e) => e.preventDefault()}>
          <CommandList>
            {!freeText && texts.empty && !hasItems ? <Empty>{texts.empty(q)}</Empty> : null}
            <Options
              groups={list}
              q={q}
              selected={picked}
              onPick={(it) => {
                setPicked(it.value);
                setQ(it.label);
                setOpen(false);
                onValueChange?.(it.value);
              }}
            />
          </CommandList>
        </div>
      ) : null}
    </Command>
  );
}

export { Combobox, SearchableSelect, Highlight };
export type { PickerGroup, PickerItem };
