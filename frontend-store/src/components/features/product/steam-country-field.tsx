"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { Amount } from "@/components/features/catalogue/price";
import { SearchableSelect } from "@/components/ui/combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { steamCountryGroups } from "@/lib/utils/steam-countries";

/** A country's flag. The pictures are country-flag-icons' (MIT, public/flags/LICENSE.txt); the name is always beside it */
function CountryFlag({ code }: { code: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small SVG of ours: nothing to optimise
    <img
      src={`/flags/${code.toLowerCase()}.svg`}
      alt=""
      width={27}
      height={18}
      loading="lazy"
      className="h-[18px] w-[27px] flex-none rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(11_31_61/0.14)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]"
    />
  );
}

/** The country of the Steam account a game is sent to: the gift's region must match it */
export function SteamCountryField({
  countries,
  price,
  value,
  onChange,
  error,
}: {
  /** The countries this edition can be sent to */
  countries: string[];
  /** What the edition costs, shown beside each country: it is the same for all. Left out once it is paid */
  price?: number | null;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}) {
  // Translation
  const t = useTranslations("Store.product.steam.country");
  const locale = useLocale();

  // Variables
  const id = React.useId();
  const groups = steamCountryGroups(countries, locale).map(({ key, items }) => ({
    label: t(`groups.${key}`),
    items: items.map((it) => ({
      ...it,
      icon: <CountryFlag code={it.value} />,
      meta: price != null ? <Amount value={price} size="sm" /> : undefined,
    })),
  }));

  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={`${id}-country`}>{t("label")}</FieldLabel>
      <SearchableSelect
        id={`${id}-country`}
        groups={groups}
        value={value}
        onValueChange={onChange}
        placeholder={t("choose")}
        searchPlaceholder={t("search")}
        texts={{ listLabel: t("label"), empty: () => t("none") }}
        aria-invalid={Boolean(error) || undefined}
        className="w-full"
      />
      <FieldDescription>{t("hint")}</FieldDescription>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}
