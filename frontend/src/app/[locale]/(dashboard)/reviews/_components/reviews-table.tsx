"use client";

import { Check, FlaskConical, Star, Trash2, X } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import FilterSelect from "@/components/shared/filters/filter-select";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { useReviewActions } from "../_hooks/use-reviews";

const COLUMNS = [
  { headName: "Reviews.review", className: "text-start" },
  { headName: "Reviews.product", className: "text-start" },
  { headName: "Reviews.status_label" },
  { headName: "Reviews.date" },
  { headName: "Reviews.actions", className: "w-[160px]" },
];
const TONE = { PENDING: "warning", APPROVED: "success", REJECTED: "neutral" } as const;

interface ReviewsTableProps {
  reviews: StoreReview[];
  pending: number;
  responsePagination: Paginated<StoreReview>["meta"];
  pagination: { currentPage: number; limit: number };
  canEdit: boolean;
}

export default function ReviewsTable({
  reviews,
  pending,
  responsePagination,
  pagination,
  canEdit,
}: ReviewsTableProps) {
  // Translation
  const t = useTranslations("Reviews");
  const locale = useLocale();
  const format = useFormatter();

  // Row actions hook
  const { moderate, remove } = useReviewActions();

  const statusItems = [
    { label: "Reviews.all", value: "all" },
    { label: `${t("status.PENDING")} (${pending})`, value: "PENDING", translate: false as const },
    { label: "Reviews.status.APPROVED", value: "APPROVED" },
    { label: "Reviews.status.REJECTED", value: "REJECTED" },
  ];

  return (
    <div className="relative">
      <PageHeader title={t("title")} description={t("description", { count: pending })} />

      <div className="flex w-full flex-col items-stretch gap-3 py-4 sm:flex-row sm:items-center">
        <FilterSelect filterItems={statusItems} filterName="status" placeholder={t("status_label")} />
      </div>

      <TableBuilder<StoreReview>
        tableHeadNames={COLUMNS}
        pagination={responsePagination.total > pagination.limit ? pagination : undefined}
        totalPages={responsePagination.totalPages || 1}
        tableData={reviews}
        renderRow={(r) => (
          <TableRow key={r.id}>
            <TableCell className="text-start">
              <div className="flex min-w-56 max-w-md flex-col gap-1 whitespace-normal">
                <span className="flex items-center gap-2">
                  <span className="font-semibold text-strong">{r.authorName ?? t("no_name")}</span>
                  <span role="img" aria-label={t("stars", { n: r.rating })} className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        aria-hidden
                        className={cn(
                          "size-3.5 fill-current",
                          n <= r.rating ? "text-warning" : "text-border-default",
                        )}
                      />
                    ))}
                  </span>
                </span>
                {r.comment ? (
                  <p dir="auto" className="text-sm leading-6 break-words text-weak">
                    {r.comment}
                  </p>
                ) : (
                  <span className="text-xs text-weaker">{t("no_comment")}</span>
                )}
              </div>
            </TableCell>
            <TableCell className="text-start">
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-semibold text-strong">
                  {locale === "ar" ? r.order.productNameAr : r.order.productNameEn}
                </span>
                <span className="text-xs text-weaker">
                  {locale === "ar" ? r.order.packageNameAr : r.order.packageNameEn}
                </span>
                <Link
                  href={`/orders/${r.order.id}`}
                  className="flex items-center gap-1 text-xs font-medium text-brand-primary"
                  dir="ltr"
                >
                  #{r.order.number}
                  {r.order.isTest ? (
                    <FlaskConical className="size-3.5 text-warning" aria-label={t("test")} />
                  ) : null}
                </Link>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex justify-center">
                <Badge variant={TONE[r.status]} tone="subtle" shape="rounded">
                  {t(`status.${r.status}`)}
                </Badge>
              </div>
            </TableCell>
            <TableCell>{format.dateTime(new Date(r.createdAt), { dateStyle: "medium" })}</TableCell>
            <TableCell>
              {canEdit ? (
                <div className="flex justify-center gap-1">
                  {r.status !== "APPROVED" ? (
                    <Button
                      variant="ghost"
                      size="icon-md"
                      className="rounded-lg text-success"
                      aria-label={t("approve")}
                      title={t("approve")}
                      disabled={moderate.isPending}
                      onClick={() => moderate.mutate({ id: r.id, status: "APPROVED" })}
                    >
                      <Check className="size-4" />
                    </Button>
                  ) : null}
                  {r.status !== "REJECTED" ? (
                    <Button
                      variant="ghost"
                      size="icon-md"
                      className="rounded-lg"
                      aria-label={t("reject")}
                      title={t("reject")}
                      disabled={moderate.isPending}
                      onClick={() => moderate.mutate({ id: r.id, status: "REJECTED" })}
                    >
                      <X className="size-4" />
                    </Button>
                  ) : null}
                  <DeleteConfirmAlert
                    title={t("delete_title")}
                    description={t("delete_description")}
                    confirmLabel={t("delete")}
                    cancelLabel={t("cancel")}
                    onConfirm={() => remove.mutate(r.id)}
                    isPending={remove.isPending}
                  >
                    <Button
                      variant="ghost"
                      size="icon-md"
                      className="rounded-lg text-red"
                      aria-label={t("delete")}
                      title={t("delete")}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </DeleteConfirmAlert>
                </div>
              ) : (
                <span className="text-weaker">—</span>
              )}
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
