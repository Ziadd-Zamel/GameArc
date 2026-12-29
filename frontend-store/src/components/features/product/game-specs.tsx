"use client";

import * as React from "react";
import {
  AppWindowIcon,
  BoxIcon,
  CpuIcon,
  GpuIcon,
  HardDriveIcon,
  MemoryStickIcon,
  WifiIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Reflection } from "@/components/features/catalogue/game-card";

type Spec = StoreGameInfo["minimum"][number];

const PARTS: [Spec["part"], LucideIcon][] = [
  ["processor", CpuIcon],
  ["graphics", GpuIcon],
  ["memory", MemoryStickIcon],
  ["storage", HardDriveIcon],
  ["os", AppWindowIcon],
  ["directx", BoxIcon],
  ["network", WifiIcon],
];

/** Steam's own words, easier to compare: each processor or card on its line, and only the size of memory and storage */
function lines({ part, value }: Spec): string[] {
  if (part === "memory" || part === "storage")
    return [value.replace(/\s*(?:of\s+)?(?:RAM|(?:available|free)\s+space)\s*$/i, "") || value];
  if (part !== "processor" && part !== "graphics") return [value];
  const each = value.split(/\s+or\s+/i);
  // "or better", "or equivalent" stay with what they belong to
  return each.every((x) => x.length > 5 && /\d/.test(x)) ? each : [value];
}

/**
 * "Does your PC run it?": what the game needs at least and what it runs well on, part by part side by side, on the
 * game's own blurred artwork. Many games give one list only: then there is one column.
 */
export function GameSpecs({ info, art }: { info: StoreGameInfo; art: string | null }) {
  const t = useTranslations("Store.product.game");

  // Variables
  const columns = [
    { key: "minimum", rows: info.minimum },
    { key: "recommended", rows: info.recommended },
  ].filter((c) => c.rows.length);
  const parts = PARTS.filter(([part]) => columns.some((c) => c.rows.some((r) => r.part === part)));
  // Notes are sentences, not something to compare: under the table, and once when one list repeats the other's
  const notes = columns
    .map(({ key, rows }) => ({ key, text: rows.find((r) => r.part === "notes")?.value ?? "" }))
    .filter(
      (n, i, all) =>
        n.text && !all.some((o, j) => j !== i && o.text.includes(n.text) && (o.text !== n.text || j < i)),
    );
  if (!parts.length) return null;

  const two = columns.length > 1;
  const row = cn(
    "grid gap-x-4 gap-y-2 px-4 sm:px-6 min-[861px]:items-center",
    two
      ? "grid-cols-2 min-[861px]:grid-cols-[190px_minmax(0,1fr)_minmax(0,1fr)]"
      : "grid-cols-1 min-[861px]:grid-cols-[190px_minmax(0,1fr)]",
  );
  return (
    <section
      aria-labelledby="specs-h"
      className="dark relative isolate mx-auto w-full max-w-[900px] overflow-hidden rounded-[24px] bg-navy text-fg-strong"
    >
      {art ? <Reflection src={art} /> : null}
      <span aria-hidden className="absolute inset-0 -z-10 bg-navy/45" />
      <div className="px-4 pt-5 pb-4 sm:px-6 sm:pt-6">
        <h2 id="specs-h" className="font-heading text-[20px] font-extrabold lg:text-[24px]">
          {t("pc")}
        </h2>
        <p className="mt-1 text-[14px] text-white/80">{t("pcHint")}</p>
      </div>
      <div role="table" aria-labelledby="specs-h">
        <div role="row" className={cn(row, "bg-black/25 py-2.5")}>
          <span role="columnheader" className="max-[860px]:sr-only">
            <span className="sr-only">{t("part.label")}</span>
          </span>
          {columns.map(({ key }) => (
            <span
              key={key}
              role="columnheader"
              className={cn("text-[14px] font-extrabold", key === "recommended" ? "text-lime" : "text-white")}
            >
              {t(key)}
            </span>
          ))}
        </div>
        {parts.map(([part, Icon]) => (
          <div key={part} role="row" className={cn(row, "border-t border-white/12 py-3.5 first:border-t-0")}>
            <span
              role="rowheader"
              className="col-span-full flex items-center gap-2 text-[13px] font-semibold text-white/80 min-[861px]:col-span-1 min-[861px]:gap-3 min-[861px]:text-[14px] min-[861px]:text-white"
            >
              <Icon
                aria-hidden
                className="size-4 flex-none text-lime min-[861px]:size-9 min-[861px]:rounded-[11px] min-[861px]:bg-white/12 min-[861px]:p-2"
              />
              {t(`part.${part}`)}
            </span>
            {columns.map(({ key, rows }) => {
              const spec = rows.find((r) => r.part === part);
              const size = part === "memory" || part === "storage";
              return (
                <span key={key} role="cell" className="min-w-0">
                  {/* Steam writes these in English */}
                  {spec ? (
                    lines(spec).map((line) => (
                      <span
                        key={line}
                        dir="ltr"
                        lang="en"
                        className={cn(
                          "block [overflow-wrap:anywhere] rtl:text-right",
                          size && line.length < 12
                            ? "font-heading text-[20px] leading-tight font-extrabold min-[861px]:text-[22px]"
                            : "text-[13.5px] leading-[1.6] font-semibold min-[861px]:text-[14.5px]",
                        )}
                      >
                        {line}
                      </span>
                    ))
                  ) : (
                    <span aria-hidden className="text-white/60">
                      –
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {notes.length ? (
        <div className="flex flex-col gap-2 border-t border-white/12 px-4 py-4 text-[13px] leading-[1.65] text-white/80 sm:px-6">
          <h3 className="text-[13px] font-bold text-white">{t("part.notes")}</h3>
          {notes.map(({ key, text }) => (
            <div key={key}>
              {notes.length > 1 ? <span className="font-semibold">{t(key)}</span> : null}
              <p dir="ltr" lang="en" className="[overflow-wrap:anywhere] rtl:text-right">
                {text}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
