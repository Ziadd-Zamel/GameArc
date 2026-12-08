"use client";

import { ImageIcon, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";
import RegionFlag from "../../../../../regions/_components/region-flag";
import { uploadProductImage } from "../../../../_hooks/use-product";
import {
  usePackageActions,
  useProductRegionActions,
} from "../../../../_hooks/use-product-packages";
import PackageForm from "./package-form";
import PackageList from "./package-list";

type RegionCardProps = {
  productId: string;
  productImageUrl: string | null;
  link: ProductRegionItem;
  zones: PackageZone[];
  groups: PackageGroup[];
  disabled?: boolean;
};

/** One region: its packages down the side, the open package's details beside them */
export default function RegionCard({
  productId,
  productImageUrl,
  link,
  zones,
  groups,
  disabled,
}: RegionCardProps) {
  const t = useTranslations("Packages");
  const locale = useLocale();
  const regionActions = useProductRegionActions();
  const { sort } = usePackageActions();

  // The open package: "new" while adding one; the first one when nothing is picked
  const [picked, setPicked] = useState<string | null>(null);
  const selected =
    picked === "new" || link.packages.some((p) => p.id === picked)
      ? picked
      : (link.packages[0]?.id ?? null);
  const pack = link.packages.find((p) => p.id === selected);
  const regionName = locale === "ar" ? link.region.nameAr : link.region.nameEn;

  return (
    <section className={cn("space-y-3", !link.isActive && "opacity-90")}>
      {/* The region */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-raised px-4 py-3">
        <RegionFlag region={link.region} />
        <h3 className="text-base font-semibold text-strong">{regionName}</h3>
        <div className="ms-auto flex items-center gap-2">
          {/* The picture of the region's packages that have none of their own */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex h-9 items-center gap-2 rounded-lg border border-border-default px-2 text-sm text-weak hover:bg-surface-neutral"
              >
                <span className="flex size-6 items-center justify-center overflow-hidden rounded bg-surface-neutral">
                  {link.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={link.imageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="size-3.5 text-weaker" />
                  )}
                </span>
                {t("region_image")}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 space-y-2 p-3">
              <p className="text-sm font-semibold text-strong">
                {t("region_image")}
              </p>
              <p className="text-xs leading-5 text-weaker">
                {t("region_image_hint")}
              </p>
              <ImageUploader
                value={
                  link.imagePath && link.imageUrl
                    ? { path: link.imagePath, url: link.imageUrl }
                    : null
                }
                onChange={(image) =>
                  regionActions.image.mutate({
                    productId,
                    linkId: link.id,
                    imagePath: image?.path ?? null,
                  })
                }
                upload={uploadProductImage}
                aspect="aspect-square"
                disabled={disabled || regionActions.image.isPending}
                className="mx-auto w-40"
              />
            </PopoverContent>
          </Popover>
          <label className="flex items-center gap-2 text-sm text-weak">
            <Switch
              checked={link.isActive}
              disabled={disabled || regionActions.toggle.isPending}
              onCheckedChange={(isActive) =>
                regionActions.toggle.mutate({
                  productId,
                  linkId: link.id,
                  isActive,
                })
              }
            />
            {link.isActive ? t("region_shown") : t("region_hidden")}
          </label>
          {!disabled && (
            <DeleteConfirmAlert
              title={t("remove_region_title")}
              description={t("remove_region_description", {
                region: regionName,
                count: link.packages.length,
              })}
              confirmLabel={t("remove")}
              cancelLabel={t("cancel")}
              isPending={regionActions.remove.isPending}
              onConfirm={() =>
                regionActions.remove.mutate({ productId, linkId: link.id })
              }
            >
              <Button
                type="button"
                size="icon-md"
                variant="ghost"
                className="rounded-lg text-error"
                aria-label={t("remove_region_title")}
              >
                <Trash2 className="size-4" />
              </Button>
            </DeleteConfirmAlert>
          )}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <PackageList
          packages={link.packages}
          zones={zones}
          groups={groups}
          productImageUrl={productImageUrl}
          link={link}
          selected={selected}
          onSelect={setPicked}
          onAdd={() => setPicked("new")}
          onSort={(ids) =>
            sort.mutate({ productId, linkId: link.id, ids })
          }
          disabled={disabled}
        />

        {selected ? (
          <PackageForm
            // A fresh form for every package
            key={`${selected}:${pack ? JSON.stringify(pack) : ""}`}
            productId={productId}
            link={link}
            zones={zones}
            groups={groups}
            pack={pack}
            onSaved={setPicked}
            onDeleted={() => setPicked(null)}
            onCancel={() => setPicked(null)}
            disabled={disabled}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-raised px-6 py-16 text-center">
            <p className="text-base font-semibold text-strong">
              {t("no_packages")}
            </p>
            <p className="max-w-sm text-sm text-weaker">
              {t("no_packages_hint")}
            </p>
            {!disabled && (
              <Button
                type="button"
                size="md"
                className="rounded-lg"
                onClick={() => setPicked("new")}
              >
                <Plus className="size-4" />
                {t("add_package")}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
