"use client";

import { Pencil, Plus, TicketPercent, Trash2 } from "lucide-react";
import { useFormatter, useLocale, useNow, useTranslations } from "next-intl";
import CopyButton from "@/components/shared/copy-button";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import EmptyState from "@/components/shared/empty-state";
import FilterSearch from "@/components/shared/filters/filter-search";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TableCell, TableRow } from "@/components/ui/table";
import { useCouponActions } from "../_hooks/use-coupons";
import CouponDialog from "./coupon-dialog";

const COLUMNS = [
  { headName: "Discounts.code", className: "text-start" },
  { headName: "Discounts.discount" },
  { headName: "Discounts.works_on" },
  { headName: "Discounts.dates" },
  { headName: "Discounts.uses" },
  { headName: "Discounts.active" },
  { headName: "Discounts.actions", className: "w-[120px]" },
];

interface CouponsTableProps {
  coupons: Coupon[];
  responsePagination: Paginated<Coupon>["meta"];
  pagination: { currentPage: number; limit: number };
  searched: boolean;
  canEdit: boolean;
  /** The first-purchase discount, above the coupons */
  children: React.ReactNode;
}

export default function CouponsTable({
  coupons,
  responsePagination,
  pagination,
  searched,
  canEdit,
  children,
}: CouponsTableProps) {
  // Translation
  const t = useTranslations("Discounts");
  const locale = useLocale();
  const format = useFormatter();
  const now = useNow();

  // Row actions hook
  const { remove, toggle } = useCouponActions();

  const egp = (n: number) =>
    format.number(n, { style: "currency", currency: "EGP", minimumFractionDigits: 0 });
  const day = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

  const addButton = canEdit ? (
    <CouponDialog>
      <Button size="md" className="rounded-lg">
        <Plus className="size-5" />
        {t("add_coupon")}
      </Button>
    </CouponDialog>
  ) : null;

  return (
    <div className="relative flex flex-col gap-4">
      <PageHeader title={t("title")} description={t("description")} action={addButton} />
      {children}

      <div>
        {coupons.length || searched ? (
          <div className="flex pb-4">
            <FilterSearch inputPlaceholder="Discounts.search_placeholder" filterName="search" />
          </div>
        ) : null}
        {coupons.length === 0 && !searched ? (
          <EmptyState
            icon={TicketPercent}
            title={t("empty_title")}
            description={t("empty_description")}
            action={addButton}
          />
        ) : (
          <TableBuilder<Coupon>
            tableHeadNames={COLUMNS}
            pagination={responsePagination.total > pagination.limit ? pagination : undefined}
            totalPages={responsePagination.totalPages || 1}
            tableData={coupons}
            renderRow={(c) => {
              const state =
                c.endsAt && new Date(c.endsAt) < now
                  ? "ended"
                  : c.startsAt && new Date(c.startsAt) > now
                    ? "not_started"
                    : c.maxUses !== null && c.uses >= c.maxUses
                      ? "used_up"
                      : null;
              const names = c.targets.map((x) => (locale === "ar" ? x.nameAr : x.nameEn));
              return (
                <TableRow key={c.id}>
                  <TableCell className="text-start">
                    <div className="flex items-center gap-1">
                      <span dir="ltr" className="font-mono font-semibold text-strong">
                        {c.code}
                      </span>
                      <CopyButton value={c.code} />
                    </div>
                    {state ? (
                      <Badge variant="warning" tone="subtle" shape="rounded">
                        {t(`state.${state}`)}
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-strong" dir="ltr">
                      {c.type === "PERCENT" ? `${c.value}%` : egp(c.value)}
                    </span>
                    <span className="block text-xs text-weaker">
                      {[
                        c.maxDiscount ? t("up_to", { amount: egp(c.maxDiscount) }) : null,
                        c.minOrder ? t("from_order", { amount: egp(c.minOrder) }) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className="mx-auto block max-w-56 truncate text-sm"
                      title={names.join("\n")}
                      dir="auto"
                    >
                      {names.length === 0
                        ? t("everything")
                        : names.length === 1
                          ? names[0]
                          : t("targets_count", { count: names.length })}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {c.startsAt ? (
                        <span className="block">{t("from", { date: day(c.startsAt) })}</span>
                      ) : null}
                      {c.endsAt ? <span className="block">{t("until", { date: day(c.endsAt) })}</span> : null}
                      {!c.startsAt && !c.endsAt ? t("always") : null}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-strong tabular-nums" dir="ltr">
                      {c.uses}
                      {c.maxUses !== null ? ` / ${c.maxUses}` : ""}
                    </span>
                    {c.discountGiven ? (
                      <span className="block text-xs text-weaker">
                        {t("given", { amount: egp(c.discountGiven) })}
                      </span>
                    ) : null}
                    {c.testUses ? (
                      <span className="block text-xs text-weaker">
                        {t("test_uses", { count: c.testUses })}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center">
                      <Switch
                        checked={c.isActive}
                        disabled={!canEdit || toggle.isPending}
                        onCheckedChange={(isActive) => toggle.mutate({ id: c.id, isActive })}
                        aria-label={`${t("active")} ${c.code}`}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    {canEdit ? (
                      <div className="flex justify-center gap-1">
                        <CouponDialog coupon={c}>
                          <Button
                            variant="ghost"
                            size="icon-md"
                            className="rounded-lg"
                            aria-label={t("edit_coupon")}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </CouponDialog>
                        <DeleteConfirmAlert
                          title={t("delete_title")}
                          description={t("delete_description", { code: c.code })}
                          confirmLabel={t("delete")}
                          cancelLabel={t("cancel")}
                          onConfirm={() => remove.mutate(c.id)}
                          isPending={remove.isPending}
                        >
                          <Button
                            variant="ghost"
                            size="icon-md"
                            className="rounded-lg text-red"
                            aria-label={t("delete")}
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
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
