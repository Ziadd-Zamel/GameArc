"use client";

import * as React from "react";
import { cn } from "cn";
import { Accordion as AccordionPrimitive } from "radix-ui";

/*
 * GameArc accordion: the shadcn/ui Accordion restyled to the old kit's signature disclosure.
 * Every item is a rounded tile. Collapsed: a soft fill with a white circle holding a navy plus; hover
 * deepens the fill. Open: the tile lifts to white with a hairline and a soft shadow, and the circle
 * becomes a lime disc whose plus folds into a minus. Content lines up with the title column.
 * Variants (on Accordion):
 *  - signature: separate tiles, for FAQ and help (default).
 *  - compact: flat rows with dividers and a small indicator, for filters and settings.
 *  - grouped: one rounded container with separators, for related details.
 *  - inverse: the compact rows for navy surfaces (the footer): white titles, faint white dividers, a translucent
 *    indicator that still turns lime when open.
 * Rich content (lists, figures, actions) and summary values (a trailing total) work in every variant.
 * An accordion inside an accordion's content is drawn smaller and flatter automatically.
 */
type Variant = "signature" | "compact" | "grouped" | "inverse";

function Accordion({
  className,
  variant = "signature",
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & { variant?: Variant }) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={variant}
      className={cn(
        "group/acc flex w-full flex-col gap-2.5",
        "data-[variant=compact]:gap-0 data-[variant=inverse]:gap-0 data-[variant=grouped]:gap-0 data-[variant=grouped]:overflow-hidden data-[variant=grouped]:rounded-[20px] data-[variant=grouped]:bg-raised data-[variant=grouped]:shadow-[0_0_0_1px_var(--card-edge)]",
        "in-data-[slot=accordion-content]:gap-1.5",
        className,
      )}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  force,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item> & { force?: "hover" | "pressed" }) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-force={force}
      className={cn(
        "group/item relative rounded-[20px] bg-[#f2f5f9] transition-[background-color,box-shadow] duration-(--duration-base) dark:bg-surface",
        "not-data-[state=open]:not-data-disabled:has-[>h3>button:hover]:bg-[#e9eef5] data-[force=hover]:bg-[#e9eef5] not-data-[state=open]:not-data-disabled:has-[>h3>button:active]:bg-[#e1e8f1] data-[force=pressed]:bg-[#e1e8f1] dark:not-data-[state=open]:not-data-disabled:has-[>h3>button:hover]:bg-hover dark:data-[force=hover]:bg-hover dark:data-[force=pressed]:bg-pressed",
        "data-[state=open]:bg-raised data-[state=open]:shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_1px_2px_rgb(11_31_61/0.04),0_10px_24px_-14px_rgb(11_31_61/0.22)] dark:data-[state=open]:shadow-[0_0_0_1px_var(--card-edge),0_10px_24px_-14px_rgb(0_0_0/0.5)]",
        "data-disabled:bg-[#f6f8fb] dark:data-disabled:bg-sunken",
        /* compact and grouped: flat rows with dividers */
        "group-data-[variant=compact]/acc:rounded-none group-data-[variant=compact]/acc:bg-transparent! group-data-[variant=compact]/acc:shadow-none! group-data-[variant=compact]/acc:not-first:border-t group-data-[variant=compact]/acc:border-line-subtle",
        "group-data-[variant=grouped]/acc:rounded-none group-data-[variant=grouped]/acc:bg-transparent group-data-[variant=grouped]/acc:shadow-none! group-data-[variant=grouped]/acc:not-first:border-t group-data-[variant=grouped]/acc:border-line-subtle group-data-[variant=grouped]/acc:data-[state=open]:bg-[#fbfcfe] group-data-[variant=grouped]/acc:not-data-[state=open]:has-[>h3>button:hover]:bg-[#f7f9fc] dark:group-data-[variant=grouped]/acc:data-[state=open]:bg-surface dark:group-data-[variant=grouped]/acc:not-data-[state=open]:has-[>h3>button:hover]:bg-hover",
        /* inverse: the compact rows on navy */
        "group-data-[variant=inverse]/acc:rounded-none group-data-[variant=inverse]/acc:bg-transparent! group-data-[variant=inverse]/acc:shadow-none! group-data-[variant=inverse]/acc:not-first:border-t group-data-[variant=inverse]/acc:border-white/10",
        /* nested: smaller and flatter */
        "in-data-[slot=accordion-content]:rounded-[14px] in-data-[slot=accordion-content]:bg-[#f4f6fa] dark:in-data-[slot=accordion-content]:bg-hover in-data-[slot=accordion-content]:data-[state=open]:shadow-[0_0_0_1px_rgb(11_31_61/0.1)]",
        className,
      )}
      {...props}
    />
  );
}

