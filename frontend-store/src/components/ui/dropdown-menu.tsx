"use client"

import * as React from "react"
import { cn } from "cn"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"

import { CheckIcon, ChevronDownIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

/*
 * GameArc dropdown menu: the shadcn/ui DropdownMenu restyled to the old kit's action menu. A raised
 * panel with 18px corners; 42px rows; destructive rows in red; checked rows end in a royal check.
 * menuPanel and menuItem are shared with the context menu.
 * DropdownMenuTrigger look="menu" is a menu button (label and chevron); look="overflow" is the round
 * "more" button (horizontal dots, never mirrored). Both need `label`.
 * Keyboard: Enter/Space/↓ open, arrows move, typing jumps, Escape closes and returns focus.
 */
const menuPanel =
  "z-(--z-overlay) max-h-(--radix-dropdown-menu-content-available-height) min-w-[220px] max-w-[min(320px,calc(100vw-24px))] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-[18px] bg-raised p-1.5 text-fg-strong shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_2px_4px_rgb(11_31_61/0.04),0_12px_32px_-8px_rgb(11_31_61/0.14)] outline-none dark:shadow-[0_0_0_1px_var(--card-edge),0_12px_32px_-8px_rgb(0_0_0/0.5)] data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"

/** One row: 42px, 12px corners, 15px text, an 18px icon at the start. */
const menuItem =
  "group/menu-item relative flex min-h-[42px] w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 text-start text-[15px] leading-[1.4] font-medium text-fg-strong outline-none select-none focus:bg-field-menu-hover data-highlighted:bg-field-menu-hover data-[force=active]:bg-field-menu-hover data-inset:ps-[42px] [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg]:text-fg-body data-[variant=destructive]:text-danger-text data-[variant=destructive]:[&_svg]:text-danger-text data-[variant=destructive]:focus:bg-danger-subtle data-[variant=destructive]:data-highlighted:bg-danger-subtle data-disabled:cursor-not-allowed data-disabled:bg-transparent data-disabled:text-fg-disabled data-disabled:[&_svg]:text-control-disabled-on"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  look,
  label,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger> & { look?: "menu" | "overflow"; label?: string }) {
  if (look === "menu")
    return (
      <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" asChild {...props}>
        <Button variant="outline" className="group/trigger">
          {children ?? label}
          <ChevronDownIcon aria-hidden className="transition-transform duration-(--duration-base) group-data-[state=open]/trigger:rotate-180" />
        </Button>
      </DropdownMenuPrimitive.Trigger>
    )
  if (look === "overflow")
    return (
      <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" asChild {...props}>
        <Button variant="ghost" size="icon" aria-label={label}>
          <MoreHorizontalIcon aria-hidden />
        </Button>
      </DropdownMenuPrimitive.Trigger>
    )
  return (
    <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props}>
      {children}
    </DropdownMenuPrimitive.Trigger>
  )
}

function DropdownMenuContent({
  className,
  align = "start",
  sideOffset = 6,
  collisionPadding = 12,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        align={align}
        className={cn(menuPanel, className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        menuItem,
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        menuItem, "pe-10 data-[state=checked]:font-semibold",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-3 flex items-center justify-center [&_svg]:stroke-[2.5]! [&_svg]:text-accent-solid!"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        menuItem, "pe-10 data-[state=checked]:font-semibold",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-3 flex items-center justify-center [&_svg]:stroke-[2.5]! [&_svg]:text-accent-solid!"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-3 pt-2 pb-1 text-[13px] font-semibold text-fg-muted data-inset:ps-[42px]",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("mx-1 my-1.5 h-px bg-line-subtle", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto text-[13px] font-normal text-fg-muted",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        menuItem, "data-open:bg-field-menu-hover",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:-scale-x-100" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        menuPanel, "min-w-[180px]",
        className
      )}
      {...props}
    />
  )
}

export {
  menuItem,
  menuPanel,
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
