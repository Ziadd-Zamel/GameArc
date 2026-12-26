"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { useController } from "react-hook-form";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { MAX_SCREENSHOTS } from "@/lib/schemas/product.schema";
import { uploadProductImage } from "../../../_hooks/use-product";
import type { ProductForm } from "./form-parts";

/** A Steam game's screenshots, to put in order or remove, and the facts its page shows */
export default function GameExtras({
  form,
  info,
  disabled,
}: {
  form: ProductForm;
  info: SteamGameInfo | null;
  disabled?: boolean;
}) {
  const t = useTranslations("SteamGames");
  const format = useFormatter();
  const { field } = useController({ control: form.control, name: "screenshots" });
  const shots = field.value;

  function moveEarlier(index: number) {
    const next = [...shots];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    field.onChange(next);
  }

  const facts: [string, string | null | undefined][] = info
    ? [
        [t("info.developer"), info.developers.join(", ")],
        [t("info.released"), info.releasedOn],
        [
          t("info.arabic"),
          t(info.languages.some((l) => l.name === "Arabic") ? "info.arabic_yes" : "info.arabic_no"),
        ],
        [t("info.pegi"), info.pegi ? `${info.pegi}+` : null],
        [
          t("info.reviews"),
          info.reviews ? `${info.reviews.percent}% (${format.number(info.reviews.count)})` : null,
        ],
        [t("info.requirements"), info.minimum.map((r) => r.value).join(" · ")],
      ]
    : [];

  return (
    <div className="mt-6 space-y-6">
      <SectionCard title={t("screenshots")}>
        <p className="text-xs leading-5 text-weaker">{t("screenshots_hint", { max: MAX_SCREENSHOTS })}</p>
        <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {shots.map((shot, i) => (
            <li key={shot.path} className="space-y-1">
              <span className="relative block aspect-video overflow-hidden rounded-lg bg-surface-neutral">
                <Image src={shot.url} alt="" fill sizes="320px" className="object-cover" unoptimized />
              </span>
              <span className="flex justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled || i === 0}
                  onClick={() => moveEarlier(i)}
                  aria-label={t("screenshot_earlier", { n: i + 1 })}
                >
                  <ArrowLeft className="size-4 rtl:rotate-180" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  className="hover:text-error"
                  onClick={() => field.onChange(shots.filter((s) => s !== shot))}
                  aria-label={t("screenshot_remove", { n: i + 1 })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </span>
            </li>
          ))}
          {shots.length < MAX_SCREENSHOTS && !disabled ? (
            <li>
              <ImageUploader
                // Empty again after each upload
                key={shots.length}
                value={null}
                onChange={(image) => image && field.onChange([...shots, image])}
                upload={uploadProductImage}
                alt=""
                aspect="aspect-video"
              />
            </li>
          ) : null}
        </ul>
      </SectionCard>

      <SectionCard title={t("info.title")}>
        {info ? (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {facts.map(([label, value]) =>
              value ? (
                <div key={label}>
                  <dt className="text-xs text-weaker">{label}</dt>
                  <dd className="text-strong" dir="auto">
                    {value}
                  </dd>
                </div>
              ) : null,
            )}
          </dl>
        ) : (
          <p className="text-sm text-weaker">{t("info.none")}</p>
        )}
      </SectionCard>
    </div>
  );
}
