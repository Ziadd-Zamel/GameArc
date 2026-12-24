import * as React from "react";
import { cn } from "cn";

/*
 * GameArc table: the shadcn/ui Table restyled to the old kit. A rounded box with a hairline edge; it
 * scrolls sideways if it must (and can then be focused and scrolled by keyboard; give `label`).
 * Numbers (`numeric`) align to the end with even digits. With `stack`, screens under 640px show each
 * row as a card with the column name beside each value: give every TableCell its `label`.
 */
function Table({
  className,
  stack,
  label,
  ...props
}: React.ComponentProps<"table"> & { stack?: boolean; label?: string }) {
  return (
    <div
      data-slot="table-container"
      data-stack={stack || undefined}
      tabIndex={0}
      role="region"
      aria-label={label}
      className={cn(
        "group/table w-full overflow-x-auto rounded-[18px] bg-surface shadow-[inset_0_0_0_1px_var(--card-edge)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        stack && "max-[639px]:overflow-visible max-[639px]:bg-transparent max-[639px]:shadow-none",
      )}
    >
      <table
        data-slot="table"
        className={cn(
          "w-full min-w-[640px] border-collapse text-[14px] text-fg-strong",
          stack && "max-[639px]:block max-[639px]:min-w-0",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "px-[18px] pt-4 pb-1 text-start text-[15px] font-bold group-data-stack/table:max-[639px]:block group-data-stack/table:max-[639px]:px-0 group-data-stack/table:max-[639px]:pt-0 group-data-stack/table:max-[639px]:pb-2.5",
        className,
      )}
      {...props}
    />
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("group-data-stack/table:max-[639px]:sr-only", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "[&>tr:last-child>td]:border-b-0 group-data-stack/table:max-[639px]:flex group-data-stack/table:max-[639px]:flex-col group-data-stack/table:max-[639px]:gap-2.5",
        className,
      )}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-line-subtle font-bold", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "group-data-stack/table:max-[639px]:flex group-data-stack/table:max-[639px]:flex-col group-data-stack/table:max-[639px]:rounded-[16px] group-data-stack/table:max-[639px]:bg-surface group-data-stack/table:max-[639px]:px-3.5 group-data-stack/table:max-[639px]:py-1 group-data-stack/table:max-[639px]:shadow-[inset_0_0_0_1px_var(--card-edge)]",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, numeric, ...props }: React.ComponentProps<"th"> & { numeric?: boolean }) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={cn(
        "border-b border-line-subtle px-[18px] py-3 text-start text-[13px] font-semibold whitespace-nowrap text-fg-muted",
        numeric && "text-end",
        className,
      )}
      {...props}
    />
  );
}

/** A cell. `label` is the column name, shown beside the value when the table stacks on phones. */
function TableCell({
  className,
  numeric,
  label,
  ...props
}: React.ComponentProps<"td"> & { numeric?: boolean; label?: string }) {
  return (
    <td
      data-slot="table-cell"
      data-label={label}
      className={cn(
        "h-16 border-b border-line-subtle px-[18px] py-2.5 align-middle",
        numeric && "text-end whitespace-nowrap tabular-nums",
        "group-data-stack/table:max-[639px]:flex group-data-stack/table:max-[639px]:h-auto group-data-stack/table:max-[639px]:items-baseline group-data-stack/table:max-[639px]:justify-between group-data-stack/table:max-[639px]:gap-4 group-data-stack/table:max-[639px]:border-dashed group-data-stack/table:max-[639px]:border-[#dde3ea] group-data-stack/table:max-[639px]:px-0 group-data-stack/table:max-[639px]:py-[11px] group-data-stack/table:max-[639px]:text-end group-data-stack/table:max-[639px]:font-semibold dark:group-data-stack/table:max-[639px]:border-line-subtle",
        "group-data-stack/table:max-[639px]:before:flex-none group-data-stack/table:max-[639px]:before:text-start group-data-stack/table:max-[639px]:before:font-normal group-data-stack/table:max-[639px]:before:text-fg-muted group-data-stack/table:max-[639px]:before:content-[attr(data-label)]",
        "group-data-stack/table:max-[639px]:[tr>&:last-child]:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
