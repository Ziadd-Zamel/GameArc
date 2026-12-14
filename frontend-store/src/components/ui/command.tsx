"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "cn"

import {
  InputGroup,
  InputGroupAddon,
} from "@/components/ui/input-group"
import { SearchIcon, CheckIcon } from "lucide-react"

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden bg-transparent text-fg-strong",
        className
      )}
      {...props}
    />
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="mb-1.5">
      <InputGroup className="h-10! gap-2 rounded-[10px]! bg-[#f2f5fa] px-3! text-[15px]! shadow-none! hover:shadow-none! has-focus:shadow-[inset_0_0_0_2px_var(--focus-ring)]! dark:bg-sunken">
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-0 flex-1 bg-transparent text-[15px] font-medium text-fg-strong outline-hidden placeholder:font-normal placeholder:text-field-placeholder disabled:cursor-not-allowed disabled:opacity-55 [[dir=rtl]_&[dir=auto]:placeholder-shown]:[direction:rtl]",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-[18px]! shrink-0 text-field-muted"
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-[264px] scroll-py-1 overscroll-contain overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("px-3 py-[18px] text-center text-[14px] leading-[1.6] text-field-muted [&_strong]:block [&_strong]:font-semibold [&_strong]:text-fg-strong", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-fg-strong **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-2.5 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-[12px] **:[[cmdk-group-heading]]:leading-4 **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:text-field-muted first:**:[[cmdk-group-heading]]:pt-1 [:lang(en)_&]:**:[[cmdk-group-heading]]:text-[11.5px] [:lang(en)_&]:**:[[cmdk-group-heading]]:tracking-[0.05em] [:lang(en)_&]:**:[[cmdk-group-heading]]:uppercase",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("mx-1 my-1.5 h-px bg-line-subtle", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-[15px] leading-[1.35] font-medium text-fg-strong outline-hidden select-none data-[checked=true]:font-semibold data-[disabled=true]:cursor-not-allowed data-[disabled=true]:text-fg-disabled data-selected:bg-field-menu-hover [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px] [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-accent-text",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ms-auto stroke-[2.5] text-royal opacity-0 dark:text-focus-ring group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100"
      />
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ms-auto text-[13px] text-field-muted",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
