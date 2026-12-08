"use client";

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import * as React from "react";
import { type DayButton, DayPicker, getDefaultClassNames } from "react-day-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-surface-raised group/calendar [--cell-size:--spacing(9)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString("default", { month: "short" }),
        formatWeekdayName: (date) => date.toLocaleString("default", { weekday: "short" }).charAt(0),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("flex gap-4 flex-col md:flex-row relative", defaultClassNames.months),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none rounded-md",
          "border-border-default bg-transparent text-weaker hover:bg-neutral-weakest hover:text-strong",
          "dark:border-border-default dark:bg-transparent dark:text-weaker dark:hover:bg-neutral-weakest",
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none rounded-md",
          "border-border-default bg-transparent text-weaker hover:bg-neutral-weakest hover:text-strong",
          "dark:border-border-default dark:bg-transparent dark:text-weaker dark:hover:bg-neutral-weakest",
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          "flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          "w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          "relative has-focus:border-ring border border-border-default shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] rounded-md",
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn("absolute bg-popover inset-0 opacity-0", defaultClassNames.dropdown),
        caption_label: cn(
          "select-none font-semibold text-strong",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-md pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-weaker [&>svg]:size-3.5",
          defaultClassNames.caption_label,
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-weaker w-(--cell-size) font-normal text-[0.8rem] select-none flex items-center justify-center h-(--cell-size)",
          defaultClassNames.weekday,
        ),
        week: cn("flex w-full", defaultClassNames.week),
        week_number_header: cn("select-none w-(--cell-size)", defaultClassNames.week_number_header),
        week_number: cn("text-[0.8rem] select-none text-weaker", defaultClassNames.week_number),
        day: cn(
          "relative w-full h-full p-0 text-center select-none aspect-square",
          // range background spans full cell width
          "[&[data-selected=true]]:bg-transparent",

          defaultClassNames.day,
        ),
        range_start: cn(defaultClassNames.range_start, "rounded-none bg-brand-primary-weakest"),
        range_middle: cn(defaultClassNames.range_middle, "rounded-none bg-brand-primary-weakest"),
        range_end: cn(defaultClassNames.range_end, "rounded-none bg-brand-primary-weakest"),
        today: cn("bg-neutral-weakest text-strong rounded-md", defaultClassNames.today),
        outside: cn("text-weakest aria-selected:text-weakest", defaultClassNames.outside),
        disabled: cn("text-weakest opacity-50", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        // biome-ignore lint/correctness/noComponentHookFactories: DayPicker slot API
        Root: ({ className, rootRef, ...props }) => {
          return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />;
        },
        // biome-ignore lint/correctness/noComponentHookFactories: DayPicker slot API
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return <ChevronLeftIcon className={cn("size-4", className)} {...props} />;
          }

          if (orientation === "right") {
            return <ChevronRightIcon className={cn("size-4", className)} {...props} />;
          }

          return <ChevronDownIcon className={cn("size-4", className)} {...props} />;
        },
        DayButton: CalendarDayButton,
        // biome-ignore lint/correctness/noComponentHookFactories: DayPicker slot API
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon-sm"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "font-semibold text-sm text-strong rounded-none border-none bg-transparent p-0",
        // Kill gotht dark fills — those were the muddy day-cell grid
        "dark:border-transparent dark:bg-transparent dark:hover:bg-brand-primary-weakest dark:focus:bg-brand-primary-weakest",
        // Hover
        "hover:bg-brand-primary-weakest hover:text-brand-primary",
        // Selected single day
        "data-[selected-single=true]:rounded-md data-[selected-single=true]:bg-brand-primary data-[selected-single=true]:text-white data-[selected-single=true]:hover:bg-brand-primary",
        "dark:data-[selected-single=true]:bg-brand-primary dark:data-[selected-single=true]:text-white",
        // Range — no start/end radius so the bar is continuous
        "data-[range-middle=true]:bg-brand-primary-weakest data-[range-middle=true]:text-brand-primary",
        "data-[range-start=true]:bg-brand-primary-weakest data-[range-start=true]:text-brand-primary data-[range-start=true]:hover:bg-brand-primary-weakest",
        "data-[range-end=true]:bg-brand-primary-weakest data-[range-end=true]:text-brand-primary data-[range-end=true]:hover:bg-brand-primary-weakest",
        // Layout
        "flex aspect-square h-(--cell-size) w-(--cell-size) min-w-(--cell-size) flex-col leading-none",
        "[&>span]:text-xs [&>span]:opacity-70",
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
