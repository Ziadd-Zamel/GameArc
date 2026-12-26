import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

/*
 * GameArc button: the shadcn/ui Button restyled to the approved GameArc kit.
 * Fully rounded, roomy padding. Heights 32 / 40 / 44 (sm / default / lg); icon buttons are circles.
 *   default             primary: lime gradient, navy label, calm shadow. One per view.
 *   accent              flat lime
 *   secondary           royal tint, royal label, hairline royal ring
 *   outline             white, grey ring; royal ring and label on hover
 *   ghost               no fill until hovered (icon buttons rest on a light fill)
 *   link                text action: royal, bold, underline on hover
 *   destructive         red · destructive-subtle  pale red
 * Disabled is one quiet look for every variant. `loading` keeps the width and shows a spinner.
 * `force` (review only) shows hover, pressed or focus without interacting.
 */
const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent font-semibold leading-none whitespace-nowrap outline-none select-none",
    "transition-[background-color,color,box-shadow,translate] duration-(--duration-fast) ease-[cubic-bezier(0.2,0.8,0.2,1)]",
    "is-pressed:translate-y-px",
    "is-focus:ring-2 is-focus:ring-royal is-focus:ring-offset-2 is-focus:ring-offset-surface dark:is-focus:ring-focus-ring",
    "disabled:cursor-not-allowed disabled:bg-[#eef1f5] disabled:bg-none disabled:text-fg-disabled disabled:shadow-none disabled:translate-y-0 dark:disabled:bg-sunken dark:disabled:shadow-none",
    "aria-busy:cursor-progress",
    "pointer-coarse:before:absolute pointer-coarse:before:-inset-0.5",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-2",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-[linear-gradient(180deg,#c4ef55_0%,var(--color-lime)_100%)] font-bold text-on-cta",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.55),inset_0_-1px_0_rgb(63_90_0/0.16),0_1px_2px_rgb(11_31_61/0.1),0_3px_8px_-3px_rgb(11_31_61/0.18)]",
          "is-hover:-translate-y-px is-hover:bg-[linear-gradient(180deg,var(--color-lime)_0%,#a9da2c_100%)]",
          "is-hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(63_90_0/0.18),0_2px_4px_rgb(11_31_61/0.1),0_6px_14px_-6px_rgb(11_31_61/0.25)]",
          "is-pressed:translate-y-0 is-pressed:bg-[#9ccd1f] is-pressed:bg-none is-pressed:shadow-[inset_0_2px_3px_rgb(63_90_0/0.25)]",
          "is-focus:shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]",
        ],
        accent: "bg-lime text-on-cta is-hover:bg-[#a8d930] is-pressed:bg-[#98c824]",
        /* On a lime area, where the lime button would not show */
        navy: "bg-navy text-white is-hover:bg-[#16305a] is-pressed:bg-[#081730]",
        secondary: [
          "bg-accent-subtle text-accent-text shadow-[inset_0_0_0_1px_rgb(46_111_214/0.16)] is-focus:shadow-none",
          "is-hover:bg-[color-mix(in_srgb,var(--accent-subtle),var(--accent-solid)_8%)]",
          "is-pressed:bg-[color-mix(in_srgb,var(--accent-subtle),var(--accent-solid)_16%)]",
        ],
        outline: [
          "bg-surface text-fg-strong shadow-[inset_0_0_0_1px_#cbd4e1,0_1px_2px_rgb(11_31_61/0.05),0_2px_8px_-2px_rgb(11_31_61/0.06)]",
          "dark:shadow-[inset_0_0_0_1px_var(--border-control)]",
          "is-hover:text-accent-text is-hover:shadow-[inset_0_0_0_1px_var(--accent-solid),0_1px_2px_rgb(11_31_61/0.05),0_2px_8px_-2px_rgb(11_31_61/0.06)]",
          "is-pressed:bg-accent-subtle is-pressed:text-accent-text is-pressed:shadow-[inset_0_0_0_1px_var(--accent-solid)]",
        ],
        ghost: [
          "bg-transparent text-[#3e4c64] dark:text-fg-body",
          "is-hover:bg-accent-subtle is-hover:text-accent-text",
          "is-pressed:bg-[color-mix(in_srgb,var(--accent-subtle),var(--accent-solid)_16%)] is-pressed:text-accent-text",
          "disabled:bg-transparent dark:disabled:bg-transparent",
        ],
        link: [
          "h-auto! min-h-8 min-w-0! rounded-[6px]! bg-transparent px-1! font-bold text-accent-text",
          "underline decoration-transparent decoration-[1.5px] underline-offset-[5px] transition-[color,text-decoration-color]",
          "after:absolute after:-inset-x-1 after:-inset-y-1.5",
          "is-hover:decoration-current is-pressed:translate-y-0 is-pressed:text-fg-strong",
          "disabled:bg-transparent dark:disabled:bg-transparent pointer-coarse:before:hidden",
        ],
        /* On the navy bands */
        glass:
          "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] is-hover:bg-white/20 is-pressed:bg-white/25",
        destructive: [
          "bg-danger text-on-danger is-hover:bg-danger-hover",
          "is-pressed:bg-[color-mix(in_srgb,var(--danger-hover),black_14%)]",
        ],
        "destructive-subtle": [
          "bg-danger-subtle text-danger-text",
          "is-hover:bg-[color-mix(in_srgb,var(--danger-subtle),var(--danger)_8%)]",
          "is-pressed:bg-[color-mix(in_srgb,var(--danger-subtle),var(--danger)_16%)]",
        ],
      },
      size: {
        default: "h-10 min-w-10 gap-2 px-[22px] text-[15px] [&_svg:not([class*='size-'])]:size-[18px]",
        sm: "h-8 min-w-8 gap-1.5 px-4 text-[14px] pointer-coarse:before:-inset-1.5 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-11 min-w-11 gap-2 px-7 text-[16px] [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10 text-[15px] [&_svg:not([class*='size-'])]:size-[18px]",
        "icon-sm": "size-8 text-[14px] pointer-coarse:before:-inset-1.5 [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-11 text-[16px] [&_svg:not([class*='size-'])]:size-5",
      },
    },
    compoundVariants: [
      /* Ghost icon buttons rest on a light fill, so they read as pressable */
      { variant: "ghost", size: ["icon", "icon-sm", "icon-lg"], class: "bg-hover" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  force,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Keeps the width, hides the label and shows a spinner. */
    loading?: boolean;
    /** Review only: shows a state without interacting. */
    force?: "hover" | "pressed" | "focus";
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-force={force}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span className="inline-flex items-center gap-[inherit] group-aria-busy/button:opacity-0">
            {children}
          </span>
          {loading ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 m-auto size-[18px] animate-spin rounded-full border-2 border-current border-e-transparent"
            />
          ) : null}
        </>
      )}
    </Comp>
  );
}

/** Icon button with an unread count or a "new" dot, e.g. notifications or cart. */
function NotifyButton({
  count,
  dot,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { count?: number; dot?: boolean }) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <Button variant="ghost" size="icon" {...props} />
      {count ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-[3px] -top-[3px] inline-grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1.5 text-[11px] leading-none font-bold text-on-danger tabular-nums shadow-[0_0_0_2px_var(--bg-surface)]"
        >
          <span dir="ltr">{count > 99 ? "99+" : count}</span>
        </span>
      ) : dot ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-[7px] top-1.5 size-2.5 rounded-full bg-danger shadow-[0_0_0_2px_var(--bg-surface)]"
        />
      ) : null}
    </span>
  );
}

export { Button, NotifyButton, buttonVariants };
