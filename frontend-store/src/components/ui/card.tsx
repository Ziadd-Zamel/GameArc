import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import { Slot } from "radix-ui";

/*
 * GameArc card: the shadcn/ui Card restyled to the old kit. Soft 18px corners, a hairline edge, 20px
 * padding. Static cards have no hover. One component, chosen by props:
 *  - variant: default, elevated (a soft shadow), info (royal tint), unavailable (readable, clearly not
 *    actionable; say why in words inside).
 *  - compact: one row with 16px corners.
 *  - interactive: the whole card is one target and lifts on hover. Use with asChild around one <a>
 *    (or a Link); put no other buttons inside.
 *  - checked + onCheckedChange: a checkbox in card form (add-ons), with a check at the end corner.
 */
const cardVariants = cva(
  "group/card relative flex min-w-0 flex-col gap-4 rounded-[18px] bg-surface p-5 text-start text-fg-strong no-underline",
  {
    variants: {
      variant: {
        default: "shadow-[inset_0_0_0_1px_var(--card-edge)]",
        elevated:
          "shadow-[0_0_0_1px_rgb(11_31_61/0.05),0_2px_4px_rgb(11_31_61/0.04),0_12px_32px_-8px_rgb(11_31_61/0.14)] dark:shadow-[0_0_0_1px_var(--card-edge),0_12px_32px_-8px_rgb(0_0_0/0.5)]",
        info: "bg-accent-subtle shadow-[inset_0_0_0_1px_rgb(46_111_214/0.18)]",
        unavailable:
          "bg-[#f6f8fb] shadow-[inset_0_0_0_1px_var(--card-edge)] dark:bg-sunken [&_[data-slot=card-title]]:text-fg-body [&_[data-slot=icon-box]]:opacity-60 [&_[data-slot=icon-box]]:grayscale",
      },
      compact: { true: "flex-row items-center gap-3 rounded-[16px] px-3.5 py-3" },
      interactive: {
        true: "cursor-pointer outline-none transition-[box-shadow,translate] duration-(--duration-base) ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_#c9d3e0,0_2px_4px_rgb(11_31_61/0.04),0_12px_32px_-8px_rgb(11_31_61/0.14)] active:translate-y-0 data-[force=hover]:-translate-y-0.5 data-[force=hover]:shadow-[inset_0_0_0_1px_#c9d3e0,0_2px_4px_rgb(11_31_61/0.04),0_12px_32px_-8px_rgb(11_31_61/0.14)] dark:hover:shadow-[inset_0_0_0_1px_var(--border-control),0_12px_32px_-8px_rgb(0_0_0/0.5)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[force=focus]:outline-2 data-[force=focus]:outline-solid data-[force=focus]:outline-offset-2 data-[force=focus]:outline-focus-ring",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

const selectable =
  "cursor-pointer pe-12 outline-none transition-[background-color,box-shadow] duration-(--duration-fast) hover:not-aria-checked:shadow-[inset_0_0_0_1px_var(--border-control)] aria-checked:bg-accent-subtle aria-checked:shadow-[inset_0_0_0_1.5px_var(--accent-solid)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

type CardProps = React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    /** Render the single child (an <a> or Link) as the card. */
    asChild?: boolean;
    force?: "hover" | "focus";
    /** Selectable card: its state. Needs onCheckedChange. */
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
  };

function Card({
  className,
  variant,
  compact,
  interactive,
  asChild,
  force,
  checked,
  onCheckedChange,
  children,
  ...props
}: CardProps) {
  const look = cardVariants({ variant, compact, interactive });
  if (onCheckedChange) {
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={!!checked}
        data-slot="card"
        data-compact={compact || undefined}
        onClick={() => onCheckedChange(!checked)}
        className={cn(look, selectable, className)}
        {...(props as React.ComponentProps<"button">)}
      >
        <span
          aria-hidden
          className="absolute end-4 top-4 grid size-[22px] place-items-center rounded-[6px] bg-surface text-white shadow-[inset_0_0_0_1.5px_var(--border-control)] group-aria-checked/card:bg-accent-solid group-aria-checked/card:shadow-none [&>svg]:size-3.5 [&>svg]:stroke-3"
        >
          <CheckIcon className="hidden group-aria-checked/card:block" />
        </span>
        {children}
      </button>
    );
  }
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      data-compact={compact || undefined}
      data-force={force}
      aria-disabled={variant === "unavailable" || undefined}
      className={cn(look, className)}
      {...props}
    >
      {children}
    </Comp>
  );
}

/** Header: an optional icon box, title and subtitle, and an aside (a badge or a menu) at the end. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex items-start gap-3.5", className)} {...props} />;
}

/** Title and subtitle block inside the header. */
function CardHeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-heading"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5 in-[[data-slot=card-header]:has([data-slot=icon-box])]:min-h-11 in-[[data-slot=card-header]:has([data-slot=icon-box])]:justify-center",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn(
        "font-sans text-[17px] leading-[1.45] font-bold text-fg-strong in-data-compact:text-[15px]",
        className,
      )}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-[14px] leading-normal text-fg-muted", className)}
      {...props}
    />
  );
}

/** Aside at the end of the header (a badge, an overflow menu). */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-action" className={cn("-my-1.5 flex-none", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("text-[15px] leading-[1.7] text-fg-body", className)}
      {...props}
    />
  );
}

/** Footer. `split` puts a divider above and spreads the content to both ends. */
function CardFooter({ className, split, ...props }: React.ComponentProps<"div"> & { split?: boolean }) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "mt-auto flex flex-wrap items-center gap-2.5",
        split && "justify-between border-t border-line-subtle pt-4",
        className,
      )}
      {...props}
    />
  );
}

/** Media band at the top, bleeding to the card edges (16:9). Artwork is shown whole by the caller. */
function CardMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-media"
      className={cn(
        "relative -mx-5 -mt-5 aspect-video overflow-hidden rounded-t-[18px] bg-sunken *:size-full",
        className,
      )}
      {...props}
    />
  );
}

/** Chevron for the end of an interactive card; points forward in either direction. */
function CardGo({ className }: { className?: string }) {
  return (
    <ChevronRightIcon
      aria-hidden
      className={cn("size-5 flex-none text-accent-solid rtl:-scale-x-100", className)}
    />
  );
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardGo,
  CardHeader,
  CardHeading,
  CardMedia,
  CardTitle,
  cardVariants,
};
