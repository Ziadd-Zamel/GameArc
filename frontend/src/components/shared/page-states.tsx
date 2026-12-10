"use client";

import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { DASHBOARD_PATH } from "@/config/routes";
import { Link } from "@/i18n/navigation";

type Href = ComponentProps<typeof Link>["href"];

interface PageErrorStateProps {
  title?: string;
  /** The backend message from catchError */
  error?: string;
  /** Where "Back" goes inside the dashboard, e.g. "/orders" for the module's list */
  backHref?: Href;
  backLabel?: string;
}

/** A path inside the dashboard gets the hidden dashboard prefix; one that already has it is left alone */
function dashboardHref(href: Href): Href {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith(DASHBOARD_PATH)) return href;
  return href === "/" ? DASHBOARD_PATH : `${DASHBOARD_PATH}${href}`;
}

/** Full-page error for the dashboard's detail/edit pages (missing id, record not found, API down). */
export function PageErrorState({ title, error, backHref = "/", backLabel }: PageErrorStateProps) {
  const t = useTranslations("States");
  const href = dashboardHref(backHref);

  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-2xl bg-surface-raised px-6 py-16 text-center">
      <span className="mb-1 flex size-16 items-center justify-center rounded-2xl bg-red-weakest text-error">
        <AlertTriangle className="size-8" />
      </span>
      <h2 className="text-lg font-bold text-strong">{title ?? t("page_error_title")}</h2>
      <p className="max-w-md text-sm text-weaker">{error || t("page_error_description")}</p>
      <Button variant="ghost" size="lg" className="mt-3 rounded-lg" asChild>
        <Link href={href}>
          <ArrowLeft className="size-4 rtl:rotate-180" />
          {backLabel ?? t("back")}
        </Link>
      </Button>
    </div>
  );
}
