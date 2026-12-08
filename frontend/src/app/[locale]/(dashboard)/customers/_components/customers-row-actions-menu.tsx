"use client";

import { Ban, CircleCheck, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  TableRowActionsMenu,
} from "@/components/shared/table/table-row-actions-menu";
import { useSetCustomerStatus } from "../_hooks/use-customer";
import { useDeleteCustomer } from "../_hooks/use-delete-customer";

type CustomersRowActionsMenuProps = {
  customer: Customer;
};

export default function CustomersRowActionsMenu({
  customer,
}: CustomersRowActionsMenuProps) {
  // Translation
  const t = useTranslations("Customers");

  // Customer hooks
  const { setCustomerStatus, isPending: isToggling } = useSetCustomerStatus();
  const { deleteCustomer, isPending: isDeleting } = useDeleteCustomer();

  return (
    <TableRowActionsMenu aria-label={t("actions")} align="end">
      {/* Block / unblock */}
      <DropdownMenuItem
        className="flex w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-weak"
        onSelect={() =>
          setCustomerStatus({ id: customer.id, isActive: !customer.isActive })
        }
        disabled={isToggling}
      >
        {customer.isActive ? (
          <Ban className="size-4 shrink-0 text-strong" />
        ) : (
          <CircleCheck className="size-4 shrink-0 text-strong" />
        )}
        <span className="text-sm font-medium">
          {customer.isActive ? t("block") : t("unblock")}
        </span>
      </DropdownMenuItem>

      <DropdownMenuSeparator className="my-2" />

      {/* Delete */}
      <DeleteConfirmAlert
        title={t("delete_title")}
        description={t("delete_description", {
          name: customer.name || customer.email,
        })}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        isPending={isDeleting}
        onConfirm={() => deleteCustomer(customer.id)}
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
