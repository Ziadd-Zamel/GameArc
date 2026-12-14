"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input, fieldShape, groupStates } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

/*
 * GameArc input group: one field with things inside it. Prefix/suffix text, icons, flags and inline icon
 * actions (show password, clear, copy) sit inside the pill with no containers of their own.
 */
function InputGroup({ className, ...props }: React.ComponentProps<"div"> & { "data-force"?: "hover" | "focus" }) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        fieldShape,
        groupStates,
        "group/input-group relative has-[>textarea]:h-auto has-[>textarea]:rounded-[20px] has-[>textarea]:px-0",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-full flex-none cursor-text items-center gap-1 text-[16px] font-medium whitespace-nowrap text-field-muted select-none in-data-[field-size=md]:text-[15px] in-data-[field-size=sm]:text-[14px] [&>svg:not([class*='size-'])]:size-5 in-data-[field-size=sm]:[&>svg:not([class*='size-'])]:size-4 [&>svg]:stroke-[1.9]",
  {
    variants: {
      align: {
        "inline-start": "order-first has-[>button]:-ms-2",
        "inline-end": "order-last has-[>button]:-me-2",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

/* Inline icon action: a quiet round 36px target, darker on hover. */
const inputGroupButtonVariants = cva(
  "flex-none shadow-none! translate-y-0! text-field-muted is-hover:bg-[rgb(11_31_61/0.06)] is-hover:text-fg-strong dark:is-hover:bg-hover data-[done=true]:text-field-ok [&>svg]:stroke-[1.9]",
  {
    variants: {
      size: {
        xs: "h-7 gap-1 px-2.5 text-[13px]",
        sm: "h-8 px-3 text-[14px]",
        "icon-xs": "size-7 p-0 [&>svg]:size-4!",
        "icon-sm": "size-9 p-0 in-data-[field-size=md]:size-[34px] in-data-[field-size=sm]:size-7 [&>svg]:size-5! in-data-[field-size=sm]:[&>svg]:size-4!",
      },
    },
    defaultVariants: {
      size: "icon-sm",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "icon-sm",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-[16px] font-medium text-field-muted in-data-[field-size=md]:text-[15px] in-data-[field-size=sm]:text-[14px] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "h-full w-0 flex-1 rounded-none bg-transparent px-0! shadow-none! read-only:bg-transparent read-only:outline-none! disabled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-[20px] bg-transparent shadow-none! disabled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
