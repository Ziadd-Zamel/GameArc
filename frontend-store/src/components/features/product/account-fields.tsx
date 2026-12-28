"use client";

import * as React from "react";
import { LibraryIcon, MapPinIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  GameIdField,
  type GameIdState,
  type LookupResult,
} from "@/components/features/product/game-id-input";
import { Alert } from "@/components/ui/alert";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SteamCountryField } from "@/components/features/product/steam-country-field";
import { SteamInviteField } from "@/components/features/product/steam-invite-field";
import { findSteamInvite } from "@/lib/utils/steam-invite";
import { DEFAULT_STEAM_COUNTRY } from "@/lib/utils/steam-countries";
import { latinDigits } from "@/lib/utils/latin-digits";
import { SearchableSelect } from "@/components/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useServers, useSteamCountries, useVerifyPlayer } from "@/hooks";
import { isServiceError } from "@/lib/errors/service-error";

/*
 * Step 1 of the product page: the account the order goes to, field by field as the product asks (checkoutFields).
 *  - PLAYER_ID: the GameIdField, with a check against the game (POST /orders/verify-player) when a package exists.
 *    No check on login top-ups (the supplier signs in and sees the account), nor once a game turns out to have none:
 *    the button goes and a note asks the customer to read the ID again.
 *  - SERVER_ID: a list when the game gives one (GET /orders/servers, its listId goes with the order), else typed.
 *  - USERNAME, EMAIL, PHONE: plain fields.
 *  - STEAM_INVITE: a Steam game's invite link (SteamInviteField) and the account's country (SteamCountryField, sent as
 *    STEAM_COUNTRY), with the two things to know before buying.
 *  - PASSWORD: only on login top-ups (the supplier signs in to the account). A hidden field, never trimmed, with a
 *    notice on how it is used. The API never shows it back and deletes it once the order is done.
 * Rules mirror the API's (lib/schemas/order.schema.ts). The page asks `check()` before buying.
 */
export type AccountValues = {
  fields: CheckoutFieldValues;
  serverListId?: string;
  /** The chosen server's name, when it was picked from a list */
  serverName?: string;
  idState: GameIdState;
  playerName?: string;
};

/** Steam games: when a gift can't be accepted, told before buying */
const STEAM_NOTES = [
  { note: "egypt", icon: MapPinIcon },
  { note: "notOwned", icon: LibraryIcon },
] as const;

