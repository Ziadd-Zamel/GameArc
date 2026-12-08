"use client";

import type { ReactNode } from "react";
import type { FieldPathByValue, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { ProductFields } from "@/lib/schemas/product.schema";
import { cn } from "@/lib/utils/cn";

export type ProductForm = UseFormReturn<ProductFields>;

/** The product's text fields, list items included ("faqs.0.questionEn") */
export type TextFieldName = FieldPathByValue<ProductFields, string>;

/** Short help under a field, in the dashboard's muted text */
export function Hint({ children }: { children: ReactNode }) {
  return (
    <FormDescription className="text-xs leading-5 text-weaker">
      {children}
    </FormDescription>
  );
}

/** Keeps the space for an error so the fields don't jump */
export function Message() {
  return (
    <div className="min-h-5">
      <FormMessage />
    </div>
  );
}

/**
 * A text field. English is typed left to right, Arabic right to left.
 * With a limit it counts the characters and turns orange past it.
 */
export function TextField({
  form,
  name,
  label,
  placeholder,
  english,
  multiline,
  rows = "min-h-32",
  limit,
  disabled,
  onValueChange,
}: {
  form: ProductForm;
  name: TextFieldName;
  label: string;
  placeholder?: string;
  english?: boolean;
  multiline?: boolean;
  /** The textarea's height class */
  rows?: string;
  limit?: number;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => {
        const length = field.value.trim().length;
        return (
          <FormItem className="w-full">
            <div className="flex items-center justify-between gap-2">
              <FormLabel>{label}</FormLabel>
              {limit && (
                <span
                  dir="ltr"
                  className={cn(
                    "text-xs tabular-nums",
                    length > limit
                      ? "font-semibold text-warning"
                      : "text-weaker",
                  )}
                >
                  {length} / {limit}
                </span>
              )}
            </div>
            <FormControl>
              {multiline ? (
                <Textarea
                  {...field}
                  dir={english ? "ltr" : "rtl"}
                  placeholder={placeholder}
                  textareaSize="dashboard"
                  className={cn("resize-y", rows)}
                  disabled={disabled}
                />
              ) : (
                <Input
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    onValueChange?.(e.target.value);
                  }}
                  dir={english ? "ltr" : "rtl"}
                  placeholder={placeholder}
                  inputSize="dashboard"
                  radius="sm"
                  disabled={disabled}
                />
              )}
            </FormControl>
            <Message />
          </FormItem>
        );
      }}
    />
  );
}

/** An English field and its Arabic twin, side by side */
export function FieldPair({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row">
      {children}
    </div>
  );
}

/** A yes/no setting: a switch beside its label and hint */
export function SwitchField({
  form,
  name,
  label,
  description,
  disabled,
}: {
  form: ProductForm;
  name: "isActive" | "showOnHome";
  label: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-center justify-between gap-4 rounded-xl border border-border-default p-3">
          <div className="space-y-0.5">
            <FormLabel className="text-sm font-semibold text-strong">
              {label}
            </FormLabel>
            <Hint>{description}</Hint>
          </div>
          <FormControl>
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
            />
          </FormControl>
        </FormItem>
      )}
    />
  );
}
