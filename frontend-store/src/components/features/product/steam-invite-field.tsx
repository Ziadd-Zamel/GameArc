"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { findSteamInvite } from "@/lib/utils/steam-invite";

/*
 * The Steam quick invite link a game is sent to, with where to find it (open or closed, as the Player ID's help).
 * Used on a game's page and on an order that waits for a new link. A link pasted inside a message is taken out of it.
 */
export function SteamInviteField({
  value,
  onChange,
  error,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  label?: string | null;
}) {
  const t = useTranslations("Store.product.steam");
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={`${id}-link`}>{label || t("label")}</FieldLabel>
      <Input
        id={`${id}-link`}
        dir="ltr"
        type="text"
        inputMode="url"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="https://s.team/p/abcd-efgh/ABCDEFGH"
        maxLength={300}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          const link = findSteamInvite(value);
          if (link && link !== value) onChange(link);
        }}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-help`}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex min-h-8 items-center gap-1 rounded-[4px] text-[13px] font-semibold text-accent-text outline-none hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring"
        >
          {t("help.label")}
          <ChevronDownIcon
            aria-hidden
            className={cn("size-[15px] stroke-[2.25] transition-transform", open && "rotate-180")}
          />
        </button>
        <div
          id={`${id}-help`}
          hidden={!open}
          className="mt-1 rounded-[12px] bg-surface px-3.5 py-3 text-[13.5px] leading-[1.7] text-fg-body"
        >
          <ol className="flex list-decimal flex-col gap-1 ps-5">
            {(["open", "friends", "copy"] as const).map((k) => (
              <li key={k}>{t(`help.${k}`)}</li>
            ))}
          </ol>
          <p className="mt-2 text-fg-muted">{t("help.never")}</p>
        </div>
      </div>
    </Field>
  );
}
