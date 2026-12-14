"use client";

import {
  Ban,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  Clock,
  CreditCard,
  Flame,
  Gift,
  Globe,
  Loader,
  PackageCheck,
  PackageX,
  Repeat,
  RotateCcw,
  Sparkles,
  Star,
  Tag,
  TimerOff,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "error" | "brand" | "navy";
export type BadgeVariant = "subtle" | "solid" | "outline";

/**
 * Passive label: never interactive, never hovers. Meaning is carried by words; icons and dots only support
 * them. Sizes: md 28px (13px text) and sm 24px (12px text).
 */
export function Badge({
  tone = "neutral",
  variant = "subtle",
  size = "md",
  icon,
  dot,
  children,
  className,
}: {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  icon?: ReactNode;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("ds-badge", className)} data-tone={tone} data-variant={variant === "subtle" ? undefined : variant} data-size={size === "md" ? undefined : size} data-lead={icon || dot ? "" : undefined}>
      {dot ? <span className="ds-badge__dot" aria-hidden="true" /> : null}
      {icon}
      {children}
    </span>
  );
}

/* ---------- Order status ---------- */

export type OrderStatus = "completed" | "processing" | "pending" | "awaiting" | "failed" | "cancelled" | "refunded" | "expired";

const ORDER: Record<OrderStatus, { tone: BadgeTone; Icon: typeof Clock }> = {
  completed: { tone: "success", Icon: CheckCircle2 },
  processing: { tone: "info", Icon: Loader },
  pending: { tone: "neutral", Icon: Clock },
  awaiting: { tone: "warning", Icon: CreditCard },
  failed: { tone: "error", Icon: XCircle },
  cancelled: { tone: "neutral", Icon: Ban },
  refunded: { tone: "navy", Icon: RotateCcw },
  expired: { tone: "neutral", Icon: TimerOff },
};

export function StatusBadge({ status, children, variant = "subtle", size, iconless }: { status: OrderStatus; children: ReactNode; variant?: BadgeVariant; size?: "sm" | "md"; iconless?: boolean }) {
  const { tone, Icon } = ORDER[status];
  return (
    <Badge tone={tone} variant={variant} size={size} icon={iconless ? undefined : <Icon aria-hidden="true" />} dot={iconless}>
      {children}
    </Badge>
  );
}

/* ---------- Availability ---------- */

export type Availability = "in-stock" | "low" | "out" | "unavailable" | "available";

const AVAIL: Record<Availability, { tone: BadgeTone; Icon: typeof Clock }> = {
  "in-stock": { tone: "success", Icon: PackageCheck },
  available: { tone: "success", Icon: CheckCircle2 },
  low: { tone: "warning", Icon: CircleAlert },
  out: { tone: "error", Icon: PackageX },
  unavailable: { tone: "neutral", Icon: CircleDashed },
};

export function AvailabilityBadge({ value, children, size, withDot }: { value: Availability; children: ReactNode; size?: "sm" | "md"; withDot?: boolean }) {
  const { tone, Icon } = AVAIL[value];
  return (
    <Badge tone={tone} size={size} dot={withDot} icon={withDot ? undefined : <Icon aria-hidden="true" />}>
      {children}
    </Badge>
  );
}

/* ---------- Promotion ---------- */

export type Promo = "new" | "bestseller" | "popular" | "offer" | "discount";

const PROMO: Record<Promo, { tone: BadgeTone; variant: BadgeVariant; Icon?: typeof Clock }> = {
  new: { tone: "info", variant: "solid", Icon: Sparkles },
  bestseller: { tone: "brand", variant: "solid", Icon: Star },
  popular: { tone: "navy", variant: "solid", Icon: Flame },
  offer: { tone: "brand", variant: "subtle", Icon: Tag },
  discount: { tone: "error", variant: "solid" },
};

export function PromoBadge({ kind, children, size }: { kind: Promo; children: ReactNode; size?: "sm" | "md" }) {
  const { tone, variant, Icon } = PROMO[kind];
  return (
    <Badge tone={tone} variant={variant} size={size} icon={Icon ? <Icon aria-hidden="true" /> : undefined}>
      {children}
    </Badge>
  );
}

/* ---------- Product type ---------- */

export type ProductType = "topup" | "giftcard" | "subscription" | "region";

const TYPE: Record<ProductType, typeof Clock> = { topup: Zap, giftcard: Gift, subscription: Repeat, region: Globe };

export function TypeBadge({ kind, children, size }: { kind: ProductType; children: ReactNode; size?: "sm" | "md" }) {
  const Icon = TYPE[kind];
  return (
    <Badge tone="neutral" variant="outline" size={size} icon={<Icon aria-hidden="true" />}>
      {children}
    </Badge>
  );
}

/* ------------------------------------------------------------------------------------------------ */
/* Chips (interactive)                                                                               */
/* ------------------------------------------------------------------------------------------------ */

/**
 * Filter chip: a toggle button (aria-pressed). Selected chips turn navy with white text; in multi-select
 * groups they also show a check, so the state never depends on colour alone.
 */
export function Chip({
  selected,
  onSelectedChange,
  icon,
  count,
  check,
  disabled,
  force,
  children,
}: {
  selected?: boolean;
  onSelectedChange?: (v: boolean) => void;
  icon?: ReactNode;
  count?: number;
  /** Show a check when selected (multi-select groups). */
  check?: boolean;
  disabled?: boolean;
  force?: "hover" | "focus";
  children: ReactNode;
}) {
  const lead = check && selected ? <CheckIcon /> : icon;
  return (
    <button type="button" className="ds-chip" aria-pressed={!!selected} disabled={disabled} data-force={force} data-lead={lead ? "" : undefined} onClick={() => onSelectedChange?.(!selected)}>
      {lead}
      <span className="ds-chip__label">{children}</span>
      {count !== undefined ? <span className="ds-count">{count}</span> : null}
    </button>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** A chosen value shown as a chip with its own remove button (named "Remove <value>"). */
export function RemovableChip({ children, removeLabel, onRemove }: { children: ReactNode; removeLabel: string; onRemove: () => void }) {
  return (
    <span className="ds-chip ds-chip--removable">
      <span className="ds-chip__label">{children}</span>
      <button type="button" className="ds-chip__remove" aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
        <X width={16} height={16} aria-hidden="true" />
      </button>
    </span>
  );
}

export function ChipGroup({ label, scroll, children, className }: { label: string; scroll?: boolean; children: ReactNode; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("ds-chips", className)} data-scroll={scroll || undefined}>
      {children}
    </div>
  );
}
