import * as React from "react";
import { cn } from "cn";
import { Slot } from "radix-ui";

/*
 * GameArc list: the shadcn/ui Item restyled to the old kit's list. ItemGroup is one rounded box with a
 * hairline edge and dividers between rows; each Item is a row (64px tall at least) with an optional
 * leading ItemMedia, ItemContent (ItemTitle, ItemDescription) and trailing ItemActions (a value, a
 * badge, a chevron). An Item with asChild around a link is one target that tints on hover.
 */
function ItemGroup({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="item-group"
      className={cn(
        "rounded-[18px] bg-surface shadow-[inset_0_0_0_1px_var(--card-edge)] *:not-first:border-t *:not-first:border-line-subtle",
        className,
      )}
      {...props}
    />
  );
}

function Item({ className, asChild, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <li className="group/li">
      <Comp
        data-slot="item"
        className={cn(
          "flex min-h-16 items-center gap-3.5 px-4 py-3 text-fg-strong no-underline outline-none group-first/li:rounded-t-[18px] group-last/li:rounded-b-[18px]",
          "[a&]:cursor-pointer [a&]:hover:bg-[#f8fafc] dark:[a&]:hover:bg-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
          className,
        )}
        {...props}
      />
    </li>
  );
}

function ItemMedia({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-media" className={cn("flex flex-none items-center", className)} {...props} />;
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
      {...props}
    />
  );
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("text-[15px] leading-[1.45] font-semibold", className)}
      {...props}
    />
  );
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn("text-[14px] leading-normal text-fg-muted", className)}
      {...props}
    />
  );
}

/** Trailing value, badge or chevron. */
function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn(
        "flex flex-none items-center gap-2 text-[14px] text-fg-body [&>svg]:size-[18px] [&>svg]:text-fg-disabled",
        className,
      )}
      {...props}
    />
  );
}

export { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle };
