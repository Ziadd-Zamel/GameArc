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
import { useDeleteCategory, useToggleCategory } from "../_hooks/use-category";

export default function CategoriesRowActionsMenu({
  category,
}: {
  category: CategoryListItem;
}) {
  // Translation
  const t = useTranslations("Categories");
  const locale = useLocale();

  // Category hooks
  const { toggleCategory, isPending: isToggling } = useToggleCategory();
  const { deleteCategory, isPending: isDeleting } = useDeleteCategory();

  const name = locale === "ar" ? category.nameAr : category.nameEn;

  return (
    <TableRowActionsMenu aria-label={t("actions")} align="end">
      {/* Activate / deactivate */}
      <ConfirmActionAlert
        title={category.isActive ? t("deactivate_title") : t("activate_title")}
        description={
          category.isActive
            ? t("deactivate_description", { name })
            : t("activate_description", { name })
        }
        confirmLabel={category.isActive ? t("deactivate") : t("activate")}
        cancelLabel={t("cancel")}
        confirmVariant={category.isActive ? "danger" : "default"}
        isPending={isToggling}
        onConfirm={() =>
          toggleCategory({
            id: category.id,
            field: "isActive",
            value: !category.isActive,
          })
        }
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
          onSelect={(e) => e.preventDefault()}
        >
          <Power className="size-4 shrink-0 text-strong" />
          <span className="text-sm font-medium">
            {category.isActive ? t("deactivate") : t("activate")}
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
        onConfirm={() => deleteCategory(category.id)}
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
