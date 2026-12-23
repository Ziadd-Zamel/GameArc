import * as React from "react";
import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Slot } from "radix-ui";

import { buttonVariants } from "@/components/ui/button";

/*
 * GameArc pagination: the shadcn/ui Pagination restyled to the old kit. Previous/next (outline pills)
 * plus page numbers on wider screens; previous/next as round arrows plus PaginationSummary ("Page 3 of
 * 12") on phones. The current page is a navy circle with aria-current. Arrows point in the reading
 * direction. Pages are links (good for search engines); pass asChild to use the router's Link.
 * pageList(current, total) gives the numbers to show, with "gap" where pages are skipped.
 */
function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of set) {
    if (p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="pagination"
      className={cn("flex items-center justify-center gap-2", className)}
      {...props}
    />
  );
}

/** The page numbers; hidden on phones, where PaginationSummary shows instead. */
function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1 max-[639px]:hidden", className)}
      {...props}
    />
  );
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

function PaginationLink({
  className,
  isActive,
  asChild,
  ...props
}: React.ComponentProps<"a"> & { isActive?: boolean; asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "grid h-10 min-w-10 cursor-pointer place-items-center rounded-full px-2 text-[15px] font-semibold text-fg-strong no-underline tabular-nums outline-none hover:not-aria-[current]:bg-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring aria-[current=page]:bg-navy aria-[current=page]:text-white dark:aria-[current=page]:bg-fg-strong dark:aria-[current=page]:text-page",
        className,
      )}
      {...props}
    />
  );
}

type StepProps = React.ComponentProps<"a"> & { label: string; disabled?: boolean; asChild?: boolean };

function Step({
  label,
  disabled,
  asChild,
  side,
  className,
  children,
  ...props
}: StepProps & { side: "prev" | "next" }) {
  const Icon = side === "prev" ? ChevronLeftIcon : ChevronRightIcon;
  const icon = <Icon aria-hidden className="rtl:-scale-x-100" />;
  if (disabled)
    return (
      <span
        aria-disabled
        className={cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-none opacity-50 max-[639px]:w-10 max-[639px]:px-0",
          className,
        )}
      >
        {side === "prev" ? icon : null}
        <span className="max-[639px]:sr-only">{label}</span>
        {side === "next" ? icon : null}
      </span>
    );
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      aria-label={label}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "no-underline max-[639px]:w-10 max-[639px]:px-0",
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {side === "prev" ? icon : null}
          <span className="max-[639px]:sr-only">{label}</span>
          {side === "next" ? icon : null}
        </>
      )}
    </Comp>
  );
}

function PaginationPrevious(props: StepProps) {
  return <Step side="prev" {...props} />;
}

function PaginationNext(props: StepProps) {
  return <Step side="next" {...props} />;
}

function PaginationEllipsis({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("grid w-6 place-items-center text-fg-muted", className)}
    >
      …
    </span>
  );
}

/** "Page 3 of 12", shown on phones in place of the numbers. */
function PaginationSummary({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-live="polite"
      className={cn(
        "hidden px-1 text-[14px] font-semibold whitespace-nowrap text-fg-body max-[639px]:block",
        className,
      )}
      {...props}
    />
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationSummary,
  pageList,
};
