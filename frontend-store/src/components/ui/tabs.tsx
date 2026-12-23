"use client";

import * as React from "react";
import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Direction, Slot, Tabs as TabsPrimitive } from "radix-ui";

/*
 * GameArc tabs: the shadcn/ui Tabs restyled to the old kit. Tabs switch between views of the same
 * content. Three looks (variant on Tabs):
 *  - track: tabs inside a shared rounded track (default);
 *  - pills: separate pills without a track;
 *  - underline: for sections of content.
 * The active tab is a navy pill with a white label and a lime count (underline: navy text and bar).
 * Every state has the same weight, so tabs never change size. When the strip overflows, round scroll
 * buttons appear beside it (never over the labels) only where tabs are hidden (give `moreLabels`), and
 * the selected tab is kept in view. Arrow keys move between tabs (direction aware); Home/End jump.
 * A tab can be a link to another page (TabsTrigger asChild around the router's Link, Tabs value = the current page).
 */
type Variant = "track" | "pills" | "underline";

function Tabs({
  className,
  variant = "track",
  activationMode = "automatic",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: Variant }) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-variant={variant}
      activationMode={activationMode}
      className={cn("group/tabs flex min-w-0 flex-col", className)}
      {...props}
    />
  );
}

function MoreButton({ label, side, onClick }: { label: string; side: "start" | "end"; onClick: () => void }) {
  const rtl = Direction.useDirection() === "rtl";
  const Icon = (side === "start") === rtl ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      onClick={onClick}
      className="grid size-8 flex-none cursor-pointer place-items-center rounded-full bg-surface text-fg-body shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_1px_2px_rgb(11_31_61/0.06)] hover:bg-hover hover:text-fg-strong [&>svg]:size-[18px] [&>svg]:stroke-[2.25]"
    >
      <Icon aria-hidden />
    </button>
  );
}

/** The strip of tabs. With `moreLabels` ("Show earlier tabs", "Show more tabs") it scrolls with buttons. */
function TabsList({
  className,
  moreLabels,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { moreLabels?: { start: string; end: string } }) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [more, setMore] = React.useState({ start: false, end: false });
  const rtl = Direction.useDirection() === "rtl";

  React.useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const pos = Math.abs(el.scrollLeft);
      setMore({ start: pos > 2, end: max - pos > 2 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    // Keep the selected tab in view; scrolls only the strip, never the page.
    const mo = new MutationObserver(() => {
      const tab = el.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!tab) return;
      const s = el.getBoundingClientRect();
      const r = tab.getBoundingClientRect();
      if (r.left < s.left) el.scrollBy({ left: r.left - s.left - 16 });
      else if (r.right > s.right) el.scrollBy({ left: r.right - s.right + 16 });
    });
    mo.observe(el, { attributes: true, subtree: true, attributeFilter: ["data-state"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);

  const page = (side: "start" | "end") => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: (side === "end" ? 1 : -1) * el.clientWidth * 0.7 * (rtl ? -1 : 1) });
  };

  return (
    <div
      data-slot="tabs-bar"
      className={cn(
        "relative flex items-center gap-1",
        "group-data-[variant=track]/tabs:rounded-full group-data-[variant=track]/tabs:bg-[#edf2f9] group-data-[variant=track]/tabs:p-1 group-data-[variant=track]/tabs:shadow-[inset_0_0_0_1px_#dfe6f0] dark:group-data-[variant=track]/tabs:bg-sunken dark:group-data-[variant=track]/tabs:shadow-[inset_0_0_0_1px_var(--border-subtle)]",
        "group-data-[variant=underline]/tabs:shadow-[inset_0_-1px_0_var(--border-subtle)]",
      )}
    >
      {moreLabels && more.start ? (
        <MoreButton label={moreLabels.start} side="start" onClick={() => page("start")} />
      ) : null}
      <div
        ref={scroller}
        className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <TabsPrimitive.List
          data-slot="tabs-list"
          className={cn(
            "flex w-max min-w-full gap-0.5 group-data-[variant=pills]/tabs:gap-2 group-data-[variant=pills]/tabs:p-[3px] group-data-[variant=underline]/tabs:gap-3",
            className,
          )}
          {...props}
        />
      </div>
      {moreLabels && more.end ? (
        <MoreButton label={moreLabels.end} side="end" onClick={() => page("end")} />
      ) : null}
    </div>
  );
}

function TabsTrigger({
  className,
  count,
  force,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & { count?: number; force?: "hover" | "focus" }) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-force={force}
      className={cn(
        "group/tab relative inline-flex h-10 flex-none cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap text-fg-body outline-none transition-[color,background-color,box-shadow] duration-(--duration-fast) [&>svg]:size-[18px] [&>svg]:flex-none [&>svg]:stroke-[1.75]",
        "not-disabled:not-data-[state=active]:hover:bg-[rgb(11_31_61/0.05)] not-disabled:not-data-[state=active]:hover:text-fg-strong data-[force=hover]:not-data-[state=active]:bg-[rgb(11_31_61/0.05)] data-[force=hover]:not-data-[state=active]:text-fg-strong dark:not-disabled:not-data-[state=active]:hover:bg-hover",
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:-outline-offset-2 data-[force=focus]:outline-focus-ring data-[state=active]:focus-visible:outline-offset-2",
        "data-[state=active]:bg-navy data-[state=active]:text-white dark:data-[state=active]:bg-fg-strong dark:data-[state=active]:text-page",
        "disabled:cursor-not-allowed disabled:text-fg-disabled",
        /* pills */
        "group-data-[variant=pills]/tabs:not-data-[state=active]:bg-surface group-data-[variant=pills]/tabs:not-data-[state=active]:shadow-[inset_0_0_0_1px_#d0d8e3] group-data-[variant=pills]/tabs:not-disabled:not-data-[state=active]:hover:shadow-[inset_0_0_0_1px_var(--border-control)] group-data-[variant=pills]/tabs:disabled:bg-[#f3f5f8] group-data-[variant=pills]/tabs:disabled:shadow-none dark:group-data-[variant=pills]/tabs:not-data-[state=active]:shadow-[inset_0_0_0_1px_var(--border-control)] dark:group-data-[variant=pills]/tabs:disabled:bg-sunken",
        /* underline */
        "group-data-[variant=underline]/tabs:h-12 group-data-[variant=underline]/tabs:rounded-t-[6px] group-data-[variant=underline]/tabs:rounded-b-none group-data-[variant=underline]/tabs:bg-transparent! group-data-[variant=underline]/tabs:px-1 group-data-[variant=underline]/tabs:text-fg-muted group-data-[variant=underline]/tabs:data-[state=active]:text-fg-strong group-data-[variant=underline]/tabs:hover:text-fg-strong dark:group-data-[variant=underline]/tabs:data-[state=active]:text-fg-strong!",
        "after:absolute after:inset-x-0 after:bottom-0 after:hidden after:h-[3px] after:rounded-t-[3px] after:transition-colors group-data-[variant=underline]/tabs:after:block group-data-[variant=underline]/tabs:not-disabled:hover:after:bg-[#cfd7e2] group-data-[variant=underline]/tabs:data-[state=active]:after:bg-navy! dark:group-data-[variant=underline]/tabs:data-[state=active]:after:bg-fg-strong! dark:group-data-[variant=underline]/tabs:not-disabled:hover:after:bg-line-control",
        className,
      )}
      // Tabs that are links to pages have no panel here to point at
      {...(props.asChild && { "aria-controls": undefined })}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {count !== undefined ? (
        <span className="min-w-[22px] rounded-full bg-[rgb(11_31_61/0.08)] px-[7px] text-center text-[12px] leading-5 font-bold text-fg-body tabular-nums group-data-[state=active]/tab:bg-lime group-data-[state=active]/tab:text-navy group-disabled/tab:bg-[rgb(11_31_61/0.05)] group-disabled/tab:text-fg-disabled dark:bg-hover dark:group-data-[state=active]/tab:bg-lime group-data-[variant=underline]/tabs:group-data-[state=active]/tab:bg-navy group-data-[variant=underline]/tabs:group-data-[state=active]/tab:text-white dark:group-data-[variant=underline]/tabs:group-data-[state=active]/tab:bg-fg-strong dark:group-data-[variant=underline]/tabs:group-data-[state=active]/tab:text-page">
          {count}
        </span>
      ) : null}
    </TabsPrimitive.Trigger>
  );
}

/**
 * A panel. `forceMount` keeps a closed panel in the page (hidden with CSS, still out of the reading order) so its
 * text is in the server HTML for search engines; without it only the open panel exists.
 */
function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "rounded-[8px] pt-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-focus-ring",
        props.forceMount && "data-[state=inactive]:hidden",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
