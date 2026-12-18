"use client";

import { Fragment, useState } from "react";
import { AlertTriangle, Bot, ChevronDown, CircleX, Info, User } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { ActivityFilters } from "./activity-filters";

const COLUMNS = [
  { headName: "Activity.time" },
  { headName: "Activity.level_label" },
  { headName: "Activity.area_label" },
  { headName: "Activity.what", className: "text-start" },
  { headName: "Activity.who" },
  { headName: "Activity.details" },
];

const LEVEL = {
  INFO: { icon: Info, variant: "info", className: "text-info" },
  WARNING: { icon: AlertTriangle, variant: "warning", className: "text-warning" },
  ERROR: { icon: CircleX, variant: "error", className: "text-error" },
} as const;

/** Where a log's target opens in the dashboard */
function targetHref(type: string | null, id: string | null) {
  if (!type || !id) return null;
  switch (type) {
    case "order":
      return `/orders/${id}`;
    case "product":
      return `/products/add-edit-products/${id}?mode=view`;
    case "category":
      return `/categories/add-edit-categories/${id}?mode=view`;
    case "region":
      return `/regions/add-edit-regions/${id}?mode=view`;
    case "zone":
      return `/zones/add-edit-zones/${id}?mode=view`;
    case "provider":
      return `/providers/${id}`;
    case "user":
      return `/customers/${id}`;
    default:
      return null;
  }
}

interface ActivityTableProps {
  logs: ActivityLogItem[];
  lastDay: ActivityPage["lastDay"];
  responsePagination: Paginated<ActivityLogItem>["meta"];
  pagination: { currentPage: number; limit: number };
}

export default function ActivityTable({ logs, lastDay, pagination, responsePagination }: ActivityTableProps) {
  const t = useTranslations("Activity");
  const format = useFormatter();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description", { count: responsePagination.total })}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={lastDay.errors > 0 ? "error" : "neutral"} tone="subtle" shape="rounded">
              {t("errors_today", { count: lastDay.errors })}
            </Badge>
            <Badge variant={lastDay.warnings > 0 ? "warning" : "neutral"} tone="subtle" shape="rounded">
              {t("warnings_today", { count: lastDay.warnings })}
            </Badge>
          </div>
        }
      />

      <ActivityFilters />

      <TableBuilder<ActivityLogItem>
        tableHeadNames={COLUMNS}
        pagination={responsePagination.total > pagination.limit ? pagination : undefined}
        totalPages={responsePagination.totalPages || 1}
        tableData={logs}
        renderRow={(log) => {
          const level = LEVEL[log.level];
          const LevelIcon = level.icon;
          const href = targetHref(log.targetType, log.targetId);
          const hasDetails = log.details !== null && log.details !== undefined;
          const isOpen = open.has(log.id);
          return (
            <Fragment key={log.id}>
              <TableRow
                className={cn(hasDetails && "cursor-pointer")}
                onClick={hasDetails ? () => toggle(log.id) : undefined}
              >
                <TableCell className="whitespace-nowrap text-sm">
                  {format.dateTime(new Date(log.createdAt), { dateStyle: "medium", timeStyle: "medium" })}
                </TableCell>
                <TableCell>
                  <div className="flex justify-center">
                    <Badge variant={level.variant} tone="subtle" shape="rounded" className="gap-1">
                      <LevelIcon className="size-3.5" />
                      {t(`level.${log.level}`)}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{t(`area.${log.area}`)}</TableCell>
                <TableCell className="min-w-72 whitespace-normal text-start">
                  <div className="flex flex-col items-start gap-0.5">
                    <span
                      className={cn(
                        "break-words font-medium text-strong",
                        log.level !== "INFO" && level.className,
                      )}
                      dir="ltr"
                    >
                      {log.message}
                    </span>
                    {href ? (
                      <Link
                        href={href}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-brand-primary underline-offset-2 hover:underline"
                      >
                        {t("open_target", { label: log.targetLabel ?? t(`target.${log.targetType}`) })}
                      </Link>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1.5 text-sm">
                    {log.actorId ? (
                      <User className="size-3.5 text-weaker" />
                    ) : (
                      <Bot className="size-3.5 text-weaker" />
                    )}
                    <span className="max-w-40 truncate">{log.actorName ?? t("system")}</span>
                  </div>
                </TableCell>
                <TableCell className="w-10">
                  {hasDetails ? (
                    <ChevronDown
                      className={cn(
                        "mx-auto size-4 text-weaker transition-transform",
                        isOpen && "rotate-180",
                      )}
                      aria-label={t("details")}
                    />
                  ) : null}
                </TableCell>
              </TableRow>
              {hasDetails && isOpen ? (
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableCell colSpan={COLUMNS.length} className="text-start">
                    <pre
                      dir="ltr"
                      className="max-h-72 overflow-auto whitespace-pre-wrap break-all text-xs text-weaker"
                    >
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                    {log.ip ? (
                      <p className="mt-1 text-xs text-weaker" dir="ltr">
                        IP {log.ip}
                      </p>
                    ) : null}
                  </TableCell>
                </TableRow>
              ) : null}
            </Fragment>
          );
        }}
      />
    </div>
  );
}
