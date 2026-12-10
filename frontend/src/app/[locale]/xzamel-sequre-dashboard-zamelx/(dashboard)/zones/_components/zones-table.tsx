"use client";

import { Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { ZoneFlag, zoneName } from "@/components/shared/zone-with-flag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Link, useRouter } from "@/i18n/navigation";
import ZonesFilters from "./zones-filters";
import ZonesRowActionsMenu from "./zones-row-actions-menu";
import { DASHBOARD_PATH } from "@/config/routes";

const ZONES_COLUMNS = [
  { headName: "Zones.country", className: "text-start" },
  { headName: "Zones.code" },
  { headName: "Zones.dial_code" },
  { headName: "Zones.currency" },
  { headName: "Zones.status" },
  { headName: "Zones.actions", className: "w-[100px]" },
];

type ZonesTableProps = {
  zones: Zone[];
};

export default function ZonesTable({ zones }: ZonesTableProps) {
  // Translation
  const t = useTranslations("Zones");
  const locale = useLocale();
  const router = useRouter();

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        linkLabel={t("add_zone")}
        href={`${DASHBOARD_PATH}/zones/add-edit-zones`}
      />

      <ZonesFilters />

      <TableBuilder<Zone>
        tableHeadNames={ZONES_COLUMNS}
        tableData={zones}
        renderRow={(zone) => (
          <TableRow
            key={zone.id}
            className="cursor-pointer"
            onClick={() =>
              router.push(`${DASHBOARD_PATH}/zones/add-edit-zones/${zone.id}?mode=view`)
            }
          >
            <TableCell className="text-start">
              <div className="flex items-center gap-3">
                <ZoneFlag zone={zone} className="size-8 text-[11px]" />
                <span className="font-semibold text-strong">
                  {zoneName(zone, locale)}
                </span>
              </div>
            </TableCell>

            <TableCell>{zone.code}</TableCell>

            <TableCell>
              <span dir="ltr">{zone.dialCode}</span>
            </TableCell>

            <TableCell>
              {locale === "ar" ? zone.currencyAr : zone.currencyEn} (
              {zone.currencyCode})
            </TableCell>

            <TableCell>
              <div className="flex justify-center">
                <Badge
                  variant={zone.isActive ? "success" : "error"}
                  tone="subtle"
                  shape="rounded"
                >
                  {zone.isActive ? t("active") : t("inactive")}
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
                  <Link href={`${DASHBOARD_PATH}/zones/add-edit-zones/${zone.id}?mode=view`}>
                    <Eye className="size-4" />
                  </Link>
                </Button>
                <ZonesRowActionsMenu zone={zone} />
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
