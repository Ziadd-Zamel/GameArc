"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { SearchableSelect } from "@/components/ui/combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { steamCountryGroups } from "@/lib/utils/steam-countries";

/** The country of the Steam account a game is sent to: the gift's region must match it */
export function SteamCountryField({
  countries,
  value,
  onChange,
  error,
}: {
  /** The countries this edition can be sent to */
  countries: string[];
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
    items,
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
