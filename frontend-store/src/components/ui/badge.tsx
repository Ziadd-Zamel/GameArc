import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import {
  BanIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  CircleDashedIcon,
  ClockIcon,
  CreditCardIcon,
  FlameIcon,
  GiftIcon,
  GlobeIcon,
  LoaderIcon,
  PackageCheckIcon,
  PackageXIcon,
  RepeatIcon,
  RotateCcwIcon,
  SparklesIcon,
  StarIcon,
  TagIcon,
  TimerOffIcon,
  XCircleIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { Slot } from "radix-ui";

/*
 * GameArc badge: the shadcn/ui Badge restyled to the old kit. A passive pill label: never interactive,
 * never hovers. Meaning is in the words; an icon or dot only supports them.
 *  - tone: neutral, info, success, warning, error, brand (lime), navy.
 *  - variant: subtle (tinted, default), solid, outline.  size: md 28px, sm 24px.
 * Presets set tone, variant and icon for one meaning (pass the words as children):
 *  - status: an order's state.  availability: stock.  promo: a promotion.  type: the product type.
 */
const badgeVariants = cva(
  "inline-flex h-7 w-fit flex-none cursor-default items-center gap-1.5 rounded-full bg-(--b-bg) px-3 text-[13px] leading-none font-semibold whitespace-nowrap text-(--b-fg) has-[>[data-lead]]:ps-[9px] [&>svg]:size-3.5 [&>svg]:flex-none [&>svg]:stroke-[2.25]",
  {
    variants: {
      tone: {
        neutral:
          "[--b-bg:#eef1f5] [--b-dot:#7a8699] [--b-fg:var(--text-body)] [--b-line:#c9d1dc] [--b-on:#fff] [--b-solid:#3e4c64] dark:[--b-bg:var(--bg-hover)] dark:[--b-line:var(--border-control)] dark:[--b-solid:var(--text-body)] dark:[--b-on:var(--bg-page)]",
        info: "[--b-bg:var(--accent-subtle)] [--b-dot:var(--accent-solid)] [--b-fg:var(--accent-text)] [--b-line:#a9c4f0] [--b-on:#fff] [--b-solid:var(--accent-text)] dark:[--b-line:#2f4f80] dark:[--b-solid:var(--accent-solid)] dark:[--b-on:var(--bg-page)]",
        success:
          "[--b-bg:var(--success-subtle)] [--b-dot:var(--color-teal)] [--b-fg:var(--success-text)] [--b-line:#8fd3c5] [--b-on:#fff] [--b-solid:var(--success-text)] dark:[--b-line:#1d5a50] dark:[--b-on:var(--bg-page)]",
        warning:
          "[--b-bg:var(--warning-subtle)] [--b-dot:#f5a524] [--b-fg:var(--warning-text)] [--b-line:#efc690] [--b-on:#fff] [--b-solid:var(--warning-text)] dark:[--b-line:#5c4420] dark:[--b-on:var(--bg-page)]",
        error:
          "[--b-bg:var(--danger-subtle)] [--b-dot:var(--danger)] [--b-fg:var(--danger-text)] [--b-line:#efb0b3] [--b-on:#fff] [--b-solid:var(--danger)] dark:[--b-line:#5c2a2e]",
        brand:
          "[--b-bg:var(--lime-subtle)] [--b-dot:#6f9a0c] [--b-fg:var(--lime-text)] [--b-line:#b9d97a] [--b-on:var(--color-navy)] [--b-solid:var(--color-lime)] dark:[--b-line:#4a5e1a] dark:[--b-dot:var(--color-lime)]",
        navy: "[--b-bg:#e8edf4] [--b-dot:var(--color-navy)] [--b-fg:var(--color-navy)] [--b-line:#b8c3d3] [--b-on:#fff] [--b-solid:var(--color-navy)] dark:[--b-bg:var(--bg-hover)] dark:[--b-dot:var(--text-strong)] dark:[--b-fg:var(--text-strong)] dark:[--b-line:var(--border-control)] dark:[--b-solid:var(--text-strong)] dark:[--b-on:var(--bg-page)]",
      },
      variant: {
        subtle: "",
        solid: "bg-(--b-solid) text-(--b-on) [&>[data-dot]]:bg-current",
        outline: "bg-surface shadow-[inset_0_0_0_1px_var(--b-line)]",
      },
      size: {
        md: "",
        sm: "h-6 gap-[5px] px-2.5 text-[12px] has-[>[data-lead]]:ps-2 [&>svg]:size-[13px]",
      },
    },
    defaultVariants: { tone: "neutral", variant: "subtle", size: "md" },
  },
);

type Tone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;
type Look = { tone: Tone; variant?: "subtle" | "solid" | "outline"; Icon?: LucideIcon };

type OrderStatus =
  "completed" | "processing" | "pending" | "awaiting" | "failed" | "cancelled" | "refunded" | "expired";
type Availability = "in-stock" | "available" | "low" | "out" | "unavailable";
type Promo = "new" | "bestseller" | "popular" | "offer" | "discount";
type ProductType = "topup" | "giftcard" | "subscription" | "region";

const STATUS: Record<OrderStatus, Look> = {
  completed: { tone: "success", Icon: CheckCircle2Icon },
  processing: { tone: "info", Icon: LoaderIcon },
  pending: { tone: "neutral", Icon: ClockIcon },
  awaiting: { tone: "warning", Icon: CreditCardIcon },
  failed: { tone: "error", Icon: XCircleIcon },
  cancelled: { tone: "neutral", Icon: BanIcon },
  refunded: { tone: "navy", Icon: RotateCcwIcon },
  expired: { tone: "neutral", Icon: TimerOffIcon },
};
const AVAILABILITY: Record<Availability, Look> = {
  "in-stock": { tone: "success", Icon: PackageCheckIcon },
  available: { tone: "success", Icon: CheckCircle2Icon },
  low: { tone: "warning", Icon: CircleAlertIcon },
  out: { tone: "error", Icon: PackageXIcon },
  unavailable: { tone: "neutral", Icon: CircleDashedIcon },
};
const PROMO: Record<Promo, Look> = {
  new: { tone: "info", variant: "solid", Icon: SparklesIcon },
  bestseller: { tone: "brand", variant: "solid", Icon: StarIcon },
  popular: { tone: "navy", variant: "solid", Icon: FlameIcon },
  offer: { tone: "brand", Icon: TagIcon },
  discount: { tone: "error", variant: "solid" },
};
const TYPE: Record<ProductType, Look> = {
  topup: { tone: "neutral", variant: "outline", Icon: ZapIcon },
  giftcard: { tone: "neutral", variant: "outline", Icon: GiftIcon },
  subscription: { tone: "neutral", variant: "outline", Icon: RepeatIcon },
  region: { tone: "neutral", variant: "outline", Icon: GlobeIcon },
};

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
    /** A leading icon (an svg). */
    icon?: React.ReactNode;
    /** A small coloured dot before the words, instead of an icon. */
    dot?: boolean;
    status?: OrderStatus;
    availability?: Availability;
    promo?: Promo;
    type?: ProductType;
  };

