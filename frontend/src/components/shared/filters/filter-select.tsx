"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

export type FilterItem = {
  label: string;
  value: string;
  image?: string;
  /** When false, label is shown as-is instead of via t() */
  translate?: boolean;
};

/** Items listed under a non-selectable title */
export type FilterGroup = {
  label: string;
  items: FilterItem[];
  /** When false, label is shown as-is instead of via t() */
  translate?: boolean;
};

type FilterSelectProps = {
  filterItems: FilterItem[];
  filterGroups?: FilterGroup[];
  filterName: string;
  placeholder: string;
  defaultValue?: string;
  /** Keep `all` in the URL instead of clearing the param (needed when API treats missing as a real default). */
  persistAll?: boolean;
  className?: string;
  contentClassName?: string;
};

function FilterItemContent({ item, label }: { item: FilterItem; label: string }) {
  if (!item.image) {
    return <span>{label}</span>;
  }

  return (
    <span className="flex items-center gap-2" dir="ltr">
      <span className="truncate">{label}</span>
      <Image
        src={item.image}
        alt={label}
        width={20}
        height={20}
        className="size-5 shrink-0 rounded-full object-cover"
      />
    </span>
  );
}

export default function FilterSelect({
  filterItems,
  filterGroups,
  filterName,
  placeholder,
  defaultValue,
  persistAll = false,
  className,
  contentClassName,
}: FilterSelectProps) {
  const t = useTranslations();

  // A new choice drops the current page so the list starts at the first page
  const [query, setQuery] = useQueryStates(
    {
      [filterName]: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
    },
    { shallow: false },
  );
  const value = query[filterName];

  const applyFilter = (next: string) => {
    void setQuery({
      [filterName]: next === "all" && !persistAll ? null : next,
      page: null,
      per_page: null,
    });
  };

  const merged = value ?? defaultValue;
  const hasAllOption =
    filterItems.some((item) => item.value === "all") ||
    filterGroups?.some((group) => group.items.some((item) => item.value === "all"));
  // "all" is stored as no query param. Keep that option selected so the label updates.
  const selectValue =
    merged === null || merged === undefined || merged === ""
      ? hasAllOption
        ? "all"
        : undefined
      : merged;

  const getItemLabel = (item: FilterItem) =>
    item.translate === false ? item.label : t(item.label);

  const getGroupLabel = (group: FilterGroup) =>
    group.translate === false ? group.label : t(group.label);

  return (
    <Select value={selectValue} onValueChange={applyFilter}>
      <SelectTrigger className={cn("w-full sm:max-w-45", className)} size={"dashboard"}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={cn("dark:bg-[var(--bg-surface-neutral)] rounded-sm", contentClassName)}>
        {filterItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            <FilterItemContent item={item} label={getItemLabel(item)} />
          </SelectItem>
        ))}

        {/* Titled groups — listed after the loose items above */}
        {filterGroups?.map((group) =>
          group.items.length ? (
            <SelectGroup key={group.label}>
              {/* Title lines up with the start edge of the items below it */}
              <SelectLabel className="ps-4 text-start">{getGroupLabel(group)}</SelectLabel>
              {group.items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  <FilterItemContent item={item} label={getItemLabel(item)} />
                </SelectItem>
              ))}
            </SelectGroup>
          ) : null,
        )}
      </SelectContent>
    </Select>
  );
}
