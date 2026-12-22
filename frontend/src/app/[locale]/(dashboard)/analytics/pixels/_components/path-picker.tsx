"use client";

import { Check, FolderTree, Package, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { MAX_PIXEL_PATHS, PIXEL_PATH } from "@/lib/schemas/tracking-pixel.schema";
import { cn } from "@/lib/utils/cn";
import { useAnalyticsFormat } from "../../_lib/use-analytics-format";

interface PathPickerProps {
  value: string[];
  onChange: (paths: string[]) => void;
  options: PixelPathOption[];
  invalid?: boolean;
}

/** Choose the pages a pixel runs on: products and categories from the catalogue, or any path (with a trailing *) */
export default function PathPicker({ value, onChange, options, invalid }: PathPickerProps) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const [custom, setCustom] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);

  const chosen = new Set(value);
  const byPath = new Map(options.map((o) => [o.path, o]));
  const products = options.filter((o) => o.type === "product");
  const categories = options.filter((o) => o.type === "category");

  const toggle = (path: string) =>
    onChange(chosen.has(path) ? value.filter((p) => p !== path) : [...value, path].slice(0, MAX_PIXEL_PATHS));

  const addCustom = () => {
    let path = custom.trim();
    if (!path) return;
    if (!path.startsWith("/")) path = `/${path}`;
    if (!PIXEL_PATH.test(path)) {
      setCustomError(t("path_invalid"));
      return;
    }
    if (!chosen.has(path)) onChange([...value, path]);
    setCustom("");
    setCustomError(null);
  };

  const renderGroup = (heading: string, items: PixelPathOption[], Icon: typeof Package) =>
    items.length > 0 ? (
      <CommandGroup heading={heading}>
        {items.map((o) => (
          <CommandItem
            key={o.path}
            value={`${o.nameAr} ${o.nameEn} ${o.path}`}
            onSelect={() => toggle(o.path)}
            className="flex items-center gap-2.5"
          >
            {o.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- our API's upload or a provider's CDN
              <img src={o.imageUrl} alt="" className="size-7 shrink-0 rounded-md object-cover" />
            ) : (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface-neutral text-weaker">
                <Icon className="size-4" />
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-strong">{f.nameOf(o)}</span>
              <span dir="ltr" className="truncate text-start text-xs text-weaker rtl:text-end">
                {o.path}
              </span>
            </span>
            <Check
              className={cn(
                "size-4 shrink-0 text-brand-primary",
                chosen.has(o.path) ? "opacity-100" : "opacity-0",
              )}
            />
          </CommandItem>
        ))}
      </CommandGroup>
    ) : null;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-3",
        invalid ? "border-error" : "border-border-default",
      )}
    >
      {/* Chosen pages */}
      {value.length === 0 ? (
        <p className="text-sm text-weaker">{t("paths_none")}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((path) => {
            const option = byPath.get(path);
            return (
              <li
                key={path}
                className="flex max-w-full items-center gap-1.5 rounded-lg bg-brand-primary-weakest py-1 ps-2.5 pe-1 text-sm text-brand-primary"
              >
                <span className="truncate">{option ? f.nameOf(option) : <span dir="ltr">{path}</span>}</span>
                <button
                  type="button"
                  onClick={() => toggle(path)}
                  aria-label={t("remove_path")}
                  className="flex size-5 shrink-0 items-center justify-center rounded-md hover:bg-brand-primary-weaker"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Catalogue */}
      {options.length > 0 ? (
        <Command className="rounded-lg border border-border-default">
          <CommandInput placeholder={t("paths_search")} />
          <CommandList className="max-h-52">
            <CommandEmpty>{t("paths_no_match")}</CommandEmpty>
            {renderGroup(t("products_group"), products, Package)}
            {renderGroup(t("categories_group"), categories, FolderTree)}
          </CommandList>
        </Command>
      ) : null}

      {/* Any path */}
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-2">
          <Input
            dir="ltr"
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              setCustomError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="/products/*"
            inputSize="dashboard"
            radius="sm"
            aria-label={t("custom_path")}
            aria-invalid={Boolean(customError)}
          />
          <Button
            type="button"
            variant="brand-soft"
            size="lg"
            className="shrink-0 rounded-lg"
            onClick={addCustom}
          >
            <Plus className="size-4" />
            {t("add_path")}
          </Button>
        </div>
        {customError ? <p className="text-xs text-error">{customError}</p> : null}
        <p className="text-xs leading-5 text-weaker">{t("custom_path_hint")}</p>
      </div>
    </div>
  );
}
