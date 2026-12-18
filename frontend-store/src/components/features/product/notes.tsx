"use client";

import * as React from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  KeyRoundIcon,
  ShieldAlertIcon,
  SparklesIcon,
  TriangleAlertIcon,
  UserRoundIcon,
  ZapIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { Link } from "@/i18n/navigation";

/*
 * Short product notes and store information (from the old commerce kit). Every statement must be true of GameArc
 * today, what the backend actually does: no delivery times, guarantees, ratings, customer counts, refund windows or
 * certifications.
 *  - DeliveryLine: how the product is delivered, from its kind (top-up → Player ID; gift card → code on the order page).
 *  - BonusLine: the free part of a package (the catalogue's own text first).
 *  - CompatibilityNote: the product's region rule, quiet but not hidden ("neutral" | "warning").
 *  - RequirementLine: what the account needs ("Needs Player ID").
 *  - BenefitItem / BenefitCollection: icon-led benefits, a 1/2/4-column band or a compact scrolling row.
 *  - InfoBlock: a titled block (delivery, payment, support) with optional links.
 *  - PurchaseNotice: the product's own important note above the packages ("warning" | "info").
 */
const line =
  "inline-flex items-start gap-2 text-[14px] leading-[1.55] text-fg-body [&>svg]:mt-[3px] [&>svg]:size-4 [&>svg]:flex-none [&>svg]:text-accent-text data-compact:text-[13px]";

function DeliveryLine({
  kind,
  compact,
  className,
}: {
  kind: ProductKind;
  compact?: boolean;
  className?: string;
}) {
  const t = useTranslations("Store");
  const topup = kind === "TOPUP";
  return (
    <span data-compact={compact || undefined} className={cn(line, className)}>
      {topup ? <ZapIcon aria-hidden /> : <KeyRoundIcon aria-hidden />}
      <span>{topup ? t("delivery.topup") : t("delivery.gift")}</span>
    </span>
  );
}

function BonusLine({
  units,
  unit,
  text,
  className,
}: {
  units?: number | null;
  unit?: string;
  text?: string | null;
  className?: string;
}) {
  const t = useTranslations("Store");
  const locale = useLocale();
  if (!text && !units) return null;
  const n = units ? new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG").format(units) : "";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] text-[13px] font-bold text-lime-text [&>svg]:size-[13px]",
        className,
      )}
    >
      <SparklesIcon aria-hidden />
      <bdi>{text ?? t("bonusLine", { units: n, unit: unit ?? "" })}</bdi>
    </span>
  );
}

function CompatibilityNote({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "warning";
  className?: string;
}) {
  const warn = tone === "warning";
  return (
    <p
      className={cn(
        "flex gap-2 rounded-[12px] px-3 py-2.5 text-[14px] leading-[1.6] [&>svg]:mt-[3px] [&>svg]:size-[17px] [&>svg]:flex-none",
        warn
          ? "bg-warning-subtle text-[#6b3a06] dark:text-warning-text [&>svg]:text-warning-text"
          : "bg-hover text-fg-body [&>svg]:text-success-text",
        className,
      )}
    >
      {warn ? <ShieldAlertIcon aria-hidden /> : <CircleCheckIcon aria-hidden />}
      <span>{children}</span>
    </p>
  );
}

function RequirementLine({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn(line, className)}>
      <UserRoundIcon aria-hidden />
      <span>{children}</span>
    </span>
  );
}

/* ------------------------------------------------ Info blocks ------------------------------------------------ */

type Benefit = { id: string; icon: React.ReactNode; title: string; text?: string };

/** Icon-led benefit: a lime-tinted icon tile, a title and one sentence ("row": a compact pill, title only). */
function BenefitItem({ benefit, layout = "stack" }: { benefit: Benefit; layout?: "stack" | "row" }) {
  const row = layout === "row";
  return (
    <div
      className={cn(
        "flex",
        row
          ? "h-10 flex-row items-center gap-2 rounded-full bg-surface ps-1.5 pe-3.5 whitespace-nowrap shadow-[inset_0_0_0_1px_var(--line-subtle)]"
          : "flex-col gap-2.5",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid flex-none place-items-center bg-lime-subtle text-lime-text",
          row ? "size-7 rounded-full [&>svg]:size-[15px]" : "size-11 rounded-[14px] [&>svg]:size-[22px]",
        )}
      >
        {benefit.icon}
      </span>
      <span className="flex flex-col gap-[3px] text-[14px] leading-[1.6] text-fg-body">
        <strong className={cn("text-fg-strong", row ? "text-[14px]" : "text-[16px]")}>{benefit.title}</strong>
        {benefit.text && !row ? <span>{benefit.text}</span> : null}
      </span>
    </div>
  );
}

function BenefitCollection({
  benefits,
  compact,
  label,
  className,
}: {
  benefits: Benefit[];
  compact?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        compact
          ? "flex gap-2 overflow-x-auto [scrollbar-width:none] *:flex-none"
          : "grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {benefits.map((b) => (
        <li key={b.id}>
          <BenefitItem benefit={b} layout={compact ? "row" : "stack"} />
        </li>
      ))}
    </ul>
  );
}

const textLink =
  "text-[14px] font-semibold text-accent-text underline decoration-1 underline-offset-3 hover:text-royal-hover";

function InfoBlock({
  icon,
  title,
  children,
  links,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  links?: { href: string; label: string; external?: boolean }[];
  className?: string;
}) {
  return (
    <section aria-label={title} className={cn("flex items-start gap-3.5", className)}>
      <span
        aria-hidden
        className="grid size-11 flex-none place-items-center rounded-[14px] bg-accent-subtle text-accent-text [&>svg]:size-[21px]"
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-[16px] font-bold text-fg-strong">{title}</h3>
        <div className="text-[14px] leading-[1.7] text-fg-body">{children}</div>
        {links?.length ? (
          <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {links.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a href={l.href} className={textLink} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className={textLink}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

/** Warning tone for irreversible mistakes, info for everything else. Shown above the packages, never folded away. */
function PurchaseNotice({
  tone = "warning",
  title,
  children,
  className,
}: {
  tone?: "warning" | "info";
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const warn = tone === "warning";
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-[14px] px-3.5 py-3 [&>svg]:mt-0.5 [&>svg]:size-[19px] [&>svg]:flex-none",
        warn
          ? "bg-warning-subtle text-[#5c3205] dark:text-warning-text [&>svg]:text-warning-text"
          : "bg-accent-subtle text-[#173f80] dark:text-accent-text [&>svg]:text-accent-text",
        className,
      )}
    >
      {warn ? <TriangleAlertIcon aria-hidden /> : <InfoIcon aria-hidden />}
      <div>
        {title ? <strong className="mb-0.5 block">{title}</strong> : null}
        <p className="text-[14px] leading-[1.65]">{children}</p>
      </div>
    </div>
  );
}

export {
  BenefitCollection,
  BenefitItem,
  BonusLine,
  CompatibilityNote,
  DeliveryLine,
  InfoBlock,
  PurchaseNotice,
  RequirementLine,
};
export type { Benefit };
