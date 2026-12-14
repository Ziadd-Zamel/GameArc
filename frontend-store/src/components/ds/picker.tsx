"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FieldShell, surface, toAsciiDigits, type FieldForce, type FieldShellProps } from "./field";
import type { SelectGroup, SelectOption } from "./select";

/* ------------------------------------------------------------------------------------------------
 * Shared listbox engine for searchable select, combobox and autocomplete (WAI-ARIA combobox pattern:
 * focus stays in the text input, the active option is announced through aria-activedescendant).
 * ---------------------------------------------------------------------------------------------- */

/** Arabic-aware matching: ignores diacritics and tatweel, unifies alef/ya/ta-marbuta forms and digits. */
export const normalizeText = (s: string) =>
  toAsciiDigits(s)
    .toLowerCase()
    .replace(/[ً-ْٰـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

const filterGroups = (groups: SelectGroup[], q: string) => {
  const n = normalizeText(q);
  if (!n) return groups;
  return groups.map((g) => ({ ...g, options: g.options.filter((o) => normalizeText(`${o.label} ${o.keywords ?? ""}`).includes(n)) })).filter((g) => g.options.length);
};

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase().trim()) : -1;
  if (i < 0 || !query.trim()) return <>{text}</>;
  const len = query.trim().length;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + len)}</mark>
      {text.slice(i + len)}
    </>
  );
}

function useListNav(options: SelectOption[], initial?: string) {
  const enabled = options.filter((o) => !o.disabled);
  const [active, setActive] = useState<string | undefined>(initial);
  const current = enabled.some((o) => o.value === active) ? active : enabled[0]?.value;
  const move = (delta: number) => {
    if (!enabled.length) return;
    const i = enabled.findIndex((o) => o.value === current);
    const next = enabled[(i + delta + enabled.length) % enabled.length];
    setActive(next.value);
  };
  const edge = (end: boolean) => enabled.length && setActive(enabled[end ? enabled.length - 1 : 0].value);
  return { active: current, setActive, move, edge };
}

