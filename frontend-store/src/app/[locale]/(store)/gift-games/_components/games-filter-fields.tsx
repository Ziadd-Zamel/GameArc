"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { toPrice } from "./games-query";

/** Types shown before "All types" */
const FIRST_TAGS = 20;

/** The price from and to, and the game types: in the side bar on computers, in the drawer on phones */
export default function GamesFilterFields({
  tags,
  chosen,
  from,
  to,
  onTag,
  onPrice,
}: {
  tags: StoreGames["tags"];
  chosen: string[];
  from: number | null;
  to: number | null;
  onTag: (key: string, on: boolean) => void;
  onPrice: (price: { from?: number | null; to?: number | null }) => void;
}) {
  // Translation
  const t = useTranslations("Store.giftGamesPage.list");

  // State
  const id = React.useId();
  const [open, setOpen] = React.useState(false);

  // The first ones, and any chosen one further down
  const shown = open ? tags : tags.filter(({ key }, i) => i < FIRST_TAGS || chosen.includes(key));

  return (
    <>
      <div role="group" aria-labelledby={`${id}-price`} className="flex flex-col gap-2.5">
        <h3 id={`${id}-price`} className="text-[14px] font-bold text-fg-strong">
          {t("price")}
        </h3>
        <div data-field-size="md" className="grid grid-cols-2 gap-2">
          {(["from", "to"] as const).map((side) => (
            <Input
              key={side}
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={(side === "from" ? from : to) ?? ""}
              placeholder={t(side)}
              aria-label={`${t("price")}, ${t(side)}`}
              onChange={(e) => onPrice({ [side]: toPrice(e.target.value) })}
            />
          ))}
        </div>
      </div>

      {tags.length ? (
        <div role="group" aria-labelledby={`${id}-tags`} className="flex flex-col gap-1">
          <h3 id={`${id}-tags`} className="pb-1 text-[14px] font-bold text-fg-strong">
            {t("tags")}
          </h3>
          <div className="grid grid-cols-2 gap-x-1">
            {shown.map(({ key, label }) => (
              <label
                key={key}
                className="group/field flex min-h-10 min-w-0 cursor-pointer items-center gap-1.5 text-[14px] ltr:tracking-tight leading-tight font-semibold text-fg-body has-data-[state=checked]:text-fg-strong lg:min-h-8.5"
              >
                <Checkbox
                  variant="soft"
                  checked={chosen.includes(key)}
                  onCheckedChange={(on) => onTag(key, on === true)}
                />
                {label}
              </label>
            ))}
          </div>
          {tags.length > FIRST_TAGS ? (
            <Button
              variant="link"
              size="sm"
              aria-expanded={open}
              className="self-start"
              onClick={() => setOpen(!open)}
            >
              {open ? t("lessTags") : t("allTags", { n: tags.length })}
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
