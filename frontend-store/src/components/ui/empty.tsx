import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/*
 * GameArc empty state: the shadcn/ui Empty restyled to the old kit. One family for "nothing here yet"
 * and "something is in the way", in three sizes:
 *  - compact: one tinted row inside a list or a panel (icon or small illustration, text, action);
 *  - standard: a section with no content (illustration, heading, one sentence, actions);
 *  - page: a whole page (larger illustration and heading).
 * kind="problem" (connection, failure, maintenance, restricted) tints compact rows red, or amber with
 * tone="warning". Pass `announce` when it replaces content after an action, so it is read out.
 * Parts: EmptyMedia (an Illustration, or an icon in compact), EmptyHeader with EmptyTitle and
 * EmptyDescription, EmptyContent for at most one primary and one secondary action.
 */
const emptyVariants = cva("group/empty flex flex-col items-center text-center", {
  variants: {
    size: {
      compact:
        "flex-row items-center gap-3.5 rounded-[16px] bg-[#f5f7fb] px-3.5 py-3 text-start max-[479px]:flex-wrap dark:bg-hover data-[kind=problem]:bg-[#fdf6f6] dark:data-[kind=problem]:bg-danger-subtle data-[kind=problem]:data-[tone=warning]:bg-[#fdf8ee] dark:data-[kind=problem]:data-[tone=warning]:bg-warning-subtle",
      standard: "gap-4 px-5 pt-7 pb-8",
      page: "gap-5 px-5 pt-12 pb-14",
    },
  },
  defaultVariants: { size: "standard" },
});

function Empty({
  className,
  size = "standard",
  kind = "empty",
  tone,
  announce,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyVariants> & { kind?: "empty" | "problem"; tone?: "warning"; announce?: boolean }) {
  return (
    <div
      data-slot="empty"
      data-size={size}
      data-kind={kind}
      data-tone={tone}
      role={announce ? "alert" : undefined}
      className={cn(emptyVariants({ size }), className)}
      {...props}
    />
  );
}

/** An Illustration, or (compact) a 40px icon tile. */
function EmptyMedia({
  className,
  variant = "illustration",
  ...props
}: React.ComponentProps<"div"> & { variant?: "illustration" | "icon" }) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      aria-hidden
      className={cn(
        "flex flex-none justify-center *:data-[slot=illustration]:h-32 group-data-[size=compact]/empty:-my-1 group-data-[size=compact]/empty:*:data-[slot=illustration]:h-[52px] group-data-[size=page]/empty:*:data-[slot=illustration]:h-[188px]",
        variant === "icon" &&
          "grid size-10 place-items-center rounded-[12px] bg-white text-accent-solid shadow-[0_0_0_1px_rgb(11_31_61/0.06)] group-data-[kind=problem]/empty:text-danger group-data-[kind=problem]/empty:group-data-[tone=warning]/empty:text-warning-text dark:bg-raised [&>svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex max-w-[42ch] flex-col gap-1.5 group-data-[size=compact]/empty:max-w-none group-data-[size=compact]/empty:min-w-0 group-data-[size=compact]/empty:flex-1 group-data-[size=compact]/empty:gap-0.5 group-data-[size=page]/empty:max-w-[46ch] group-data-[size=page]/empty:gap-2.5",
        className,
      )}
      {...props}
    />
  );
}

/** The heading. Use `as` for the right level (h1 when it is the whole page, h2 on a page, h3 in a section; p in compact rows). */
function EmptyTitle({
  className,
  as: As = "h3",
  ...props
}: React.ComponentProps<"h3"> & { as?: "h1" | "h2" | "h3" | "h4" | "p" }) {
  return (
    <As
      data-slot="empty-title"
      className={cn(
        "font-sans text-[17px] leading-[1.45] font-bold text-fg-strong group-data-[size=compact]/empty:text-[15px] group-data-[size=page]/empty:font-heading group-data-[size=page]/empty:text-[clamp(24px,4vw,30px)] group-data-[size=page]/empty:leading-[1.3] group-data-[size=page]/empty:font-medium",
        className,
      )}
      {...props}
    />
  );
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-[15px] leading-[1.7] text-fg-body group-data-[size=compact]/empty:text-[14px] group-data-[size=compact]/empty:leading-[1.55] group-data-[size=page]/empty:text-[16px] [&_a]:font-semibold [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-3",
        className,
      )}
      {...props}
    />
  );
}

/** Actions: at most one primary and one secondary. */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex flex-wrap items-center justify-center gap-2.5 *:max-w-full group-data-[size=page]/empty:mt-2 group-data-[size=standard]/empty:mt-1 group-data-[size=compact]/empty:flex-none max-[479px]:group-data-[size=compact]/empty:w-full max-[479px]:group-data-[size=compact]/empty:justify-start max-[479px]:group-data-[size=compact]/empty:ps-[54px] max-[479px]:group-has-[[data-variant=illustration]]/empty:ps-0",
        className,
      )}
      {...props}
    />
  );
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle };
