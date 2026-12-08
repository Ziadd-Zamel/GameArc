"use client";

import { Plus, Settings2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RegionFlag from "../../../../../regions/_components/region-flag";
import { useProductRegionActions } from "../../../../_hooks/use-product-packages";
import GroupsDialog from "./groups-dialog";
import RegionCard from "./region-card";

/** Phase two of a product: the regions it is sold in and the packages under each */
export default function ProductPackages({
  productId,
  productImageUrl,
  tree,
  disabled,
}: {
  productId: string;
  productName?: string;
  productImageUrl?: string | null;
  tree: ProductPackagesTree;
  disabled?: boolean;
}) {
  const t = useTranslations("Packages");
  const locale = useLocale();
  const format = useFormatter();
  const { add } = useProductRegionActions();
  const [regionId, setRegionId] = useState("");

  const used = new Set(tree.productRegions.map((l) => l.region.id));
  const regionName = (r: Region) => (locale === "ar" ? r.nameAr : r.nameEn);
  const available = tree.regions
    .filter((r) => r.isActive && !used.has(r.id))
    .sort((a, b) => regionName(a).localeCompare(regionName(b), locale));

  return (
    <div className="space-y-4">
      {/* Toolbar: add a region, manage the groups */}
      {!disabled && (
        <div className="flex flex-wrap items-center gap-2">
          <Select value={regionId} onValueChange={setRegionId}>
            <SelectTrigger size="dashboard" className="w-full sm:w-60">
              <SelectValue
                placeholder={
                  available.length ? t("choose_region") : t("all_regions_added")
                }
              />
            </SelectTrigger>
            <SelectContent>
              {available.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  <span className="flex items-center gap-2">
                    <RegionFlag region={r} className="h-4 w-6 min-w-6" />
                    {regionName(r)}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            size="md"
            className="h-10 rounded-lg"
            disabled={!regionId || add.isPending}
            onClick={() =>
              add.mutate(
                { productId, regionId },
                { onSuccess: () => setRegionId("") },
              )
            }
          >
            <Plus className="size-4" />
            {t("add_region")}
          </Button>
          <GroupsDialog productId={productId} groups={tree.groups}>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="ms-auto h-10 rounded-lg"
            >
              <Settings2 className="size-4" />
              {t("manage_groups")}
              {tree.groups.length > 0 && (
                <span className="tabular-nums text-weaker">
                  ({tree.groups.length})
                </span>
              )}
            </Button>
          </GroupsDialog>
        </div>
      )}

      {/* Regions */}
      {tree.productRegions.length === 0 ? (
        <div className="rounded-2xl bg-surface-raised px-6 py-10 text-center">
          <p className="text-base font-semibold text-strong">
            {t("empty_title")}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-weaker">
            {t("empty_hint")}
          </p>
        </div>
      ) : (
        tree.productRegions.map((link) => (
          <RegionCard
            key={link.id}
            productId={productId}
            productImageUrl={productImageUrl ?? null}
            link={link}
            zones={tree.zones}
            groups={tree.groups}
            disabled={disabled}
          />
        ))
      )}

      <p className="text-xs leading-5 text-weaker">
        {tree.ratesUpdatedAt
          ? t("rates_note", {
              date: format.dateTime(new Date(tree.ratesUpdatedAt), {
                dateStyle: "medium",
              }),
            })
          : t("rates_missing")}
      </p>
    </div>
  );
}