function ListPanel({ listId, groups, active, selected, query, onPick, onHover, empty, label }: { listId: string; groups: SelectGroup[]; active?: string; selected?: string; query: string; onPick: (o: SelectOption) => void; onHover: (v: string) => void; empty: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    ref.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(active)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);
  if (!groups.length) return <div className="ds-menu__empty" role="status">{empty}</div>;
  return (
    <div ref={ref} id={listId} role="listbox" aria-label={label} className="ds-menu__list">
      {groups.map((g, gi) => (
        <div key={g.label ?? gi} role="group" aria-labelledby={g.label ? `${listId}-g${gi}` : undefined} className="ds-menu__group">
          {gi > 0 ? <div className="ds-menu__sep" role="presentation" /> : null}
          {g.label ? (
            <div id={`${listId}-g${gi}`} className="ds-menu__label" role="presentation">
              {g.label}
            </div>
          ) : null}
          {g.options.map((o) => (
            <div
              key={o.value}
              id={optId(listId, o.value)}
              data-value={o.value}
              role="option"
              aria-selected={o.value === selected}
              aria-disabled={o.disabled || undefined}
              data-active={o.value === active ? "" : undefined}
              className="ds-menu__item"
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => !o.disabled && onHover(o.value)}
              onClick={() => !o.disabled && onPick(o)}
            >
              <span className="ds-menu__item-text">
                {o.icon ? (
                  <span className="ds-menu__icon" aria-hidden="true">
                    {o.icon}
                  </span>
                ) : null}
                <Highlight text={o.label} query={query} />
              </span>
              {o.meta ? <span className="ds-menu__meta">{o.meta}</span> : null}
              {o.tag ? <span className="ds-menu__tag">{o.tag}</span> : null}
              <span className="ds-menu__check-slot">{o.value === selected ? <Check className="ds-menu__check" aria-hidden="true" /> : null}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function useOutside(ref: React.RefObject<HTMLElement | null>, on: boolean, close: () => void) {
  useEffect(() => {
    if (!on) return;
    const h = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [ref, on, close]);
}

const flat = (groups: SelectGroup[]) => groups.flatMap((g) => g.options);
const optId = (listId: string, v: string) => `${listId}-${v.replace(/[^a-zA-Z0-9_-]/g, (ch) => ch.charCodeAt(0).toString(36))}`;

type PickerBase = FieldShellProps & {
  groups: SelectGroup[];
  defaultValue?: string;
  disabled?: boolean;
  force?: FieldForce;
  /** Review-only: render the menu open, in the page flow. */
  staticOpen?: boolean;
  defaultQuery?: string;
  texts: { empty: (q: string) => ReactNode; listLabel: string };
};

/** Searchable select: a select trigger whose menu starts with a search box. For long option lists. */
export function SearchableSelect({
  groups,
  defaultValue,
  value: valueProp,
  onValueChange,
  disabled,
  force,
  staticOpen,
  defaultQuery = "",
  texts,
  placeholder,
  searchPlaceholder,
  ...shell
}: PickerBase & { placeholder: string; searchPlaceholder: string; value?: string; onValueChange?: (value: string) => void }) {
  const id = useId();
  const listId = `${id}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(!!staticOpen);
  const [query, setQuery] = useState(defaultQuery);
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp ?? own;
  const setValue = (v: string) => {
    setOwn(v);
    onValueChange?.(v);
  };
  const shown = useMemo(() => filterGroups(groups, query), [groups, query]);
  const nav = useListNav(flat(shown), value);
  const selected = flat(groups).find((o) => o.value === value);
  const close = (refocus = true) => {
    if (staticOpen) return;
    setOpen(false);
    setQuery("");
    if (refocus) trigger.current?.focus();
  };
  useOutside(wrap, open && !staticOpen, () => close(false));
  useEffect(() => {
    if (open && !staticOpen) search.current?.focus();
  }, [open, staticOpen]);
  const pick = (o: SelectOption) => {
    setValue(o.value);
    close();
  };
  return (
    <FieldShell id={id} {...shell}>
      <div ref={wrap} className="relative">
        <button
          ref={trigger}
          id={id}
          type="button"
          className="ds-control ds-select"
          {...surface({ invalid: !!shell.error, disabled, force })}
          data-state={open ? "open" : undefined}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${id}-pop` : undefined}
          aria-describedby={`${id}-msg`}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
            }
          }}
        >
          <span className="ds-select__value" data-empty={!selected || undefined}>
            {selected?.icon ? (
              <span className="ds-menu__icon" aria-hidden="true">
                {selected.icon}
              </span>
            ) : null}
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown className="ds-select__chevron" aria-hidden="true" />
        </button>
        {open ? (
          <div id={`${id}-pop`} className={cn("ds-menu", staticOpen ? "ds-menu--static" : "ds-menu--pop")}>
            <div className="ds-menu__search">
              <Search aria-hidden="true" />
              <input
                ref={search}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={nav.active ? optId(listId, nav.active) : undefined}
                aria-label={searchPlaceholder}
                dir="auto"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                  e.preventDefault();
                  nav.move(1);
                }
                  else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  nav.move(-1);
                }
                  else if (e.key === "Home") {
                  e.preventDefault();
                  nav.edge(false);
                }
                  else if (e.key === "End") {
                  e.preventDefault();
                  nav.edge(true);
                }
                  else if (e.key === "Enter") {
                    e.preventDefault();
                    const o = flat(shown).find((x) => x.value === nav.active);
                    if (o) pick(o);
                  } else if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
                  else if (e.key === "Tab") close(false);
                }}
              />
            </div>
            <ListPanel listId={listId} groups={shown} active={nav.active} selected={value} query={query} onPick={pick} onHover={nav.setActive} empty={texts.empty(query)} label={texts.listLabel} />
          </div>
        ) : null}
      </div>
    </FieldShell>
  );
}

/**
 * Combobox: type to filter, then choose. Only listed values are accepted: leaving the field with text that
 * matches no option restores the last chosen value.
 */
