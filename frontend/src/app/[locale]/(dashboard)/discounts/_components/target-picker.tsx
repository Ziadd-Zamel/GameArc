"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, Plus, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { searchCouponTargetsService } from "@/lib/services/coupon.service";
import { callAction } from "@/lib/utils/call-action";

const MAX_TARGETS = 200;

/** The categories, products and packages a coupon works on; none = everything */
export default function TargetPicker({
  value,
  onChange,
}: {
  value: CouponTarget[];
  onChange: (targets: CouponTarget[]) => void;
}) {
  const t = useTranslations("Discounts");
  const locale = useLocale();
  const nameOf = (x: CouponTarget) => (locale === "ar" ? x.nameAr : x.nameEn);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  // Waits for the typing to stop before searching
  useEffect(() => {
    const id = window.setTimeout(() => setTerm(search.trim()), 350);
    return () => window.clearTimeout(id);
  }, [search]);

  const { data, isFetching, error } = useQuery({
    queryKey: ["coupon-targets", term],
    queryFn: () => callAction(searchCouponTargetsService, { search: term }),
    enabled: term.length >= 2,
    staleTime: 60_000,
  });
  const chosen = new Set(value.map((x) => x.id));
  const toggle = (x: CouponTarget) =>
    onChange(chosen.has(x.id) ? value.filter((v) => v.id !== x.id) : [...value, x].slice(0, MAX_TARGETS));

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-default p-3">
      {value.length === 0 ? (
        <p className="text-sm text-weaker">{t("targets_all")}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((x) => (
            <li
              key={x.id}
              className="flex max-w-full items-center gap-1.5 rounded-lg bg-brand-primary-weakest py-1 ps-2.5 pe-1 text-sm text-brand-primary"
            >
              <span className="truncate" dir="auto">
                {nameOf(x)}
              </span>
              <button
                type="button"
                onClick={() => toggle(x)}
                aria-label={t("target_remove", { name: nameOf(x) })}
                className="flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-brand-primary-weaker"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("targets_search")}
          aria-label={t("targets_search")}
          inputSize="dashboard"
          radius="sm"
          dir="auto"
          // Enter searches here; it must not save the coupon
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
        />
        {isFetching ? (
          <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand-primary" />
        ) : null}
      </div>
      {term.length < 2 ? null : error ? (
        <p className="text-sm text-error">{error.message}</p>
      ) : data?.length === 0 ? (
        <p className="text-sm text-weaker">{t("targets_none")}</p>
      ) : data ? (
        <ul className="max-h-52 overflow-y-auto">
          {data.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={chosen.has(x.id)}
                onClick={() => toggle(x)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start text-sm hover:bg-surface-neutral"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-strong" dir="auto">
                    {nameOf(x)}
                  </span>
                  <span className="text-xs text-weaker">{t(`target_types.${x.type}`)}</span>
                </span>
                {chosen.has(x.id) ? (
                  <Check className="size-4 shrink-0 text-brand-primary" />
                ) : (
                  <Plus className="size-4 shrink-0 text-weaker" />
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
