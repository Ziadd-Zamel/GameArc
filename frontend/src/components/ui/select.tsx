"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";

import { useLocale } from "next-intl";
import { cn } from "@/lib/utils/cn";

type SelectTriggerSize = "sm" | "md" | "lg" | "default" | "dashboard";

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectGroup({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: SelectTriggerSize;
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        // Base
        "flex w-full min-w-0 items-center justify-between gap-2 whitespace-nowrap outline-none cursor-pointer",
        "rounded-full border transition-all duration-300",
        "rtl:flex-row-reverse",

        // Colors — matches Input
        "bg-[var(--bg-surface-neutral)] border-[var(--border-default)] text-slate-700",
        "dark:bg-[var(--bg-neutral-weakest)] dark:border-[var(--border-default)] dark:text-gray-200",

        // Hover / Focus
        "hover:border-primary-500 hover:bg-[var(--bg-surface-neutral)] focus:ring-0 focus:outline-none",
        "dark:hover:border-primary-400 dark:hover:bg-[var(--bg-surface-neutral)]",

        // Disabled
        "disabled:cursor-not-allowed disabled:bg-[var(--bg-neutral-weakest)] disabled:border-transparent disabled:opacity-50",
        "dark:disabled:bg-[var(--bg-neutral-weakest)] dark:disabled:border-transparent",

        // Size variants — matches Input
        size === "default" && "h-12 px-6 py-2 text-sm",
        size === "lg" && "h-10 px-6 py-2 text-sm",
        size === "md" && "h-8 px-4 py-1 text-sm",
        size === "sm" && "h-6 px-4 py-1 text-xs",

        // Dashboard variant — matches Input dashboard
        size === "dashboard" &&
          cn(
            "h-10 p-2 rounded-sm bg-[var(--bg-surface-neutral)] dark:bg-[var(--bg-surface-neutral)] border-border-default! text-sm text-strong",
            "focus:ring-1 focus:ring-brand-primary",
            "disabled:cursor-not-allowed disabled:!bg-[var(--bg-surface-neutral)] disabled:dark:!bg-[var(--bg-surface-neutral)]",
            "disabled:!text-strong disabled:!border-border-default disabled:!opacity-100",
          ),

        // SVG icon
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        "[&_svg:not([class*='size-'])]:size-4",
        "[&_svg:not([class*='text-'])]:text-muted-foreground",

        className,
      )}
      {...props}
    >
      {children}

      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon
          className={cn(
            "opacity-50",
            size === "dashboard" ? "size-3" : "size-4",
          )}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const locale = useLocale();

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "relative z-50 max-h-[200px] min-w-32 overflow-x-hidden overflow-y-auto",

          // Shape
          "rounded-2xl border shadow-md",
          "origin-(--radix-select-content-transform-origin)",

          // Colors
          "border-[var(--border-default)] bg-[var(--bg-surface-neutral)] text-slate-700",
          "dark:border-[var(--border-default)] dark:bg-[var(--bg-neutral-weakest)] dark:text-gray-200",

          // Animations
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
          "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",

          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",

          className,
        )}
        position={position}
        {...props}
        style={{ direction: locale === "ar" ? "rtl" : "ltr" }}
      >
        <SelectScrollUpButton />

        <SelectPrimitive.Viewport
          className={cn(
            "p-1.5",
            position === "popper" &&
              "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width) scroll-my-1",
          )}
        >
          {children}
        </SelectPrimitive.Viewport>

        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-pointer select-none items-center gap-2",
        "rounded-sm py-3 ps-4 pe-8 text-sm outline-hidden",
        "transition-colors duration-200",

        "data-disabled:pointer-events-none data-disabled:opacity-50",

        "text-slate-700 hover:bg-slate-100 focus:bg-slate-100",
        "dark:text-gray-200 dark:hover:bg-gray-600 dark:focus:bg-gray-600",

        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        "[&_svg:not([class*='size-'])]:size-4",
        "[&_svg:not([class*='text-'])]:text-muted-foreground",

        "*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",

        className,
      )}
      {...props}
    >
      <span className="absolute end-2 flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>

      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
