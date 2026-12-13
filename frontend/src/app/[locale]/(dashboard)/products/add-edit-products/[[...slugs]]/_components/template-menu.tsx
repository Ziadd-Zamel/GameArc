"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus, Library, Loader2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { LIST_LIMITS } from "@/lib/schemas/product.schema";
import {
  createTemplateService,
  deleteTemplateService,
  listTemplatesService,
} from "@/lib/services/content-template.service";
import type { ProductForm } from "./form-parts";
import { callAction } from "@/lib/utils/call-action";

/** Which product list each kind of template fills */
const FIELD = { FAQ: "faqs", STEPS: "steps" } as const;

/**
 * Reusable FAQ and step lists: insert a saved one into this product (as a copy the admin can change),
 * or save this product's list for the next product.
 */
export default function TemplateMenu({
  form,
  kind,
  disabled,
}: {
  form: ProductForm;
  kind: ContentTemplateKind;
  disabled?: boolean;
}) {
  const t = useTranslations("Products.templates");
  const queryClient = useQueryClient();
  const field = FIELD[kind];
  const limit = LIST_LIMITS[field];
  const queryKey = ["content-templates", kind];

  const [listOpen, setListOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [name, setName] = useState("");

  const templates = useQuery({
    queryKey,
    queryFn: async () => await callAction(listTemplatesService, { kind }),
    enabled: listOpen,
  });

  const create = useMutation({
    mutationFn: async () => {
      const items = form.getValues(field);
      return await callAction(
        createTemplateService,
        kind === "FAQ"
          ? { kind, name, items: items as ProductFaq[] }
          : { kind, name, items: items as ProductStep[] },
      );
    },
    onSuccess: () => {
      toast.success(t("saved", { name: name.trim() }));
      setSaveOpen(false);
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) =>
      await callAction(deleteTemplateService, { id }),
    onSuccess: () => {
      toast.success(t("deleted"));
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  /** Adds a copy of the template's items after the ones already there, up to the list's limit */
  function insert(template: ContentTemplate) {
    const current = form.getValues(field) as unknown[];
    const room = limit - current.length;
    const items = template.items.slice(0, Math.max(room, 0));
    if (!items.length) {
      toast.error(t("full", { max: limit }));
      return;
    }
    form.setValue(field, [...current, ...items] as never, {
      shouldDirty: true,
    });
    setListOpen(false);
    if (items.length < template.items.length)
      toast.warning(t("partly", { added: items.length, max: limit }));
    else toast.success(t("inserted", { count: items.length }));
  }

  /** Only a complete list (both languages on every item) can be saved */
  async function openSave() {
    const ok = await form.trigger(field);
    if (!ok) {
      toast.error(t("fix_first"));
      return;
    }
    setName("");
    setSaveOpen(true);
  }

  const count = (form.watch(field) as unknown[]).length;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover open={listOpen} onOpenChange={setListOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-lg"
            disabled={disabled}
          >
            <Library className="size-4" />
            {t("use")}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 p-2">
          {templates.isPending ? (
            <div className="flex justify-center p-4">
              <Loader2 className="size-4 animate-spin text-weaker" />
            </div>
          ) : templates.isError ? (
            <p className="p-3 text-xs text-error">{templates.error.message}</p>
          ) : templates.data.length === 0 ? (
            <p className="p-3 text-xs leading-5 text-weaker">{t("none")}</p>
          ) : (
            <ul className="max-h-72 space-y-1 overflow-y-auto">
              {templates.data.map((template) => (
                <li
                  key={template.id}
                  className="flex items-center gap-2 rounded-lg p-2 hover:bg-surface-neutral"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-start"
                    onClick={() => insert(template)}
                  >
                    <span className="block truncate text-sm font-semibold text-strong">
                      {template.name}
                    </span>
                    <span className="block text-xs text-weaker">
                      {t(kind === "FAQ" ? "faq_count" : "step_count", {
                        count: template.items.length,
                      })}
                    </span>
                  </button>
                  <DeleteConfirmAlert
                    title={t("delete_title")}
                    description={t("delete_description", {
                      name: template.name,
                    })}
                    confirmLabel={t("delete")}
                    cancelLabel={t("cancel")}
                    isPending={remove.isPending}
                    onConfirm={() => remove.mutate(template.id)}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0 text-weaker hover:text-error"
                      aria-label={t("delete_title")}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </DeleteConfirmAlert>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-border-default px-2 pt-2 text-[11px] leading-4 text-weaker">
            {t("copy_hint")}
          </p>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="rounded-lg"
        disabled={disabled || count === 0}
        onClick={() => void openSave()}
      >
        <BookmarkPlus className="size-4" />
        {t("save")}
      </Button>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent className="sm:max-w-md">
          <form
            // The dialog sits in the product form's tree: keep its submit to itself
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (name.trim()) create.mutate();
            }}
            className="space-y-4"
          >
            <DialogHeader>
              <DialogTitle>{t("save_title")}</DialogTitle>
              <DialogDescription>
                {t(kind === "FAQ" ? "save_hint_faq" : "save_hint_steps", {
                  count,
                })}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor={`template-name-${kind}`}>{t("name")}</Label>
              <Input
                id={`template-name-${kind}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder={kind === "FAQ" ? "PUBG FAQ" : "Steam redeem steps"}
                inputSize="dashboard"
                radius="sm"
                autoFocus
              />
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                className="rounded-lg"
                onClick={() => setSaveOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                className="rounded-lg"
                disabled={!name.trim() || create.isPending}
              >
                {create.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
