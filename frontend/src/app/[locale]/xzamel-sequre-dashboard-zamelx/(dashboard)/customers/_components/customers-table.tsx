"use client";

import { BadgeCheck, Edit, Eye } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { ZoneWithFlag } from "@/components/shared/zone-with-flag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import CustomersRowActionsMenu from "./customers-row-actions-menu";
import { CustomersFilters } from "./customers-filters";
import { DASHBOARD_PATH } from "@/config/routes";

const CUSTOMERS_COLUMNS = [
  { headName: "Customers.customer", className: "text-start sm:w-[300px]" },
  { headName: "Customers.phone" },
  { headName: "Customers.phone_verification" },
  { headName: "Customers.zone" },
  { headName: "Customers.joined" },
  { headName: "Customers.status" },
  { headName: "Customers.actions" },
];

interface CustomersTableProps {
  customers: Customer[];
  zones: Zone[];
  responsePagination: Paginated<Customer>["meta"];
  pagination: {
    currentPage: number;
    limit: number;
  };
}

export default function CustomersTable({
  customers,
  zones,
  pagination,
  responsePagination,
}: CustomersTableProps) {
  // Translation
  const t = useTranslations("Customers");
  const format = useFormatter();
  const router = useRouter();

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description", { count: responsePagination.total })}
      />

      <CustomersFilters zones={zones} />

      <TableBuilder<Customer>
        tableHeadNames={CUSTOMERS_COLUMNS}
        pagination={responsePagination.total > 15 ? pagination : undefined}
        totalPages={responsePagination.totalPages || 1}
        tableData={customers}
        renderRow={(customer) => (
          <TableRow
            key={customer.id}
            className="cursor-pointer"
            onClick={() => router.push(`${DASHBOARD_PATH}/customers/${customer.id}`)}
          >
            {/* Name over email, both on the start edge */}
            <TableCell className="text-start">
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-semibold text-strong">
                  {customer.name || t("no_name")}
                </span>
                <span className="text-xs text-weaker" dir="ltr">
                  {customer.email}
                </span>
              </div>
            </TableCell>

            <TableCell>
              <span dir="ltr">{customer.phone ?? "—"}</span>
            </TableCell>

            <TableCell>
              <div className="flex justify-center">
                {customer.isPhoneVerified ? (
                  <Badge
                    variant="info"
                    tone="subtle"
                    shape="rounded"
                    leftIcon={<BadgeCheck />}
                  >
                    {t("verified")}
                  </Badge>
                ) : (
                  <Badge variant="neutral" tone="subtle" shape="rounded">
                    {t("not_verified")}
                  </Badge>
                )}
              </div>
            </TableCell>

            <TableCell>
              <ZoneWithFlag zone={customer.zone} />
            </TableCell>

            <TableCell>
              {format.dateTime(new Date(customer.createdAt), {
                dateStyle: "medium",
              })}
            </TableCell>

            <TableCell>
              <div className="flex justify-center">
                <Badge
                  variant={customer.isActive ? "success" : "error"}
                  tone="subtle"
                  shape="rounded"
                >
                  {customer.isActive ? t("active") : t("blocked")}
                </Badge>
              </div>
            </TableCell>

            <TableCell onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center gap-2">
                <Button variant="ghost" size="icon-md" className="rounded-lg" aria-label={t("view")} asChild>
                  <Link href={`${DASHBOARD_PATH}/customers/${customer.id}`}>
                    <Eye className="size-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-md"
                  className="rounded-lg"
                  aria-label={t("edit")}
                  asChild
                >
                  <Link href={`${DASHBOARD_PATH}/customers/add-edit-customer/${customer.id}`}>
                    <Edit className="size-4" />
                  </Link>
                </Button>
                <CustomersRowActionsMenu customer={customer} />
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
