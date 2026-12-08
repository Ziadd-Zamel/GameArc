"use client";

import { format } from "date-fns";
import { Info, MapPin, Plus, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useFieldArray, useWatch } from "react-hook-form";
import FormDatePicker from "@/components/shared/form/form-date-picker";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  CONTENT_LIMIT,
  LIST_LIMITS,
  TEXT_LIMITS,
} from "@/lib/schemas/product.schema";
import { FieldPair, Hint, type ProductForm, TextField } from "./form-parts";
import { SortableItem, SortableList } from "./sortable-list";
import TemplateMenu from "./template-menu";

/** The note's last day has passed: the store no longer shows it */
export function noteExpired(endsOn: string | null) {
  return Boolean(endsOn) && endsOn! < format(new Date(), "yyyy-MM-dd");
}

/** "Add …" under a list, with how many are left */
function AddButton({
  label,
  count,
  max,
  disabled,
  onClick,
}: {
  label: string;
  count: number;
  max: number;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-lg"
        onClick={onClick}
        disabled={disabled || count >= max}
      >
        <Plus className="size-4" />
        {label}
      </Button>
      <span dir="ltr" className="text-xs tabular-nums text-weaker">
        {count} / {max}
      </span>
    </div>
  );
}

/** A list section's title with its count */
function ListTitle({ title, count }: { title: string; count: number }) {
  return (
    <span className="flex items-center justify-between gap-2">
      {title}
      {count > 0 && (
        <Badge variant="neutral" tone="subtle" shape="rounded">
          {count}
        </Badge>
      )}
    </span>
  );
}

