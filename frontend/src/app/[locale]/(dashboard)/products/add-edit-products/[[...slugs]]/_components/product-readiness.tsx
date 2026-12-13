"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { SectionCard } from "@/components/shared/section-card";
import { cn } from "@/lib/utils/cn";
import type { ProductForm } from "./form-parts";

export type ReadinessTab =
  "content" | "page" | "checkout" | "images" | "packages";

/** How many questions make a useful FAQ */
const FAQ_MIN = 3;

type Check = { key: string; ok: boolean; tab: ReadinessTab };

/**
 * What a complete product page has, live from the form and the saved packages. It doesn't block saving:
 * it shows what is missing and opens the tab to fix it.
 */
export default function ProductReadiness({
  form,
  packages,
  onOpenTab,
}: {
  form: ProductForm;
  /** The saved regions and packages; leave out on a new product */
  packages?: ProductPackagesTree;
  onOpenTab: (tab: ReadinessTab) => void;
}) {
  const t = useTranslations("Products.readiness");
  const [
    kind,
    image,
    contentEn,
    contentAr,
    tags,
    regionNoteEn,
    regionNoteAr,
    faqs,
    steps,
    checkoutFields,
  ] = useWatch({
    control: form.control,
    name: [
      "kind",
      "image",
      "contentEn",
      "contentAr",
      "tags",
      "regionNoteEn",
      "regionNoteAr",
      "faqs",
      "steps",
      "checkoutFields",
    ],
  });
  const both = (en: string, ar: string) => Boolean(en.trim() && ar.trim());
  const topup = kind === "TOPUP";

  const checks: Check[] = [
    { key: "image", ok: Boolean(image), tab: "images" },
    { key: "about", ok: both(contentEn, contentAr), tab: "content" },
    { key: "tags", ok: tags.length > 0, tab: "page" },
    { key: "region_note", ok: both(regionNoteEn, regionNoteAr), tab: "page" },
    { key: "faq", ok: faqs.length >= FAQ_MIN, tab: "page" },
    { key: "steps", ok: steps.length > 0, tab: "page" },
  ];
  if (topup) {
    checks.push({
      key: "checkout",
      ok: checkoutFields.length > 0,
      tab: "checkout",
    });
  }

  // The saved packages: only the ones customers can see count
  if (packages) {
    const shown = packages.productRegions
      .filter((r) => r.isActive)
      .flatMap((r) => r.packages.filter((p) => p.isActive));
    const priced = shown.filter((p) => p.prices.length > 0);
    checks.push(
      { key: "packages", ok: priced.length > 0, tab: "packages" },
      {
        key: "stock",
        ok: shown.length > 0 && shown.every((p) => p.bestOfferId),
        tab: "packages",
      },
      {
        key: "profit",
        ok: shown.every((p) =>
          p.prices.every((x) => x.profit === null || x.profit >= 0),
        ),
        tab: "packages",
      },
      {
        key: "units",
        ok: shown.length > 0 && shown.every((p) => p.units !== null),
        tab: "packages",
      },
    );
  }

  const passed = checks.filter((c) => c.ok).length;
  const done = passed === checks.length;

  return (
    <SectionCard title={t("title")}>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-neutral">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                done ? "bg-success-strong" : "bg-warning",
              )}
              style={{ width: `${(passed / checks.length) * 100}%` }}
            />
          </div>
          <span
            dir="ltr"
            className="text-xs font-semibold tabular-nums text-strong"
          >
            {Math.round((passed / checks.length) * 100)}%
          </span>
        </div>
        <p className="text-xs leading-5 text-weaker">
          {done ? t("done") : t("hint")}
        </p>
        <ul className="space-y-2">
          {checks.map(({ key, ok, tab }) => (
            <li key={key} className="flex items-start gap-2">
              {ok ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
              ) : (
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
              )}
              <div className="min-w-0 flex-1 text-xs leading-5">
                <p
                  className={cn(
                    "font-semibold",
                    ok ? "text-weak" : "text-strong",
                  )}
                >
                  {t(`${key}.label`)}
                </p>
                {!ok && (
                  <p className="text-weaker">
                    {t(`${key}.fix`, { min: FAQ_MIN })}{" "}
                    <button
                      type="button"
                      onClick={() => onOpenTab(tab)}
                      className="font-semibold text-brand-primary hover:underline"
                    >
                      {t("open")}
                    </button>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {!packages && (
          <p className="text-xs leading-5 text-weaker">{t("packages_later")}</p>
        )}
      </div>
    </SectionCard>
  );
}
