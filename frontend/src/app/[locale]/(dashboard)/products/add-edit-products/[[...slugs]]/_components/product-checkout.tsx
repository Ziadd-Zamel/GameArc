"use client";

import { Plus, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useFieldArray, useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  CHECKOUT_FIELD_KINDS,
  TEXT_LIMITS,
} from "@/lib/schemas/product.schema";
import {
  FieldPair,
  Message,
  type ProductForm,
  TextField,
} from "./form-parts";
import { SortableItem, SortableList } from "./sortable-list";

/** Example values the admin can copy as the placeholder */
const EXAMPLES: Record<CheckoutFieldKind, string> = {
  PLAYER_ID: "5123456789",
  SERVER_ID: "2001",
  USERNAME: "player_one",
  EMAIL: "name@example.com",
  PHONE: "01012345678",
};

const newField = (kind: CheckoutFieldKind) => ({
  kind,
  labelEn: "",
  labelAr: "",
  placeholder: "",
  required: true,
});

export default function ProductCheckout({
  form,
  offerNeeds,
  disabled,
}: {
  form: ProductForm;
  /** What the linked provider packages need; unknown on a new product */
  offerNeeds?: Product["offerNeeds"];
  disabled?: boolean;
}) {
  const t = useTranslations("Products.checkout");
  const locale = useLocale();
  const ar = locale === "ar";

  const fields = useFieldArray({
    control: form.control,
    name: "checkoutFields",
  });
  const values = useWatch({ control: form.control, name: "checkoutFields" });

  const used = new Set(values.map((f) => f.kind));
  const unused = CHECKOUT_FIELD_KINDS.filter((k) => !used.has(k));

  // A provider package needs an ID the customer is never asked for: its orders would fail
  const missing = (
    [
      ["PLAYER_ID", offerNeeds?.playerId],
      ["SERVER_ID", offerNeeds?.serverId],
    ] as const
  )
    .filter(([kind, needed]) => needed && !used.has(kind))
    .map(([kind]) => kind);

  const labelOf = (f: (typeof values)[number]) =>
    (ar ? f.labelAr : f.labelEn) || t(`kinds.${f.kind}`);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {missing.length > 0 && (
          <div
            role="alert"
            className="flex flex-wrap items-start gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4"
          >
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warning" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-semibold text-strong">
                {t("missing_title")}
              </p>
              <p className="text-xs leading-5 text-weak">
                {t("missing_hint", {
                  fields: missing.map((k) => t(`kinds.${k}`)).join(" · "),
                })}
              </p>
            </div>
            {!disabled && (
              <Button
                type="button"
                size="sm"
                className="rounded-lg"
                onClick={() =>
                  missing.forEach((k) => fields.append(newField(k)))
                }
              >
                <Plus className="size-4" />
                {t("add_missing")}
              </Button>
            )}
          </div>
        )}

        {/* What the customer types */}
        <SectionCard title={t("fields")}>
          <div className="space-y-3">
            <p className="text-xs leading-5 text-weaker">{t("fields_hint")}</p>
            {fields.fields.length > 0 && (
              <SortableList
                ids={fields.fields.map((f) => f.id)}
                onMove={fields.move}
              >
                {fields.fields.map((item, index) => {
                  const kind = values[index]?.kind ?? item.kind;
                  return (
                    <SortableItem
                      key={item.id}
                      id={item.id}
                      number={index + 1}
                      disabled={disabled}
                      dragLabel={t("drag")}
                      removeLabel={t("remove")}
                      onRemove={() => fields.remove(index)}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                          <FormField
                            control={form.control}
                            name={`checkoutFields.${index}.kind`}
                            render={({ field }) => (
                              <FormItem className="w-full sm:w-56">
                                <FormLabel>{t("kind")}</FormLabel>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                  disabled={disabled}
                                >
                                  <FormControl>
                                    <SelectTrigger
                                      size="dashboard"
                                      className="w-full"
                                    >
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {/* Its own kind and the ones not used yet */}
                                    {CHECKOUT_FIELD_KINDS.filter(
                                      (k) => k === kind || !used.has(k),
                                    ).map((k) => (
                                      <SelectItem key={k} value={k}>
                                        {t(`kinds.${k}`)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Message />
                              </FormItem>
                            )}
                          />
                          <TextField
                            form={form}
                            name={`checkoutFields.${index}.placeholder`}
                            label={t("placeholder")}
                            placeholder={EXAMPLES[kind]}
                            english
                            limit={TEXT_LIMITS.label}
                            disabled={disabled}
                          />
                        </div>
                        <FieldPair>
                          <TextField
                            form={form}
                            name={`checkoutFields.${index}.labelEn`}
                            label={t("label_en")}
                            placeholder={t(`kinds_en.${kind}`)}
                            english
                            limit={TEXT_LIMITS.label}
                            disabled={disabled}
                          />
                          <TextField
                            form={form}
                            name={`checkoutFields.${index}.labelAr`}
                            label={t("label_ar")}
                            placeholder={t(`kinds_ar.${kind}`)}
                            limit={TEXT_LIMITS.label}
                            disabled={disabled}
                          />
                        </FieldPair>
                        <FormField
                          control={form.control}
                          name={`checkoutFields.${index}.required`}
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-3">
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  disabled={disabled}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal text-weak">
                                {t("required")}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </SortableItem>
                  );
                })}
              </SortableList>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={disabled || unused.length === 0}
              onClick={() => fields.append(newField(unused[0]))}
            >
              <Plus className="size-4" />
              {t("add_field")}
            </Button>
          </div>
        </SectionCard>

      </div>

      {/* Side column: the checkout as the customer sees it */}
      <div className="space-y-6 lg:sticky lg:top-6">
        <SectionCard title={t("preview")}>
          {values.length === 0 ? (
            <p className="rounded-xl bg-surface-neutral p-4 text-xs leading-5 text-weaker">
              {t("preview_empty")}
            </p>
          ) : (
            <div className="space-y-3 rounded-xl bg-surface-neutral p-4">
              {values.map((f, i) => (
                <div key={i} className="space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold text-strong">
                    {labelOf(f)}
                    {f.required && <span className="text-error">*</span>}
                  </p>
                  <div
                    dir="ltr"
                    className="flex h-9 items-center rounded-lg border border-border-default bg-surface-raised px-3 text-xs text-weakest"
                  >
                    {f.placeholder || EXAMPLES[f.kind]}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