export default function ProductPageSections({
  form,
  disabled,
}: {
  form: ProductForm;
  disabled?: boolean;
}) {
  const t = useTranslations("Products.page");
  const tc = useTranslations("Products");
  const locale = useLocale();
  const ar = locale === "ar";

  const tags = useFieldArray({ control: form.control, name: "tags" });
  const faqs = useFieldArray({ control: form.control, name: "faqs" });
  const steps = useFieldArray({ control: form.control, name: "steps" });

  // For the preview
  const [name, tagValues, regionNote, note, noteEndsOn] = useWatch({
    control: form.control,
    name: [
      ar ? "nameAr" : "nameEn",
      "tags",
      ar ? "regionNoteAr" : "regionNoteEn",
      ar ? "noteAr" : "noteEn",
      "noteEndsOn",
    ],
  });
  const expired = noteExpired(noteEndsOn);

  const itemProps = (remove: (i: number) => void, index: number) => ({
    number: index + 1,
    disabled,
    dragLabel: t("drag"),
    removeLabel: t("remove"),
    onRemove: () => remove(index),
  });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Short labels under the name */}
        <SectionCard
          title={<ListTitle title={t("tags")} count={tags.fields.length} />}
        >
          <div className="space-y-3">
            <p className="text-xs leading-5 text-weaker">{t("tags_hint")}</p>
            {tags.fields.length > 0 && (
              <SortableList
                ids={tags.fields.map((f) => f.id)}
                onMove={tags.move}
              >
                {tags.fields.map((field, index) => (
                  <SortableItem
                    key={field.id}
                    id={field.id}
                    {...itemProps(tags.remove, index)}
                  >
                    <FieldPair>
                      <TextField
                        form={form}
                        name={`tags.${index}.labelEn`}
                        label={t("tag_en")}
                        placeholder="Instant"
                        english
                        limit={TEXT_LIMITS.tag}
                        disabled={disabled}
                      />
                      <TextField
                        form={form}
                        name={`tags.${index}.labelAr`}
                        label={t("tag_ar")}
                        placeholder="فوري"
                        limit={TEXT_LIMITS.tag}
                        disabled={disabled}
                      />
                    </FieldPair>
                  </SortableItem>
                ))}
              </SortableList>
            )}
            <AddButton
              label={t("add_tag")}
              count={tags.fields.length}
              max={LIST_LIMITS.tags}
              disabled={disabled}
              onClick={() => tags.append({ labelEn: "", labelAr: "" })}
            />
          </div>
        </SectionCard>

        {/* Notices above the packages */}
        <SectionCard title={t("notices")}>
          <div className="space-y-2">
            <FieldPair>
              <TextField
                form={form}
                name="regionNoteEn"
                label={t("region_note_en")}
                placeholder="Works only with Egypt accounts"
                english
                limit={TEXT_LIMITS.regionNote}
                disabled={disabled}
              />
              <TextField
                form={form}
                name="regionNoteAr"
                label={t("region_note_ar")}
                placeholder="يعمل فقط مع الحسابات المصرية"
                limit={TEXT_LIMITS.regionNote}
                disabled={disabled}
              />
            </FieldPair>
            <FieldPair>
              <TextField
                form={form}
                name="noteEn"
                label={t("note_en")}
                placeholder={t("note_placeholder_en")}
                english
                multiline
                rows="min-h-20"
                limit={TEXT_LIMITS.note}
                disabled={disabled}
              />
              <TextField
                form={form}
                name="noteAr"
                label={t("note_ar")}
                placeholder={t("note_placeholder_ar")}
                multiline
                rows="min-h-20"
                limit={TEXT_LIMITS.note}
                disabled={disabled}
              />
            </FieldPair>
            <FormField
              control={form.control}
              name="noteEndsOn"
              render={({ field }) => (
                <FormItem className="w-full sm:max-w-xs">
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel>{t("note_ends")}</FormLabel>
                    {field.value && !disabled && (
                      <button
                        type="button"
                        className="text-xs text-brand-primary hover:underline"
                        onClick={() => field.onChange(null)}
                      >
                        {t("note_always")}
                      </button>
                    )}
                  </div>
                  <FormControl>
                    <FormDatePicker
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t("note_always")}
                      size="dashboard"
                      disabled={disabled}
                    />
                  </FormControl>
                  <Hint>{t("note_ends_hint")}</Hint>
                  {expired && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-warning">
                      <TriangleAlert className="size-3.5" />
                      {t("note_expired")}
                    </p>
                  )}
                </FormItem>
              )}
            />
          </div>
        </SectionCard>

        {/* Questions and answers */}
        <SectionCard
          title={<ListTitle title={t("faqs")} count={faqs.fields.length} />}
        >
          <div className="space-y-3">
            <p className="text-xs leading-5 text-weaker">{t("faqs_hint")}</p>
            {faqs.fields.length > 0 && (
              <SortableList
                ids={faqs.fields.map((f) => f.id)}
                onMove={faqs.move}
              >
                {faqs.fields.map((field, index) => (
                  <SortableItem
                    key={field.id}
                    id={field.id}
                    {...itemProps(faqs.remove, index)}
                  >
                    <FieldPair>
                      <TextField
                        form={form}
                        name={`faqs.${index}.questionEn`}
                        label={t("question_en")}
                        placeholder="Where do I find my Player ID?"
                        english
                        disabled={disabled}
                      />
                      <TextField
                        form={form}
                        name={`faqs.${index}.questionAr`}
                        label={t("question_ar")}
                        placeholder="أين أجد رقم اللاعب؟"
                        disabled={disabled}
                      />
                    </FieldPair>
                    <FieldPair>
                      <TextField
                        form={form}
                        name={`faqs.${index}.answerEn`}
                        label={t("answer_en")}
                        english
                        multiline
                        rows="min-h-20"
                        limit={TEXT_LIMITS.answer}
                        disabled={disabled}
                      />
                      <TextField
                        form={form}
                        name={`faqs.${index}.answerAr`}
                        label={t("answer_ar")}
                        multiline
                        rows="min-h-20"
                        limit={TEXT_LIMITS.answer}
                        disabled={disabled}
                      />
                    </FieldPair>
                  </SortableItem>
                ))}
              </SortableList>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AddButton
                label={t("add_faq")}
                count={faqs.fields.length}
                max={LIST_LIMITS.faqs}
                disabled={disabled}
                onClick={() =>
                  faqs.append({
                    questionEn: "",
                    questionAr: "",
                    answerEn: "",
                    answerAr: "",
                  })
                }
              />
              <TemplateMenu form={form} kind="FAQ" disabled={disabled} />
            </div>
          </div>
        </SectionCard>

        {/* How to redeem / use */}
        <SectionCard
          title={<ListTitle title={t("steps")} count={steps.fields.length} />}
        >
          <div className="space-y-3">
            <p className="text-xs leading-5 text-weaker">{t("steps_hint")}</p>
            {steps.fields.length > 0 && (
              <SortableList
                ids={steps.fields.map((f) => f.id)}
                onMove={steps.move}
              >
                {steps.fields.map((field, index) => (
                  <SortableItem
                    key={field.id}
                    id={field.id}
                    {...itemProps(steps.remove, index)}
                  >
                    <FieldPair>
                      <TextField
                        form={form}
                        name={`steps.${index}.textEn`}
                        label={t("step_en")}
                        placeholder="Open the game and tap your avatar"
                        english
                        disabled={disabled}
                      />
                      <TextField
                        form={form}
                        name={`steps.${index}.textAr`}
                        label={t("step_ar")}
                        placeholder="افتح اللعبة واضغط على صورتك"
                        disabled={disabled}
                      />
                    </FieldPair>
                  </SortableItem>
                ))}
              </SortableList>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AddButton
                label={t("add_step")}
                count={steps.fields.length}
                max={LIST_LIMITS.steps}
                disabled={disabled}
                onClick={() => steps.append({ textEn: "", textAr: "" })}
              />
              <TemplateMenu form={form} kind="STEPS" disabled={disabled} />
            </div>
          </div>
        </SectionCard>

        {/* Terms */}
        <SectionCard title={t("terms")}>
          <div className="space-y-2">
            <p className="text-xs leading-5 text-weaker">{t("terms_hint")}</p>
            <FieldPair>
              <TextField
                form={form}
                name="termsEn"
                label={t("terms_en")}
                english
                multiline
                limit={CONTENT_LIMIT}
                disabled={disabled}
              />
              <TextField
                form={form}
                name="termsAr"
                label={t("terms_ar")}
                multiline
                limit={CONTENT_LIMIT}
                disabled={disabled}
              />
            </FieldPair>
          </div>
        </SectionCard>
      </div>

      {/* Side column: how the top of the page will read */}
      <div className="space-y-6 lg:sticky lg:top-6">
        <SectionCard title={t("preview")}>
          <div className="space-y-3 rounded-xl bg-surface-neutral p-4">
            <p className="text-base font-bold text-strong">
              {name || tc("add_product")}
            </p>
            {tagValues.some((tag) => (ar ? tag.labelAr : tag.labelEn)) && (
              <div className="flex flex-wrap gap-1.5">
                {tagValues.map((tag, i) => {
                  const label = ar ? tag.labelAr : tag.labelEn;
                  return label ? (
                    <span
                      key={i}
                      className="rounded-full bg-brand-primary-weakest px-2.5 py-0.5 text-xs font-semibold text-brand-primary"
                    >
                      {label}
                    </span>
                  ) : null;
                })}
              </div>
            )}
            {regionNote && (
              <p className="flex items-start gap-2 rounded-lg bg-surface-raised px-3 py-2 text-xs leading-5 text-strong">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-primary" />
                {regionNote}
              </p>
            )}
            {note && !expired && (
              <p className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs leading-5 text-strong">
                <Info className="mt-0.5 size-3.5 shrink-0 text-warning" />
                <span className="whitespace-pre-line">{note}</span>
              </p>
            )}
            <div className="space-y-1.5 pt-1">
              <div className="h-9 rounded-lg border border-dashed border-border-weaker" />
              <div className="h-9 rounded-lg border border-dashed border-border-weaker" />
            </div>
          </div>
          <p className="mt-2 text-xs leading-5 text-weaker">
            {t("preview_hint")}
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
