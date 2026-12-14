"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { RadioGroup as RadioP, Tabs as TabsP } from "radix-ui";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useDsDir } from "./root";

export type TabItem = {
  value: string;
  label: string;
  count?: number;
  icon?: ReactNode;
  disabled?: boolean;
  content?: ReactNode;
};
export type TabsVariant = "track" | "pills" | "underline";

/**
 * Tabs switch between views of the same content. Three looks share one implementation:
 *  - track: tabs inside a shared rounded track (default)
 *  - pills: independent pills without a track
 *  - underline: for navigating sections of content
 * The active tab is a navy pill with a white label and a lime count (underline: navy text and bar). Every
 * state uses the same font weight, so tabs never change size. When the strip overflows, round scroll
 * buttons appear beside it (never over the labels) only on the side where tabs are hidden, and the
 * selected tab is kept in view. Arrow keys move between tabs (direction aware); Home/End jump to the ends.
 */
export function Tabs({
  label,
  items,
  defaultValue,
  moreLabels,
  variant = "track",
  force,
  onValueChange,
}: {
  label: string;
  items: TabItem[];
  defaultValue: string;
  moreLabels: { start: string; end: string };
  variant?: TabsVariant;
  /** Review-only: show hover or focus on one tab. */
  force?: { value: string; state: "hover" | "focus" };
  /** Added 2026-12-14: tabs that filter content kept outside the panels (category tabs). */
  onValueChange?: (value: string) => void;
}) {
  const dir = useDsDir();
  const scroller = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [more, setMore] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft); // negative in RTL in Chromium and Firefox
    setMore({ start: pos > 2, end: max - pos > 2 });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  // Keep the selected tab visible. Scrolls only the strip, never the page.
  useEffect(() => {
    const el = scroller.current;
    const tab = el?.querySelector<HTMLElement>(
      '[role="tab"][data-state="active"]',
    );
    if (!el || !tab) return;
    const s = el.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    if (r.left < s.left) el.scrollBy({ left: r.left - s.left - 16 });
    else if (r.right > s.right) el.scrollBy({ left: r.right - s.right + 16 });
  }, [value]);

  const page = (side: "start" | "end") => {
    const el = scroller.current;
    if (!el) return;
    const step = el.clientWidth * 0.7;
    el.scrollBy({
      left: (side === "end" ? 1 : -1) * step * (dir === "rtl" ? -1 : 1),
    });
  };

  const StartIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const EndIcon = dir === "rtl" ? ChevronLeft : ChevronRight;

  return (
    <TabsP.Root
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onValueChange?.(v);
      }}
      dir={dir}
      className="ds-tabs"
      data-variant={variant}
      activationMode="automatic"
    >
      <div className="ds-tabs__bar">
        {more.start ? (
          <button
            type="button"
            className="ds-tabs__more"
            tabIndex={-1}
            aria-label={moreLabels.start}
            onClick={() => page("start")}
          >
            <StartIcon aria-hidden="true" />
          </button>
        ) : null}
        <div ref={scroller} className="ds-tabs__scroller">
          <TabsP.List aria-label={label} className="ds-tabs__list">
            {items.map((t) => (
              <TabsP.Trigger
                key={t.value}
                value={t.value}
                disabled={t.disabled}
                className="ds-tab"
                data-force={force?.value === t.value ? force.state : undefined}
              >
                {t.icon}
                {t.label}
                {t.count !== undefined ? (
                  <span className="ds-tab__count">{t.count}</span>
                ) : null}
              </TabsP.Trigger>
            ))}
          </TabsP.List>
        </div>
        {more.end ? (
          <button
            type="button"
            className="ds-tabs__more"
            tabIndex={-1}
            aria-label={moreLabels.end}
            onClick={() => page("end")}
          >
            <EndIcon aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {items.map((t) =>
        t.content ? (
          <TabsP.Content
            key={t.value}
            value={t.value}
            className="ds-tabs__panel"
          >
            {t.content}
          </TabsP.Content>
        ) : null,
      )}
    </TabsP.Root>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* Segmented control                                                                                 */
/* ------------------------------------------------------------------------------------------------ */

export type SegmentOption = {
  value: string;
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
};

/**
 * Segmented control: one choice among a few options that changes how the same content is shown (view,
 * period, unit). Not navigation (use tabs) and not filtering (use chips). A radio group underneath, so
 * arrow keys move the choice. The selected segment is white with a royal edge.
 */
export function Segmented({
  label,
  options,
  defaultValue,
  block,
  size = "md",
}: {
  label: string;
  options: SegmentOption[];
  defaultValue: string;
  block?: boolean;
  size?: "sm" | "md";
}) {
  const dir = useDsDir();
  return (
    <RadioP.Root
      defaultValue={defaultValue}
      className="ds-seg"
      data-block={block || undefined}
      data-size={size === "md" ? undefined : size}
      aria-label={label}
      orientation="horizontal"
      dir={dir}
      loop
    >
      {options.map((o) => (
        <RadioP.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          className="ds-seg__item"
          data-icon-only={!o.label || undefined}
          aria-label={o.label ? undefined : o.ariaLabel}
          title={o.label ? undefined : o.ariaLabel}
        >
          {o.icon}
          {o.label}
        </RadioP.Item>
      ))}
    </RadioP.Root>
  );
}