export function Combobox({ groups, defaultValue, disabled, force, staticOpen, defaultQuery, texts, placeholder, ...shell }: PickerBase & { placeholder: string }) {
  const id = useId();
  const listId = `${id}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const all = flat(groups);
  const [value, setValue] = useState(defaultValue);
  const labelOf = (v?: string) => all.find((o) => o.value === v)?.label ?? "";
  const [text, setText] = useState(defaultQuery ?? labelOf(defaultValue));
  const [open, setOpen] = useState(!!staticOpen);
  const [typing, setTyping] = useState(!!defaultQuery);
  const shown = useMemo(() => filterGroups(groups, typing ? text : ""), [groups, text, typing]);
  const nav = useListNav(flat(shown), value);
  const close = () => {
    if (staticOpen) return;
    setOpen(false);
    setTyping(false);
    setText(labelOf(value));
  };
  useOutside(wrap, open && !staticOpen, close);
  const pick = (o: SelectOption) => {
    setValue(o.value);
    setText(o.label);
    setTyping(false);
    if (!staticOpen) setOpen(false);
  };
  return (
    <FieldShell id={id} {...shell}>
      <div ref={wrap} className="relative">
        <div className="ds-control" {...surface({ invalid: !!shell.error, disabled, force })} data-state={open ? "open" : undefined}>
          <input
            ref={input}
            id={id}
            className="ds-input"
            dir="auto"
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={open && nav.active ? optId(listId, nav.active) : undefined}
            aria-describedby={`${id}-msg`}
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setTyping(true);
              setOpen(true);
            }}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={() => !staticOpen && close()}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (open) nav.move(1);
                else setOpen(true);
              }
              else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  nav.move(-1);
                }
              else if (e.key === "Enter" && open) {
                e.preventDefault();
                const o = flat(shown).find((x) => x.value === nav.active);
                if (o) pick(o);
              } else if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
            }}
          />
          <button type="button" className="ds-control__btn" tabIndex={-1} aria-hidden="true" disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => (open ? close() : (setOpen(true), input.current?.focus()))}>
            <ChevronDown className="ds-select__chevron" />
          </button>
        </div>
        {open ? (
          <div className={cn("ds-menu", staticOpen ? "ds-menu--static" : "ds-menu--pop")}>
            <ListPanel listId={listId} groups={shown} active={nav.active} selected={value} query={typing ? text : ""} onPick={pick} onHover={nav.setActive} empty={texts.empty(text)} label={texts.listLabel} />
          </div>
        ) : null}
      </div>
    </FieldShell>
  );
}

/**
 * Autocomplete: free text with suggestions. Anything may be typed; a suggestion only completes it.
 * `suggest` returns suggestions for the current text (e.g. email domains after "@").
 */
export function Autocomplete({ suggest, defaultValue = "", disabled, force, staticOpen, texts, placeholder, valueDir = "auto", inputType = "text", ...shell }: FieldShellProps & { suggest: (q: string) => string[]; defaultValue?: string; disabled?: boolean; force?: FieldForce; staticOpen?: boolean; placeholder: string; valueDir?: "ltr" | "auto"; inputType?: "text" | "email"; texts: { listLabel: string } }) {
  const id = useId();
  const listId = `${id}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(defaultValue);
  const [open, setOpen] = useState(!!staticOpen);
  const items = useMemo(() => suggest(text).map((s) => ({ value: s, label: s })), [suggest, text]);
  const nav = useListNav(items);
  const visible = open && items.length > 0;
  useOutside(wrap, open && !staticOpen, () => setOpen(false));
  const pick = (o: SelectOption) => {
    setText(o.value);
    if (!staticOpen) setOpen(false);
  };
  return (
    <FieldShell id={id} {...shell}>
      <div ref={wrap} className="relative">
        <div className="ds-control" {...surface({ invalid: !!shell.error, disabled, force })} data-state={visible ? "open" : undefined}>
          <input
            id={id}
            className="ds-input"
            type={inputType}
            dir={valueDir}
            role="combobox"
            aria-expanded={visible}
            aria-controls={visible ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={visible && nav.active ? optId(listId, nav.active) : undefined}
            aria-describedby={`${id}-msg`}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            placeholder={placeholder}
            value={text}
            onChange={(e) => {
              setText(e.target.value.trim());
              setOpen(true);
            }}
            onBlur={() => !staticOpen && setOpen(false)}
            onKeyDown={(e) => {
              if (!visible) return;
              if (e.key === "ArrowDown") {
                  e.preventDefault();
                  nav.move(1);
                }
              else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  nav.move(-1);
                }
              else if (e.key === "Enter" || e.key === "Tab") {
                const o = items.find((x) => x.value === nav.active);
                if (o && o.value !== text) {
                  e.preventDefault();
                  pick(o);
                }
              } else if (e.key === "Escape") {
                  e.preventDefault();
                  setOpen(false);
                }
            }}
          />
        </div>
        {visible ? (
          <div className={cn("ds-menu", staticOpen ? "ds-menu--static" : "ds-menu--pop")} dir={valueDir === "ltr" ? "ltr" : undefined}>
            <ListPanel listId={listId} groups={[{ options: items }]} active={nav.active} query={text.includes("@") ? text.slice(0, text.indexOf("@") + 1) : text} onPick={pick} onHover={nav.setActive} empty={null} label={texts.listLabel} />
          </div>
        ) : null}
      </div>
    </FieldShell>
  );
}