// Clear junk is refused before any check: too short or long, one character repeated, or no number in it
const PLAYER_ID = /^(?=.*\d)(?!(.)\1*$)[\w.\-:#@ ]{4,40}$/;
// Games whose real IDs can be letters only: those are refused when the same few letters keep repeating
const LETTER_ID = /^(?!(.)\1*$)(?!\D*(\D{1,4})\2{2}\D*$)[\w.\-:#@ ]{4,40}$/;
const LETTER_ID_GAMES = ["cats-crash-arena-turbo-stars", "rainbow-six-mobile", "sausage-man", "zepeto"];
const playerIdPattern = (slug: string) => (LETTER_ID_GAMES.includes(slug) ? LETTER_ID : PLAYER_ID);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+[1-9]\d{7,14}$/;

const NO_COUNTRIES: string[] = [];

/** More servers than this get a search box */
const LONG_LIST = 12;

type ErrorKey = "required" | "invalidEmail" | "invalidPhone" | "invalidText" | "invalidSteam";

/** What is wrong with each field, if anything (the Player ID check only advises: whatever it answers, the order can go on) */
export function checkAccount(
  fields: StoreCheckoutField[],
  v: AccountValues,
  slug: string,
): Partial<Record<CheckoutFieldKind, ErrorKey>> {
  const out: Partial<Record<CheckoutFieldKind, ErrorKey>> = {};
  for (const f of fields) {
    const raw = v.fields[f.kind] ?? "";
    const value = f.kind === "PASSWORD" ? raw : raw.trim();
    // Emptied: this edition is not sold to the country that was chosen
    if (f.kind === "STEAM_INVITE" && v.fields.STEAM_COUNTRY === "") out.STEAM_COUNTRY = "required";
    if (!value) {
      if (f.required) out[f.kind] = "required";
      continue;
    }
    if (f.kind === "PLAYER_ID" && !playerIdPattern(slug).test(value)) out[f.kind] = "invalidText";
    if (f.kind === "EMAIL" && !EMAIL.test(value)) out[f.kind] = "invalidEmail";
    if (f.kind === "PHONE" && !PHONE.test(value)) out[f.kind] = "invalidPhone";
    if (f.kind === "STEAM_INVITE" && !findSteamInvite(value)) out[f.kind] = "invalidSteam";
  }
  return out;
}

/** What a login top-up means: the two lines to know before typing, the rest behind "more" */
function LoginPoints() {
  const t = useTranslations("Store.product.login");
  const [all, setAll] = React.useState(false);
  const shown = (["how", "password", "time", "safe"] as const).slice(0, all ? 4 : 2);
  return (
    <>
      <ul className="mt-0.5 flex flex-col gap-0.5 text-[13px] leading-[1.55] sm:mt-1 sm:gap-1.5 sm:text-[13.5px]">
        {shown.map((k) => (
          <li
            key={k}
            className="flex gap-2 before:mt-[8px] before:size-1 before:flex-none before:rounded-full before:bg-current before:opacity-50 before:content-['']"
          >
            {t(`points.${k}`)}
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-expanded={all}
        onClick={() => setAll((v) => !v)}
        className="mt-1 inline-flex min-h-8 items-center rounded-[4px] text-[13px] font-bold underline underline-offset-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring"
      >
        {t(all ? "less" : "more")}
      </button>
    </>
  );
}

export function AccountFields({
  fields,
  slug,
  playerCheck,
  packageId,
  initialServers,
  initialCountries,
  price,
  value,
  onChange,
  errors,
}: {
  fields: StoreCheckoutField[];
  slug: string;
  /** Whether this game's Player ID can be checked */
  playerCheck: boolean;
  /** The package to check the Player ID and load servers with (the chosen one, or the first that can be bought) */
  packageId: string | null;
  /** The server list loaded with the page: shown at once, kept while another package's list loads */
  initialServers?: ServerList | null;
  /** The Steam account countries loaded with the page, used the same way */
  initialCountries?: string[] | null;
  /** The chosen package's price, shown beside each Steam country */
  price?: number | null;
  value: AccountValues;
  onChange: (v: AccountValues) => void;
  errors: Partial<Record<CheckoutFieldKind, ErrorKey>>;
}) {
  const t = useTranslations("Store.product");
  const verify = useVerifyPlayer();
  const servers = useServers(fields.some((f) => f.kind === "SERVER_ID") ? packageId : null);
  const steamCountries = useSteamCountries(fields.some((f) => f.kind === "STEAM_INVITE") ? packageId : null);
  const countries = steamCountries.data?.countries ?? initialCountries ?? NO_COUNTRIES;
  const current = servers.data?.servers.length ? servers.data : null;
  const known = current ?? initialServers ?? null;
  const list = known?.servers ?? [];
  const loadingServers = !known && servers.isLoading;
  const login = fields.some((f) => f.kind === "PASSWORD");
  const [uncheckable, setUncheckable] = React.useState<string | null>(null);
  // Some servers of a game can be checked and others not
  const checkKey = `${packageId}|${value.fields.SERVER_ID ?? ""}`;
  const noCheck = !playerCheck || uncheckable === checkKey;

  const serverMissing =
    !value.fields.SERVER_ID?.trim() && fields.some((f) => f.kind === "SERVER_ID" && f.required);

  const set = (kind: CheckoutFieldKind, v: string, extra?: Partial<AccountValues>) =>
    onChange({
      ...value,
      ...extra,
      // The check was for the old server or name: the ID has to be checked again
      ...(kind === "SERVER_ID" || kind === "USERNAME"
        ? { idState: value.fields.PLAYER_ID ? "ready" : "empty", playerName: undefined }
        : {}),
      fields: { ...value.fields, [kind]: v },
    });

  // GameIdField reports from an effect keyed on its onChange: keep that callback stable, reading the latest values
  const latest = React.useRef({ value, onChange });
  // Before the field's own effect: a new field (another server) reports at once, and old values would undo that choice
  React.useLayoutEffect(() => {
    latest.current = { value, onChange };
  });
  const onIdChange = React.useCallback((info: { state: GameIdState; value: string; name?: string }) => {
    const { value: v, onChange: change } = latest.current;
    if (v.fields.PLAYER_ID === info.value && v.idState === info.state) return;
    change({
      ...v,
      idState: info.state,
      playerName: info.name,
      fields: { ...v.fields, PLAYER_ID: info.value },
    });
  }, []);
  // Another package can have another supplier's list, and a server can be typed, saved or gone since: the one chosen
  // always follows the list shown, or has to be chosen again
  const chosenList = value.serverListId;
  const chosenServer = value.fields.SERVER_ID;
  React.useEffect(() => {
    if (!current?.listId || !chosenServer) return;
    const { value: v, onChange: change } = latest.current;
    const same = current.servers.find((s) => s.value === chosenServer);
    if (same) {
      if (current.listId !== chosenList || v.serverName !== same.label)
        change({ ...v, serverListId: current.listId, serverName: same.label });
      return;
    }
    change({
      ...v,
      serverListId: undefined,
      serverName: undefined,
      idState: v.fields.PLAYER_ID ? "ready" : "empty",
      playerName: undefined,
      fields: { ...v.fields, SERVER_ID: "" },
    });
  }, [current, chosenList, chosenServer]);
  // A Steam game: Egypt from the start. Another edition can be sold in fewer countries: then it is chosen again
  const steamCountry = value.fields.STEAM_COUNTRY;
  React.useEffect(() => {
    if (
      !countries.length ||
      (steamCountry !== undefined && (!steamCountry || countries.includes(steamCountry)))
    )
      return;
    const { value: v, onChange: change } = latest.current;
    const next = steamCountry === undefined && countries.includes(DEFAULT_STEAM_COUNTRY);
    change({ ...v, fields: { ...v.fields, STEAM_COUNTRY: next ? DEFAULT_STEAM_COUNTRY : "" } });
  }, [countries, steamCountry]);
  const labelOf = (f: StoreCheckoutField) => f.label || t(`fields.${f.kind}`);
  const errorOf = (kind: CheckoutFieldKind) => (errors[kind] ? t(errors[kind]) : null);

  // The game's answer, in the field's own states (its message is never shown as is)
  const lookup = async (id: string): Promise<LookupResult> => {
    if (!packageId) return { status: "unavailable" };
    const server = value.fields.SERVER_ID?.trim();
    if (serverMissing) return { status: "note", message: t("id.serverFirst") };
    try {
      const res = await verify.mutateAsync({
        packageId,
        ...(value.serverListId ? { serverListId: value.serverListId } : {}),
        fields: {
          PLAYER_ID: id,
          ...(server ? { SERVER_ID: server } : {}),
          ...(value.fields.USERNAME?.trim() ? { USERNAME: value.fields.USERNAME.trim() } : {}),
        },
      });
      if (res.valid === true) return { status: "found", name: res.playerName ?? "" };
      if (res.valid === false) return { status: "notfound" };
      if (!res.supported) {
        setUncheckable(checkKey);
        return { status: "unsupported" };
      }
      return { status: "unavailable" };
    } catch (err) {
      if (isServiceError(err) && err.kind === "rate_limited")
        return { status: "note", message: t("id.wait") };
      return { status: "error" };
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {login ? (
        <Alert
          tone="warning"
          title={t("login.title")}
          className="gap-x-2 px-3 py-2.5 sm:gap-x-3 sm:px-[18px] sm:py-4 max-sm:[&_[data-slot=alert-title]]:text-[14px] max-sm:[&_[data-slot=alert-title]]:leading-5"
        >
          <LoginPoints />
        </Alert>
      ) : null}
      {fields.map((f) => {
        const id = `acc-${f.kind}`;
        const err = errorOf(f.kind);
        if (f.kind === "PLAYER_ID")
          return (
            <GameIdField
              key={`${f.kind}|${value.fields.SERVER_ID ?? ""}|${value.fields.USERNAME ?? ""}`}
              error={err ? t(errors.PLAYER_ID === "invalidText" ? "id.invalid" : "id.required") : null}
              texts={{
                helper: t("id.helper"),
                invalid: t("id.invalid"),
                required: t("id.required"),
                checking: t("id.checking"),
                found: t("id.found"),
                accountName: t("id.accountName"),
                accountId: t("id.accountId"),
                edit: t("id.edit"),
                notFound: t("id.notFound"),
                unavailable: t("id.unavailable"),
                error: t("id.error"),
                retry: t("id.retry"),
                help: {
                  label: t("id.help.label"),
                  title: t("id.help.title"),
                  steps: [t("id.help.steps.0"), t("id.help.steps.1"), t("id.help.steps.2")],
                },
                label: labelOf(f),
                // The dashboard gives a sample ID: it is always introduced as an example
                placeholder: /^\d/.test(f.placeholder ?? "")
                  ? t("id.example", { id: f.placeholder! })
                  : f.placeholder || t("id.placeholder"),
              }}
              config={{
                charset: "text",
                pattern: playerIdPattern(slug),
                maxLength: 64,
                lookup: Boolean(packageId) && !login && !noCheck,
                // Without its server, a real player would come back as not found
                waiting: serverMissing,
              }}
              lookup={lookup}
              defaultValue={value.fields.PLAYER_ID ?? ""}
              defaultFound={value.idState === "found" ? value.playerName : undefined}
              onChange={onIdChange}
            />
          );
        if (f.kind === "STEAM_INVITE") {
          return (
            <React.Fragment key={f.kind}>
              <SteamInviteField
                label={f.label}
                value={value.fields.STEAM_INVITE ?? ""}
                onChange={(v) => set("STEAM_INVITE", v)}
                error={err}
              />
              {/* No list (an older server): the gift goes to Egypt, as the note below says */}
              {countries.length ? (
                <SteamCountryField
                  countries={countries}
                  price={price}
                  value={steamCountry ?? ""}
                  onChange={(v) => set("STEAM_COUNTRY", v)}
                  error={errorOf("STEAM_COUNTRY")}
                />
              ) : null}
              <section
                aria-labelledby={`${id}-notes`}
                className="flex flex-col gap-2.5 border-t border-divider pt-4"
              >
                <h3 id={`${id}-notes`} className="text-[14px] font-bold text-fg-strong">
                  {t("steam.before")}
                </h3>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {STEAM_NOTES.map(({ note, icon: Icon }) => {
                    const key = note === "egypt" && countries.length ? "match" : note;
                    return (
                      <li key={key} className="flex items-start gap-3 rounded-[14px] bg-surface p-3.5">
                        <span
                          aria-hidden
                          className="grid size-9 flex-none place-items-center rounded-[11px] bg-accent-subtle text-accent-text"
                        >
                          <Icon className="size-[18px]" />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[14px] leading-snug font-bold text-fg-strong">
                            {t(`steam.${key}.title`)}
                          </span>
                          <span className="text-[13px] leading-[1.6] text-fg-muted">
                            {t(`steam.${key}.text`)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </React.Fragment>
          );
        }
        if (f.kind === "SERVER_ID" && list.length > 0) {
          const pick = (v: string) =>
            set("SERVER_ID", v, {
              serverListId: known?.listId ?? undefined,
              serverName: list.find((s) => s.value === v)?.label,
            });
          return (
            <Field key={f.kind} data-invalid={Boolean(err) || undefined}>
              <FieldLabel htmlFor={id}>{labelOf(f)}</FieldLabel>
              {list.length > LONG_LIST ? (
                <SearchableSelect
                  id={id}
                  groups={[{ items: list }]}
                  value={value.fields.SERVER_ID ?? ""}
                  onValueChange={pick}
                  placeholder={t("server.choose")}
                  searchPlaceholder={t("server.search")}
                  texts={{ listLabel: labelOf(f), empty: () => t("server.none") }}
                  aria-invalid={Boolean(err) || undefined}
                  className="w-full"
                />
              ) : (
                <Select value={value.fields.SERVER_ID ?? ""} onValueChange={pick}>
                  <SelectTrigger id={id} aria-invalid={Boolean(err) || undefined} className="w-full">
                    <SelectValue placeholder={t("server.choose")} />
                  </SelectTrigger>
                  <SelectContent>
                    {list.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {err ? <FieldError>{err}</FieldError> : null}
            </Field>
          );
        }
        return (
          <Field key={f.kind} data-invalid={Boolean(err) || undefined}>
            <FieldLabel htmlFor={id}>{labelOf(f)}</FieldLabel>
            <Input
              id={id}
              dir={f.kind === "USERNAME" ? "auto" : "ltr"}
              type={
                f.kind === "EMAIL"
                  ? "email"
                  : f.kind === "PHONE"
                    ? "tel"
                    : f.kind === "PASSWORD"
                      ? "password"
                      : "text"
              }
              autoComplete={f.kind === "PASSWORD" ? "off" : undefined}
              inputMode={f.kind === "EMAIL" ? "email" : f.kind === "PHONE" ? "tel" : undefined}
              disabled={f.kind === "SERVER_ID" && loadingServers}
              placeholder={
                (f.kind === "SERVER_ID" && loadingServers ? t("server.loading") : undefined) ||
                f.placeholder ||
                (f.kind === "SERVER_ID" ? t("server.type", { name: labelOf(f) }) : undefined)
              }
              maxLength={f.kind === "PASSWORD" ? 128 : 64}
              value={value.fields[f.kind] ?? ""}
              onChange={(e) =>
                set(
                  f.kind,
                  f.kind === "SERVER_ID" ? latinDigits(e.target.value) : e.target.value,
                  f.kind === "SERVER_ID" ? { serverListId: undefined, serverName: undefined } : undefined,
                )
              }
              aria-invalid={Boolean(err) || undefined}
            />
            {/* No list to pick from (or it could not be loaded): never an empty box with no word on what goes in it */}
            {f.kind === "SERVER_ID" && !loadingServers ? (
              <FieldDescription>{t("server.typeHint")}</FieldDescription>
            ) : null}
            {err ? <FieldError>{err}</FieldError> : null}
          </Field>
        );
      })}
    </div>
  );
}
