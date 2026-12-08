/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import type { ComponentProps, ReactNode } from "react";
import { FiArrowRight, FiPlus } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type Href = ComponentProps<typeof Link>["href"];

export type PageHeaderBreadcrumb = {
  label: string;
  href?: Href;
};

type DashboardHeaderProps = {
  title?: string;
  description?: string;
  breadcrumbs?: PageHeaderBreadcrumb[];
  linkLabel?: string;
  href?: Href;
  action?: ReactNode;
  variant?: "default" | "transparent";
  className?: string;
};

export default function DashboardHeader({
  title,
  description,
  breadcrumbs,
  linkLabel,
  href,
  action,
  variant = "default",
  className,
}: DashboardHeaderProps) {
  const crumbs = breadcrumbs ?? [];

  const start =
    crumbs.length > 0 ? (
      <div className="flex items-center gap-1.5 text-sm">
        {crumbs.map((item, i) => {
          const isFirst = i === 0;
          const isLast = i === crumbs.length - 1;
          return (
            <div key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {!isFirst && <span className="font-semibold text-weaker">/</span>}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="flex items-center gap-2 font-semibold text-weaker"
                >
                  {isFirst && (
                    <span className="flex size-6 items-center justify-center rounded-md bg-surface-neutral">
                      <FiArrowRight className="text-weaker ltr:rotate-180" />
                    </span>
                  )}
                  {item.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast ? "font-semibold text-strong" : "font-semibold text-weaker"
                  }
                >
                  {item.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    ) : title ? (
      <div>
        <h2
          className={
            variant === "transparent"
              ? "text-sm font-semibold text-strong"
              : "text-lg font-bold text-strong sm:text-xl"
          }
        >
          {title}
        </h2>
        {description ? (
          <p
            className={
              variant === "transparent"
                ? "mt-1 text-xs font-medium text-weaker"
                : "mt-1 text-sm font-medium text-weaker"
            }
          >
            {description}
          </p>
        ) : null}
      </div>
    ) : null;

  const end =
    action != null ? (
      <div
        className={cn(
          "flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap",
          // Mobile: stack each action full width so long Arabic labels fit
          "[&>a]:flex [&>a]:w-full [&>a]:basis-full [&>button]:w-full [&>button]:basis-full",
          // Desktop: side-by-side, natural width
          "sm:[&>a]:w-auto sm:[&>a]:basis-auto sm:[&>a]:flex-none sm:[&>button]:w-auto sm:[&>button]:basis-auto sm:[&>button]:flex-none",
        )}
      >
        {action}
      </div>
    ) : href ? (
      <Button size="md" className="w-full rounded-lg sm:w-auto" asChild>
        <Link href={href} className="flex items-center gap-2">
          <FiPlus className="size-5" />
          {linkLabel}
        </Link>
      </Button>
    ) : null;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        variant === "transparent"
          ? "bg-transparent"
          : "rounded-xl bg-surface-raised p-3 py-4 sm:py-5",
        className,
      )}
    >
      {start}
      {end}
    </div>
  );
}
