"use client";

import { Power, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ConfirmActionAlert } from "@/components/shared/dialogs/confirm-action-alert";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  TableRowActionsMenu,
} from "@/components/shared/table/table-row-actions-menu";
import { useDeleteRegion, useSetRegionStatus } from "../_hooks/use-region";
import { regionName } from "./region-flag";

export default function RegionsRowActionsMenu({ region }: { region: Region }) {
  // Translation
  const t = useTranslations("Regions");
  const locale = useLocale();

  // Region hooks
  const { setRegionStatus, isPending: isToggling } = useSetRegionStatus();
  const { deleteRegion, isPending: isDeleting } = useDeleteRegion();

  const name = regionName(region, locale);

  return (
    <TableRowActionsMenu aria-label={t("actions")} align="end">
      {/* Activate / deactivate */}
      <ConfirmActionAlert
        title={region.isActive ? t("deactivate_title") : t("activate_title")}
        description={
          region.isActive
            ? t("deactivate_description", { name })
            : t("activate_description", { name })
        }
        confirmLabel={region.isActive ? t("deactivate") : t("activate")}
        cancelLabel={t("cancel")}
        confirmVariant={region.isActive ? "danger" : "default"}
        isPending={isToggling}
        onConfirm={() =>
          setRegionStatus({ id: region.id, isActive: !region.isActive })
        }
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
          onSelect={(e) => e.preventDefault()}
        >
          <Power className="size-4 shrink-0 text-strong" />
          <span className="text-sm font-medium">
            {region.isActive ? t("deactivate") : t("activate")}
          </span>
        </DropdownMenuItem>
      </ConfirmActionAlert>

      <DropdownMenuSeparator className="my-2" />

      {/* Delete */}
      <DeleteConfirmAlert
        title={t("delete_title")}
        description={t("delete_description", { name })}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        isPending={isDeleting}
        onConfirm={() => deleteRegion(region.id)}
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 bg-red-weakest! px-2 py-2.5 text-error hover:bg-red-weakest! hover:text-error!"
          onSelect={(e) => e.preventDefault()}
        >
          <Trash2 className="size-4 shrink-0 text-error" />
          <span className="text-sm font-medium">{t("delete_title")}</span>
        </DropdownMenuItem>
      </DeleteConfirmAlert>
    </TableRowActionsMenu>
  );
}
