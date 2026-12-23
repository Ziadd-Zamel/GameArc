"use client";

import * as React from "react";
import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import { Slot } from "radix-ui";

/*
 * GameArc breadcrumbs: the shadcn/ui Breadcrumb restyled to the old kit. Links up the hierarchy, the
 * current page last (BreadcrumbPage, aria-current). Separators point forward in the reading direction.
 * With `collapse`, items marked `middle` fold into "…" under 640px; pressing it shows them (give
 * BreadcrumbEllipsis a `label`, like "Show full path").
 */
const Ctx = React.createContext<{ folded: boolean; expand: () => void }>({ folded: false, expand: () => {} });

function Breadcrumb({ collapse, ...props }: React.ComponentProps<"nav"> & { collapse?: boolean }) {
  const [expanded, setExpanded] = React.useState(false);
  const folded = !!collapse && !expanded;
  return (
    <Ctx value={{ folded, expand: () => setExpanded(true) }}>
      <nav data-slot="breadcrumb" data-folded={folded || undefined} className="group/crumbs" {...props} />
    </Ctx>
  );
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex flex-wrap items-center gap-0.5 text-[14px]", className)}
      {...props}
    />
  );
}

/** One level. `middle` marks a level that folds into "…" on phones. */
function BreadcrumbItem({ className, middle, ...props }: React.ComponentProps<"li"> & { middle?: boolean }) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(
        "inline-flex min-w-0 items-center gap-0.5",
        middle && "max-[639px]:group-data-folded/crumbs:hidden",
        className,
      )}
      {...props}
    />
  );
}

const crumb =
  "inline-flex min-h-8 cursor-pointer items-center rounded-full px-1.5 font-medium text-fg-body no-underline outline-none hover:text-accent-text hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-ring";

function BreadcrumbLink({ asChild, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp data-slot="breadcrumb-link" className={cn(crumb, className)} {...props} />;
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("max-w-[28ch] truncate px-1.5 font-semibold text-fg-strong", className)}
      {...props}
    />
  );
}

function BreadcrumbSeparator({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden
      className={cn("inline-flex", className)}
      {...props}
    >
      <ChevronRightIcon className="size-3.5 flex-none text-fg-disabled rtl:-scale-x-100" />
    </li>
  );
}

/** The "…" that stands for the folded levels on phones; pressing it shows them. */
function BreadcrumbEllipsis({ label }: { label: string }) {
  const { folded, expand } = React.use(Ctx);
  if (!folded) return null;
  return (
    <li data-slot="breadcrumb-ellipsis" className="hidden items-center gap-0.5 max-[639px]:inline-flex">
      <button type="button" aria-label={label} onClick={expand} className={crumb}>
        …
      </button>
      <ChevronRightIcon aria-hidden className="size-3.5 flex-none text-fg-disabled rtl:-scale-x-100" />
    </li>
  );
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
};