/** Plus that folds into a minus, in a circle. */
function Indicator() {
  return (
    <span
      data-slot="accordion-indicator"
      aria-hidden
      className={cn(
        "grid size-8 flex-none place-items-center rounded-full bg-white text-navy shadow-[0_0_0_1px_rgb(11_31_61/0.1)] transition-[background-color,box-shadow,transform] duration-(--duration-base) dark:bg-raised dark:text-fg-strong dark:shadow-[0_0_0_1px_var(--card-edge)]",
        "group-hover/trigger:shadow-[0_0_0_1px_rgb(11_31_61/0.18)] group-active/trigger:scale-[0.92] group-data-[force=hover]/item:shadow-[0_0_0_1px_rgb(11_31_61/0.18)]",
        "group-data-[state=open]/trigger:bg-lime group-data-[state=open]/trigger:text-navy group-data-[state=open]/trigger:shadow-none dark:group-data-[state=open]/trigger:bg-lime dark:group-data-[state=open]/trigger:text-navy dark:group-data-[state=open]/trigger:shadow-none",
        "group-disabled/trigger:bg-transparent group-disabled/trigger:text-fg-disabled group-disabled/trigger:shadow-[0_0_0_1px_var(--card-edge)]",
        "group-data-[variant=compact]/acc:size-6 group-data-[variant=compact]/acc:bg-[#f2f5f9] group-data-[variant=compact]/acc:shadow-none dark:group-data-[variant=compact]/acc:bg-hover",
        "group-data-[variant=inverse]/acc:size-6 group-data-[variant=inverse]/acc:bg-white/10 group-data-[variant=inverse]/acc:text-white group-data-[variant=inverse]/acc:shadow-none",
        "group-data-[variant=inverse]/acc:group-data-[state=open]/trigger:bg-lime group-data-[variant=inverse]/acc:group-data-[state=open]/trigger:text-navy",
        "in-data-[slot=accordion-content]:size-[26px]",
      )}
    >
      <svg
        viewBox="0 0 16 16"
        className="size-4 overflow-visible fill-none stroke-current stroke-[2.25] [stroke-linecap:round] group-data-[variant=compact]/acc:size-3 group-data-[variant=inverse]/acc:size-3 in-data-[slot=accordion-content]:size-[13px]"
      >
        <path d="M2 8h12" />
        <path
          d="M8 2v12"
          className="origin-center transition-transform duration-(--duration-slow) ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[state=open]/trigger:[transform:rotate(90deg)_scaleY(0)] motion-reduce:transition-none"
        />
      </svg>
    </span>
  );
}

/**
 * Header button. Optional: a leading `icon`, a `subtitle`, a `count` beside the title, a `status`
 * (a badge) and a `trailing` value at the end (a total or a status, for summaries).
 * `level`: its heading level for screen readers, 3 unless it stands right under the page's title (2).
 */
function AccordionTrigger({
  className,
  children,
  icon,
  subtitle,
  count,
  status,
  trailing,
  level,
  force,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & {
  icon?: React.ReactNode;
  subtitle?: React.ReactNode;
  count?: number;
  status?: React.ReactNode;
  trailing?: React.ReactNode;
  level?: 2;
  force?: "focus";
}) {
  return (
    <AccordionPrimitive.Header aria-level={level} className="m-0 flex font-sans">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        data-force={force}
        className={cn(
          "group/trigger flex min-h-16 w-full cursor-pointer items-center gap-3.5 rounded-[20px] px-5 py-4 text-start text-fg-strong outline-none [-webkit-tap-highlight-color:transparent]",
          "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring disabled:cursor-not-allowed",
          "group-data-[variant=compact]/acc:min-h-[52px] group-data-[variant=compact]/acc:gap-2.5 group-data-[variant=compact]/acc:rounded-[12px] group-data-[variant=compact]/acc:px-2.5 group-data-[variant=compact]/acc:py-2.5 group-data-[variant=compact]/acc:not-disabled:hover:bg-hover",
          "group-data-[variant=grouped]/acc:rounded-none",
          "group-data-[variant=inverse]/acc:min-h-[52px] group-data-[variant=inverse]/acc:gap-2.5 group-data-[variant=inverse]/acc:rounded-[12px] group-data-[variant=inverse]/acc:px-1 group-data-[variant=inverse]/acc:py-2.5 group-data-[variant=inverse]/acc:text-white group-data-[variant=inverse]/acc:focus-visible:outline-lime",
          "in-data-[slot=accordion-content]:min-h-12 in-data-[slot=accordion-content]:gap-2.5 in-data-[slot=accordion-content]:rounded-[14px] in-data-[slot=accordion-content]:px-3.5 in-data-[slot=accordion-content]:py-2.5",
          className,
        )}
        {...props}
      >
        {icon ? (
          <span
            data-slot="accordion-icon"
            className="grid size-10 flex-none place-items-center rounded-[12px] bg-white text-accent-solid shadow-[0_0_0_1px_rgb(11_31_61/0.06)] transition-colors duration-(--duration-base) group-data-[state=open]/trigger:bg-accent-subtle group-data-[state=open]/trigger:shadow-none dark:bg-raised dark:group-data-[state=open]/trigger:bg-accent-subtle [&>svg]:size-5"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="min-w-0 text-[16px] leading-normal font-bold [overflow-wrap:anywhere] group-disabled/trigger:text-fg-disabled group-data-[variant=compact]/acc:text-[15px] group-data-[variant=inverse]/acc:text-[15px] in-data-[slot=accordion-content]:text-[15px] in-data-[slot=accordion-content]:font-semibold">
              {children}
            </span>
            {count !== undefined ? (
              <span className="inline-grid h-[22px] min-w-[22px] place-items-center rounded-full bg-navy px-[7px] text-[12px] leading-none font-bold text-white tabular-nums dark:bg-fg-strong dark:text-page">
                {count}
              </span>
            ) : null}
            {status ? <span className="inline-flex">{status}</span> : null}
          </span>
          {subtitle ? (
            <span className="text-[14px] leading-[1.55] [overflow-wrap:anywhere] text-fg-muted group-disabled/trigger:text-fg-disabled">
              {subtitle}
            </span>
          ) : null}
        </span>
        {trailing ? (
          <span className="flex-none text-[15px] font-semibold whitespace-nowrap text-fg-strong tabular-nums group-disabled/trigger:text-fg-disabled">
            {trailing}
          </span>
        ) : null}
        <Indicator />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/**
 * An answer. `forceMount` keeps a closed answer in the page so its text is in the server HTML (for search engines):
 * closed, it folds to no height and is invisible (so out of the reading and tab order), after the closing animation.
 * Such an answer animates only once someone has opened or closed it (data-used): the server HTML would otherwise play
 * the closing on every answer, unfolding them all for a moment while the page loads.
 */
function markUsed(node: HTMLDivElement | null) {
  if (!node) return;
  // Runs before the browser paints the change, so the first opening or closing animates too
  const watch = new MutationObserver(() => {
    node.dataset.used = "";
    watch.disconnect();
  });
  watch.observe(node, { attributeFilter: ["data-state"] });
  return () => watch.disconnect();
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      ref={props.forceMount ? markUsed : undefined}
      data-slot="accordion-content"
      className={cn(
        "overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none",
        props.forceMount &&
          "not-data-used:animate-none! data-[state=closed]:invisible data-[state=closed]:h-0 data-[state=closed]:transition-[visibility] data-[state=closed]:duration-200 motion-reduce:transition-none",
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-3.5 ps-5 pe-[66px] pb-5 text-[15px] leading-[1.75] text-fg-body",
          "group-has-[[data-slot=accordion-icon]]/item:ps-[74px]",
          "group-data-[variant=compact]/acc:px-2.5 group-data-[variant=compact]/acc:pb-3.5",
          "group-data-[variant=inverse]/acc:px-1 group-data-[variant=inverse]/acc:pb-4 group-data-[variant=inverse]/acc:text-white/80",
          "in-data-[slot=accordion-content]:px-3.5 in-data-[slot=accordion-content]:pb-3.5",
          "[&_strong]:font-semibold [&_strong]:text-fg-strong [&_a:not([class])]:font-semibold [&_a:not([class])]:text-accent-text [&_a:not([class])]:underline [&_a:not([class])]:underline-offset-3",
          "[&_ul:not([class])]:flex [&_ul:not([class])]:flex-col [&_ul:not([class])]:gap-1.5 [&_ul:not([class])>li]:relative [&_ul:not([class])>li]:ps-[18px] [&_ul:not([class])>li]:before:absolute [&_ul:not([class])>li]:before:start-0.5 [&_ul:not([class])>li]:before:top-[0.72em] [&_ul:not([class])>li]:before:size-[7px] [&_ul:not([class])>li]:before:rounded-full [&_ul:not([class])>li]:before:bg-lime [&_ul:not([class])>li]:before:shadow-[0_0_0_1.5px_var(--navy)]",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
