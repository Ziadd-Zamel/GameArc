"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  GROUP_LIMIT,
  type GroupsFields,
  useGroupsSchema,
} from "@/lib/schemas/product-package.schema";
import { uploadProductImage } from "../../../../_hooks/use-product";
import { useSaveGroups } from "../../../../_hooks/use-product-packages";
import { SortableItem, SortableList } from "../sortable-list";

/** Adds, renames, orders and deletes the product's package groups, saved together */
export default function GroupsDialog({
  productId,
  groups,
  children,
}: {
  productId: string;
  groups: PackageGroup[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        {/* Mounted only while open, so each opening starts from the saved list */}
        {open && (
          <GroupsForm
            productId={productId}
            groups={groups}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function GroupsForm({
  productId,
  groups,
  onDone,
}: {
  productId: string;
  groups: PackageGroup[];
  onDone: () => void;
}) {
  const t = useTranslations("Packages");
  const save = useSaveGroups(onDone);
  const schema = useGroupsSchema();
  const form = useForm<GroupsFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      groups: groups.map((g) => ({
        ...g,
        image:
          g.imagePath && g.imageUrl
            ? { path: g.imagePath, url: g.imageUrl }
            : null,
      })),
    },
  });
  const list = useFieldArray({
    control: form.control,
    name: "groups",
    // Our own "id" is the saved group's id: keep it, and give rows another key
    keyName: "key",
  });
  const values = useWatch({ control: form.control, name: "groups" });
  // Packages that lose their group when it is deleted
  const orphaned = groups
    .filter((g) => !values.some((v) => v.id === g.id))
    .reduce((n, g) => n + g.packageCount, 0);

  function onSubmit({ groups }: GroupsFields) {
    save.mutate({
      productId,
      groups: groups.map(({ id, nameEn, nameAr, image }) => ({
        ...(id && { id }),
        nameEn,
        nameAr,
        imagePath: image?.path ?? null,
      })),
    });
  }

  return (
    <Form {...form}>
      <form
        // The dialog sits in the product page's tree: keep its submit to itself
        onSubmit={(e) => {
          e.stopPropagation();
          void form.handleSubmit(onSubmit)(e);
        }}
        className="space-y-5"
      >
        <DialogHeader>
          <DialogTitle>{t("groups")}</DialogTitle>
          <DialogDescription>
            {t("groups_hint")} {t("group_image_hint")}
          </DialogDescription>
        </DialogHeader>

        {list.fields.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border-weaker p-4 text-center text-sm text-weaker">
            {t("groups_empty")}
          </p>
        ) : (
          <SortableList ids={list.fields.map((f) => f.key)} onMove={list.move}>
            {list.fields.map((row, index) => (
              <SortableItem
                key={row.key}
                id={row.key}
                number={index + 1}
                dragLabel={t("drag_to_sort")}
                removeLabel={t("remove")}
                onRemove={() => list.remove(index)}
              >
                <div className="flex flex-col items-start gap-3 sm:flex-row">
                  <FormField
                    control={form.control}
                    name={`groups.${index}.image`}
                    render={({ field }) => (
                      <FormItem className="shrink-0">
                        <FormLabel className="text-xs">
                          {t("group_image")}
                        </FormLabel>
                        <ImageUploader
                          value={field.value}
                          onChange={field.onChange}
                          upload={uploadProductImage}
                          aspect="aspect-square"
                          className="w-28"
                        />
                      </FormItem>
                    )}
                  />
                  <div className="flex w-full flex-col gap-3">
                    {(["nameEn", "nameAr"] as const).map((name) => (
                      <FormField
                        key={name}
                        control={form.control}
                        name={`groups.${index}.${name}`}
                        render={({ field }) => (
                          <FormItem className="w-full">
                            <FormLabel className="text-xs">
                              {t(name === "nameEn" ? "name_en" : "name_ar")}
                            </FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                dir={name === "nameEn" ? "ltr" : "rtl"}
                                placeholder={
                                  name === "nameEn" ? "Royal Pass" : "رويال باس"
                                }
                                inputSize="dashboard"
                                radius="sm"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </div>
                {row.packageCount > 0 && (
                  <p className="mt-1 text-xs text-weaker">
                    {t("package_count", { count: row.packageCount })}
                  </p>
                )}
              </SortableItem>
            ))}
          </SortableList>
        )}

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={list.fields.length >= GROUP_LIMIT}
            onClick={() =>
              list.append({
                nameEn: "",
                nameAr: "",
                image: null,
                packageCount: 0,
              })
            }
          >
            <Plus className="size-4" />
            {t("add_group")}
          </Button>
          <span dir="ltr" className="text-xs tabular-nums text-weaker">
            {list.fields.length} / {GROUP_LIMIT}
          </span>
        </div>

        {orphaned > 0 && (
          <p className="text-xs font-medium text-warning">
            {t("groups_orphaned", { count: orphaned })}
          </p>
        )}

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="rounded-lg"
            onClick={onDone}
          >
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            size="lg"
            className="rounded-lg"
            disabled={save.isPending}
          >
            {save.isPending && <Loader2 className="size-4 animate-spin" />}
            {t("save_groups")}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
