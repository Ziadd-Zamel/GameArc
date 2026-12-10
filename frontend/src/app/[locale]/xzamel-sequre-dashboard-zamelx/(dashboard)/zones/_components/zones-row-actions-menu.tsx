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
import { zoneName } from "@/components/shared/zone-with-flag";
import { useDeleteZone, useSetZoneStatus } from "../_hooks/use-zone";

type ZonesRowActionsMenuProps = {
  zone: Zone;
};

export default function ZonesRowActionsMenu({
  zone,
}: ZonesRowActionsMenuProps) {
  // Translation
  const t = useTranslations("Zones");
  const locale = useLocale();

  // Zone hooks
  const { setZoneStatus, isPending: isToggling } = useSetZoneStatus();
  const { deleteZone, isPending: isDeleting } = useDeleteZone();

  const name = zoneName(zone, locale);

  return (
    <TableRowActionsMenu aria-label={t("actions")} align="end">
      {/* Activate / deactivate */}
      <ConfirmActionAlert
        title={zone.isActive ? t("deactivate_title") : t("activate_title")}
        description={
          zone.isActive
            ? t("deactivate_description", { name })
            : t("activate_description", { name })
        }
        confirmLabel={zone.isActive ? t("deactivate") : t("activate")}
        cancelLabel={t("cancel")}
        confirmVariant={zone.isActive ? "danger" : "default"}
        isPending={isToggling}
        onConfirm={() =>
          setZoneStatus({ id: zone.id, isActive: !zone.isActive })
        }
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
          onSelect={(e) => e.preventDefault()}
        >
          <Power className="size-4 shrink-0 text-strong" />
          <span className="text-sm font-medium">
            {zone.isActive ? t("deactivate") : t("activate")}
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
        onConfirm={() => deleteZone(zone.id)}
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
