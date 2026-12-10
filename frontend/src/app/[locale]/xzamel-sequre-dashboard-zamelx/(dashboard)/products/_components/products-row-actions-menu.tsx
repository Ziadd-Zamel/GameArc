"use client";

import { House, Power, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ConfirmActionAlert } from "@/components/shared/dialogs/confirm-action-alert";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  TableRowActionsMenu,
} from "@/components/shared/table/table-row-actions-menu";
import { useDeleteProduct, useToggleProduct } from "../_hooks/use-product";

export default function ProductsRowActionsMenu({
  product,
}: {
  product: ProductListItem;
}) {
  // Translation
  const t = useTranslations("Products");
  const locale = useLocale();

  // Product hooks
  const { toggleProduct, isPending: isToggling } = useToggleProduct();
  const { deleteProduct, isPending: isDeleting } = useDeleteProduct();

  const name = locale === "ar" ? product.nameAr : product.nameEn;

  return (
    <TableRowActionsMenu aria-label={t("actions")} align="end">
      {/* Activate / deactivate */}
      <ConfirmActionAlert
        title={product.isActive ? t("deactivate_title") : t("activate_title")}
        description={
          product.isActive
            ? t("deactivate_description", { name })
            : t("activate_description", { name })
        }
        confirmLabel={product.isActive ? t("deactivate") : t("activate")}
        cancelLabel={t("cancel")}
        confirmVariant={product.isActive ? "danger" : "default"}
        isPending={isToggling}
        onConfirm={() =>
          toggleProduct({
            id: product.id,
            field: "isActive",
            value: !product.isActive,
          })
        }
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
          onSelect={(e) => e.preventDefault()}
        >
          <Power className="size-4 shrink-0 text-strong" />
          <span className="text-sm font-medium">
            {product.isActive ? t("deactivate") : t("activate")}
          </span>
        </DropdownMenuItem>
      </ConfirmActionAlert>

      {/* Show on / remove from the home page */}
      <ConfirmActionAlert
        title={product.showOnHome ? t("hide_home_title") : t("show_home_title")}
        description={
          product.showOnHome
            ? t("hide_home_description", { name })
            : t("show_home_description", { name })
        }
        confirmLabel={product.showOnHome ? t("hide_home") : t("show_home")}
        cancelLabel={t("cancel")}
        isPending={isToggling}
        onConfirm={() =>
          toggleProduct({
            id: product.id,
            field: "showOnHome",
            value: !product.showOnHome,
          })
        }
      >
        <DropdownMenuItem
          className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
          onSelect={(e) => e.preventDefault()}
        >
          <House className="size-4 shrink-0 text-strong" />
          <span className="text-sm font-medium">
            {product.showOnHome ? t("hide_home") : t("show_home")}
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
        onConfirm={() => deleteProduct(product.id)}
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
