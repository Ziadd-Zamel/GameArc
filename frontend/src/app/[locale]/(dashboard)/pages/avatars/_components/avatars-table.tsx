"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import PageHeader from "@/components/shared/page-header";
import { TableBuilder } from "@/components/shared/table/table-builder";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TableCell, TableRow } from "@/components/ui/table";
import { useAvatarActions } from "../_hooks/use-avatars";
import AvatarDialog from "./avatar-dialog";
import AvatarsFilters from "./avatars-filters";

const AVATARS_COLUMNS = [
  { headName: "Avatars.image" },
  { headName: "Avatars.users" },
  { headName: "Avatars.shown" },
  { headName: "Avatars.actions", className: "w-[120px]" },
];

type AvatarsTableProps = {
  avatars: Avatar[];
  page: number;
  limit: number;
  totalPages: number;
};

export default function AvatarsTable({
  avatars,
  page,
  limit,
  totalPages,
}: AvatarsTableProps) {
  // Translation
  const t = useTranslations("Avatars");

  // Row actions hook
  const { remove, toggle } = useAvatarActions();

  return (
    <div className="relative">
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={
          <AvatarDialog>
            <Button size="md" className="rounded-lg">
              <Plus className="size-5" />
              {t("add_avatar")}
            </Button>
          </AvatarDialog>
        }
      />

      <AvatarsFilters />

      <TableBuilder<Avatar>
        tableHeadNames={AVATARS_COLUMNS}
        tableData={avatars}
        pagination={{ currentPage: page, limit }}
        totalPages={totalPages}
        renderRow={(avatar) => (
          <TableRow key={avatar.id}>
            <TableCell>
              <div className="flex justify-center">
                <div className="relative size-14 overflow-hidden rounded-full bg-surface-neutral">
                  <Image
                    src={avatar.imageUrl}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>
            </TableCell>

            <TableCell>{avatar.userCount}</TableCell>

            <TableCell>
              <div className="flex justify-center">
                <Switch
                  checked={avatar.isActive}
                  disabled={toggle.isPending}
                  onCheckedChange={(isActive) =>
                    toggle.mutate({ id: avatar.id, isActive })
                  }
                  aria-label={t("shown")}
                />
              </div>
            </TableCell>

            <TableCell>
              <div className="flex justify-center gap-1">
                <AvatarDialog avatar={avatar}>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg"
                    aria-label={t("edit_avatar")}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </AvatarDialog>
                <DeleteConfirmAlert
                  title={t("delete_title")}
                  description={t("delete_description", {
                    count: avatar.userCount,
                  })}
                  confirmLabel={t("delete")}
                  cancelLabel={t("cancel")}
                  onConfirm={() => remove.mutate(avatar.id)}
                  isPending={remove.isPending}
                >
                  <Button
                    variant="ghost"
                    size="icon-md"
                    className="rounded-lg text-red"
                    aria-label={t("delete")}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </DeleteConfirmAlert>
              </div>
            </TableCell>
          </TableRow>
        )}
      />
    </div>
  );
}