function Badge({
  className,
  tone,
  variant,
  size,
  asChild,
  icon,
  dot,
  status,
  availability,
  promo,
  type,
  children,
  ...props
}: BadgeProps) {
  const preset = status
    ? STATUS[status]
    : availability
      ? AVAILABILITY[availability]
      : promo
        ? PROMO[promo]
        : type
          ? TYPE[type]
          : undefined;
  const Icon = preset?.Icon;
  const Comp = asChild ? Slot.Root : "span";
  const lead = dot ? (
    <span data-lead data-dot aria-hidden className="size-2 flex-none rounded-full bg-(--b-dot)" />
  ) : icon ? (
    <span data-lead className="contents">
      {icon}
    </span>
  ) : Icon ? (
    <Icon data-lead aria-hidden />
  ) : null;
  return (
    <Comp
      data-slot="badge"
      className={cn(
        badgeVariants({ tone: tone ?? preset?.tone, variant: variant ?? preset?.variant, size }),
        className,
      )}
      {...props}
    >
      {lead}
      {children}
    </Comp>
  );
}

/*
 * Count: a small number bubble (cart items, unread, results). Navy by default; lime, error, royal or
 * neutral. Values above `max` show as "99+". Give `label` when it stands alone, so it is read in words.
 */
const countVariants = cva(
  "inline-grid h-5 min-w-5 flex-none place-items-center rounded-full px-1.5 text-[12px] leading-none font-bold tabular-nums",
  {
    variants: {
      tone: {
        navy: "bg-navy text-white dark:bg-fg-strong dark:text-page",
        lime: "bg-lime text-navy",
        error: "bg-danger text-white",
        royal: "bg-accent-text text-white dark:bg-accent-solid dark:text-page",
        neutral: "bg-[rgb(11_31_61/0.08)] text-fg-body dark:bg-hover",
      },
    },
    defaultVariants: { tone: "navy" },
  },
);

function Count({
  value,
  max = 99,
  tone,
  label,
  className,
}: VariantProps<typeof countVariants> & { value: number; max?: number; label?: string; className?: string }) {
  return (
    <span
      data-slot="count"
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn(countVariants({ tone }), className)}
    >
      <span dir="ltr" aria-hidden={label ? true : undefined}>
        {value > max ? `${max}+` : value}
      </span>
    </span>
  );
}

export { Badge, Count, badgeVariants, countVariants };
export type { Availability, OrderStatus, ProductType, Promo };
