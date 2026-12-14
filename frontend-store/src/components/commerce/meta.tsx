"use client";

import {
  CircleCheck,
  Globe2,
  KeyRound,
  Monitor,
  ShieldAlert,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { AvailabilityBadge, TypeBadge } from "@/components/ds/badge";
import { RegionMark } from "./flags";
import { formatNumber, useCommerce } from "./i18n";
import type { ProductKind, Region } from "./types";

/** Areas rather than countries get a globe; countries show their ISO code. No emoji flags (they don't render on Windows). */
const AREAS = new Set(["GLB", "MENA", "EU", "LATAM", "ASIA", "SEA"]);

export function RegionTag({
  region,
  size = "md",
  codeOnly,
}: {
  region: Region;
  size?: "sm" | "md";
  codeOnly?: boolean;
}) {
  return (
    <span
      className="cm-region"
      data-size={size}
      title={codeOnly ? region.name : undefined}
    >
      {AREAS.has(region.code) ? (
        <Globe2 aria-hidden="true" className="cm-region__globe" />
      ) : (
        <span
          className="cm-region__code"
          aria-hidden={codeOnly ? undefined : true}
        >
          {region.code}
        </span>
      )}
      {codeOnly ? (
        AREAS.has(region.code) ? (
          <span className="cm-region__code">{region.code}</span>
        ) : null
      ) : (
        <span className="cm-region__name">{region.name}</span>
      )}
      {codeOnly ? <span className="ds-sr">{region.name}</span> : null}
    </span>
  );
}

const GLOBAL_CODE = /^(GLB|GLOBAL|WW)$/;

/**
 * Where a product works.
 * - "tags" (default): up to `max` region tags, then "+n"; the full list is in the accessible text.
 * - "summary": one line with a flag or globe: "Global", the one region's name, or "3 regions" (search results,
 *   product header).
 */
export function RegionList({
  regions,
  max = 2,
  size = "sm",
  codeOnly = true,
  variant = "tags",
}: {
  regions: Region[];
  max?: number;
  size?: "sm" | "md";
  codeOnly?: boolean;
  variant?: "tags" | "summary";
}) {
  const { t } = useCommerce();
  if (variant === "summary") {
    if (!regions.length) return null;
    const one = regions.length === 1 ? regions[0] : null;
    return (
      <span className="sf-region">
        {one ? <RegionMark code={one.code} /> : <Globe2 aria-hidden="true" />}
        <span>
          {one
            ? GLOBAL_CODE.test(one.code)
              ? t.global
              : one.name
            : t.regions(regions.length)}
        </span>
      </span>
    );
  }
  const shown = regions.slice(0, max);
  const rest = regions.length - shown.length;
  return (
    <span className="cm-regions">
      {shown.map((r) => (
        <RegionTag key={r.code} region={r} size={size} codeOnly={codeOnly} />
      ))}
      {rest > 0 ? (
        <span className="cm-region cm-region--more" data-size={size}>
          <bdi dir="ltr" aria-hidden="true">
            +{rest}
          </bdi>
          <span className="ds-sr">{`${t.regions(regions.length)}: ${regions.map((r) => r.name).join("، ")}`}</span>
        </span>
      ) : null}
    </span>
  );
}

export function KindTag({
  kind,
  size = "sm",
}: {
  kind: ProductKind;
  size?: "sm" | "md";
}) {
  const { t } = useCommerce();
  return (
    <TypeBadge kind={kind === "TOPUP" ? "topup" : "giftcard"} size={size}>
      {kind === "TOPUP" ? t.topupKind : t.giftKind}
    </TypeBadge>
  );
}

export function PlatformTag({ children }: { children: ReactNode }) {
  return (
    <span className="cm-meta-pill">
      <Monitor aria-hidden="true" />
      <bdi>{children}</bdi>
    </span>
  );
}

export function AvailabilityTag({
  state,
  size = "sm",
}: {
  state: "in-stock" | "out" | "unavailable";
  size?: "sm" | "md";
}) {
  const { locale } = useCommerce();
  const label =
    state === "in-stock"
      ? locale === "ar"
        ? "متاح"
        : "Available"
      : state === "out"
        ? locale === "ar"
          ? "نفدت الكمية"
          : "Out of stock"
        : locale === "ar"
          ? "غير متاح حاليًا"
          : "Unavailable";
  return (
    <AvailabilityBadge
      value={state === "in-stock" ? "available" : state}
      size={size}
      withDot
    >
      {label}
    </AvailabilityBadge>
  );
}

/** How the product is delivered, from its kind: a top-up goes to the player ID, a gift card is a code on the order page. */
export function DeliveryLine({
  kind,
  compact,
}: {
  kind: ProductKind;
  compact?: boolean;
}) {
  const { locale } = useCommerce();
  const text =
    kind === "TOPUP"
      ? locale === "ar"
        ? "يُشحن مباشرة إلى حسابك برقم اللاعب، بدون كلمة مرور"
        : "Sent straight to your account by Player ID, no password"
      : locale === "ar"
        ? "تستلم الكود في صفحة طلبك لتسترده بنفسك"
        : "You get the code on your order page to redeem yourself";
  const Icon = kind === "TOPUP" ? Zap : KeyRound;
  return (
    <span className="cm-line" data-compact={compact || undefined}>
      <Icon aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

/** The free part of a package. Uses the catalogue's own text when there is one. */
export function BonusLine({
  units,
  unit,
  text,
}: {
  units?: number | null;
  unit?: string;
  text?: string | null;
}) {
  const { t } = useCommerce();
  if (!text && !units) return null;
  return (
    <span className="cm-bonus">
      <Sparkles aria-hidden="true" />
      <bdi>{text ?? `+${formatNumber(units!)} ${unit ?? ""} ${t.bonus}`}</bdi>
    </span>
  );
}

/** Compatibility requirement (the product's region note), quiet but not hidden. */
export function CompatibilityNote({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "warning";
}) {
  const Icon = tone === "warning" ? ShieldAlert : CircleCheck;
  return (
    <p className="cm-compat" data-tone={tone}>
      <Icon aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Player-account requirement line ("Needs Player ID", "Player ID + Server"). */
export function RequirementLine({ children }: { children: ReactNode }) {
  return (
    <span className="cm-line">
      <UserRound aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
