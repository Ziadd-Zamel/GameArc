"use client";

import { Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import RegionFlag, { regionName } from "./region-flag";
import RegionsFilters from "./regions-filters";
import RegionsRowActionsMenu from "./regions-row-actions-menu";
import { DASHBOARD_PATH } from "@/config/routes";

const REGIONS_COLUMNS = [
  { headName: "Regions.region", className: "text-start" },
  { headName: "Regions.code" },
  { headName: "Regions.status" },
  { headName: "Regions.actions", className: "w-[100px]" },
];

type RegionsTableProps = {
  regions: RegionWithFlag[];
  responsePagination: Paginated<Region>["meta"];
  pagination: { currentPage: number; limit: number };
};

export default function RegionsTable({
  regions,
  responsePagination,
  pagination,
}: RegionsTableProps) {
  // Translation
  const t = useTranslations("Regions");
  const locale = useLocale();
  const router = useRouter();

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description")}
        linkLabel={t("add_region")}
        href={`${DASHBOARD_PATH}/regions/add-edit-regions`}
      />

      <RegionsFilters />

      <TableBuilder<RegionWithFlag>
        tableHeadNames={REGIONS_COLUMNS}
        tableData={regions}
        pagination={
          responsePagination.total > pagination.limit ? pagination : undefined
        }
        totalPages={responsePagination.totalPages || 1}
        renderRow={(region) => (
          <TableRow
            key={region.id}
            className="cursor-pointer"
            onClick={() =>
              router.push(`${DASHBOARD_PATH}/regions/add-edit-regions/${region.id}?mode=view`)
            }
          >
            <TableCell className="text-start">
              <div className="flex items-center gap-3">
                <RegionFlag region={region} />
                <span className="font-semibold text-strong">
                  {regionName(region, locale)}
                </span>
              </div>
            </TableCell>

            <TableCell>
              <span dir="ltr">{region.code}</span>
            </TableCell>

            <TableCell>
              <div className="flex justify-center">
                <Badge
                  variant={region.isActive ? "success" : "error"}
                  tone="subtle"
                  shape="rounded"
                >
                  {region.isActive ? t("active") : t("inactive")}
                </Badge>
              </div>
            </TableCell>

            <TableCell onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center gap-2">
                <Button
                  variant="ghost"
                  size="icon-md"
                  className="rounded-lg"
                  aria-label={t("view")}
                  asChild
                >
                  <Link
                    href={`${DASHBOARD_PATH}/regions/add-edit-regions/${region.id}?mode=view`}
                  >
                    <Eye className="size-4" />
                  </Link>
                </Button>
                <RegionsRowActionsMenu region={region} />
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
