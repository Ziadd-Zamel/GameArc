"use client";

import { useCallback, type ReactNode } from "react";
import { Button } from "@/components/ds/button";
import { CopyField, EmailField, NumberField, OrderIdField, PasswordField, ReadOnlyField, SearchField, TextareaField, TextField } from "@/components/ds/field";
import { CurrencyField, OtpField, QuantityStepper } from "@/components/ds/numeric";
import { PhoneField } from "@/components/ds/phone";
import { Autocomplete, Combobox, SearchableSelect } from "@/components/ds/picker";
import { GameIdField, type GameIdConfig, type LookupResult } from "@/components/ds/player-id";
import { Select, SelectOpenPreview } from "@/components/ds/select";
import { getInputsCopy } from "./inputs-copy";

/* Sample game configurations (review only). */
const PUBG: GameIdConfig = { charset: "numeric", pattern: /^\d{5,12}$/, maxLength: 12, lookup: true };
const MLBB: GameIdConfig = { charset: "numeric", pattern: /^\d{6,10}$/, maxLength: 10, lookup: true, server: { pattern: /^\d{4,5}$/, maxLength: 5 } };
const RIOT: GameIdConfig = { charset: "text", pattern: /^[^#\s]{3,16}#[A-Za-z0-9]{3,5}$/, maxLength: 22, lookup: false };

const DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];

function Sub({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="border-t border-[var(--divider)] pt-8 first:border-t-0 first:pt-0">
      <h3 className="t-h6 m-0">{title}</h3>
      {note ? <p className="t-body-sm m-0 mt-1 max-w-[70ch]">{note}</p> : null}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function S({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <span className="ds-state-tag">{name}</span>
      {children}
    </div>
  );
}

const grid2 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-8 md:grid-cols-2";
const grid3 = "grid grid-cols-[minmax(0,1fr)] items-start gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3";

export function InputsSection({ locale }: { locale: string }) {
  const c = getInputsCopy(locale);
  const s = c.s;
  const g = c.gameId;
  const lookup = useCallback(
    (id: string): Promise<LookupResult> =>
      new Promise((resolve) => setTimeout(() => resolve(id.endsWith("0000") ? { status: "notfound" } : id.endsWith("9999") ? { status: "unavailable" } : { status: "found", name: g.player }), 1100)),
    [g.player],
  );
  const shared = { verify: g.verify, checking: g.checking, found: g.found, notFound: g.notFound, unavailable: g.unavailable, retry: g.retry };
  const pubg = { ...shared, ...g.pubg };
  const mlbb = { ...shared, ...g.mlbb };
  const riot = { ...shared, ...g.riot };
  const emailTexts = { invalid: c.email.invalid, formatOk: c.email.formatOk };
  const phoneTexts = { incomplete: c.phone.incomplete, notMobile: c.phone.notMobile, dialLabel: c.phone.dialLabel };
  const pw = { show: c.password.show, hide: c.password.hide };
  const gameTexts = { empty: (q: string) => { const [a, b] = c.game.empty(q); return (<><strong>{a}</strong>{b}</>); }, listLabel: c.listLabel };
  const cityTexts = { empty: (q: string) => { const [a, b] = c.city.empty(q); return (<><strong>{a}</strong>{b}</>); }, listLabel: c.listLabel };
  const suggestEmail = useCallback((q: string) => {
    const at = q.indexOf("@");
    if (at < 1) return [];
    const local = q.slice(0, at);
    const dom = q.slice(at + 1).toLowerCase();
    return DOMAINS.filter((d) => d.startsWith(dom) && d !== dom).map((d) => `${local}@${d}`);
  }, []);
  const cur = { currency: c.currency.symbol, currencyPosition: locale === "en" ? ("before" as const) : ("after" as const), min: 50, max: 5000, texts: { range: c.currency.range } };

  return (
    <section id="inputs" aria-labelledby="inputs-h" className="kit-section ds-surface min-w-0 p-5 sm:p-7" data-tone="inset">
      <h2 id="inputs-h" className="t-h4 m-0 mb-8">{c.title}</h2>
      <div className="flex flex-col gap-10">
        {/* States */}
        <Sub title={c.sections.states}>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            <S name={s.empty}>
              <TextField label={c.name.label} placeholder={c.name.ph} helper={c.name.helper} />
            </S>
            <S name={s.hover}>
              <TextField label={c.name.label} placeholder={c.name.ph} helper={c.name.helper} force="hover" />
            </S>
            <S name={s.focus}>
              <TextField label={c.name.label} defaultValue="مريم" helper={c.name.helper} force="focus" />
            </S>
            <S name={s.filled}>
              <TextField label={c.name.label} defaultValue={c.name.value} helper={c.name.helper} />
            </S>
            <S name={s.formatOk}>
              <EmailField label={c.email.label} defaultValue={c.email.value} texts={emailTexts} />
            </S>
            <S name={s.verified}>
              <EmailField label={c.email.label} defaultValue={c.email.value} texts={emailTexts} verified={c.email.verified} />
            </S>
            <S name={s.invalid}>
              <EmailField label={c.email.label} defaultValue={c.email.bad} texts={emailTexts} />
            </S>
            <S name={s.disabled}>
              <TextField label={c.name.label} defaultValue={c.name.value} disabled />
            </S>
            <S name={s.readonly}>
              <ReadOnlyField label={c.readonly.label} value={c.readonly.value} helper={c.readonly.helper} />
            </S>
          </div>
        </Sub>

        {/* Sizes */}
        <Sub title={c.sections.sizes}>
          <div className="flex flex-col gap-6">
            {(["lg", "md", "sm"] as const).map((z) => (
              <S key={z} name={z === "lg" ? "44" : z === "md" ? "40" : "32"}>
                <div data-field-size={z === "lg" ? undefined : z} className="flex max-w-[560px] items-end gap-3">
                  <TextField className="flex-1" label={c.name.label} placeholder={c.name.ph} />
                  <Button size={z}>{c.continueBtn}</Button>
                </div>
              </S>
            ))}
          </div>
        </Sub>

        {/* Password */}
        <Sub title={c.sections.password}>
          <div className={grid2}>
            <S name={s.empty}>
              <PasswordField label={c.password.label} required helper={c.password.helper} labels={pw} autoComplete="new-password" />
            </S>
            <S name={s.hidden}>
              <PasswordField label={c.password.label} required helper={c.password.helper} labels={pw} defaultValue={c.password.value} autoComplete="new-password" />
            </S>
            <S name={s.visible}>
              <PasswordField label={c.password.label} required helper={c.password.helper} labels={pw} defaultValue={c.password.value} defaultVisible autoComplete="new-password" />
            </S>
            <S name={s.invalid}>
              <PasswordField label={c.password.label} required error={c.password.invalid} labels={pw} defaultValue="arc12" autoComplete="new-password" />
            </S>
          </div>
        </Sub>

        {/* Phone */}
        <Sub title={c.sections.phone}>
          <div className={grid2}>
            <S name={s.empty}>
              <PhoneField label={c.phone.label} optional={c.optional} helper={c.phone.helper} texts={phoneTexts} name="phone" />
            </S>
            <S name={s.invalid}>
              <PhoneField label={c.phone.label} optional={c.optional} texts={phoneTexts} defaultValue="0101234" error={c.phone.incomplete} />
            </S>
            <S name={s.pasted}>
              <PhoneField label={c.phone.label} optional={c.optional} helper={c.phone.pastedHelper} texts={phoneTexts} defaultValue="+20 101 234 5678" />
            </S>
            <S name={s.disabled}>
              <PhoneField label={c.phone.label} optional={c.optional} texts={phoneTexts} defaultValue="01012345678" disabled />
            </S>
          </div>
        </Sub>

        {/* Search */}
        <Sub title={c.sections.search}>
          <div className={grid2}>
            <S name={s.empty}>
              <SearchField label={c.search.label} placeholder={c.search.ph} clearLabel={c.search.clear} submitLabel={c.sizeBtn} />
            </S>
            <S name={s.entered}>
              <SearchField label={c.search.label} placeholder={c.search.ph} clearLabel={c.search.clear} submitLabel={c.sizeBtn} defaultValue={locale === "en" ? c.search.en : c.search.ar} />
            </S>
            <S name={s.mixed}>
              <SearchField label={c.search.label} placeholder={c.search.ph} clearLabel={c.search.clear} submitLabel={c.sizeBtn} defaultValue={c.search.mixed} />
            </S>
            <S name={s.loading}>
              <SearchField label={c.search.label} placeholder={c.search.ph} clearLabel={c.search.clear} submitLabel={c.sizeBtn} loadingLabel={c.search.loading} defaultValue={locale === "en" ? c.search.en : c.search.ar} loading force="focus" />
            </S>
          </div>
        </Sub>

        {/* Game IDs */}
        <Sub title={c.sections.gameId} note={c.sections.gameIdNote}>
          <div className={grid2}>
            <S name={s.live} className="md:col-span-2">
              <p className="t-body-sm m-0 mb-3">{g.liveNote}</p>
              <div className="max-w-[640px]">
                <GameIdField texts={pubg} config={PUBG} lookup={lookup} />
              </div>
            </S>
            <S name={s.invalid}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="5123" demo={{ state: "invalid" }} />
            </S>
            <S name={s.ready}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="0512345678" />
            </S>
            <S name={s.checking}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="0512345678" demo={{ state: "checking" }} />
            </S>
            <S name={s.found}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="0512345678" demo={{ state: "found", name: g.player }} />
            </S>
            <S name={s.notfound}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="5123450000" demo={{ state: "notfound" }} />
            </S>
            <S name={s.unavailable}>
              <GameIdField texts={pubg} config={PUBG} lookup={lookup} defaultValue="5123459999" demo={{ state: "unavailable" }} />
            </S>
            <S name={s.withServer}>
              <GameIdField texts={mlbb} config={MLBB} lookup={lookup} defaultValue="48213377" defaultServer="2051" />
            </S>
            <S name={s.noLookup}>
              <GameIdField texts={riot} config={RIOT} defaultValue="Mariam#EG1" />
            </S>
          </div>
        </Sub>

        {/* Numbers and codes */}
        <Sub title={c.sections.numbers}>
          <div className={grid3}>
            <NumberField label={c.number.label} helper={c.number.helper} min={100} max={10000} placeholder="500" texts={{ range: c.number.range }} />
            <S name={s.invalid}>
              <NumberField label={c.number.label} helper={c.number.helper} min={100} max={10000} defaultValue="25" texts={{ range: c.number.range }} />
            </S>
            <CurrencyField label={c.currency.label} helper={c.currency.helper} defaultValue="1250" {...cur} />
            <S name={s.invalid}>
              <CurrencyField label={c.currency.label} defaultValue="20" {...cur} />
            </S>
            <QuantityStepper label={c.quantity.label} helper={c.quantity.helper} texts={c.quantity} defaultValue={2} />
            <S name={s.disabled}>
              <QuantityStepper label={c.quantity.label} texts={c.quantity} defaultValue={1} disabled />
            </S>
            <OtpField label={c.otp.label} helper={c.otp.helper} defaultValue="4821" force />
            <S name={s.invalid}>
              <OtpField label={c.otp.label} defaultValue="482193" error={c.otp.invalid} />
            </S>
            <OrderIdField label={c.orderId.label} placeholder={c.orderId.ph} helper={c.orderId.helper} texts={{ invalid: c.orderId.invalid }} />
            <S name={s.invalid}>
              <OrderIdField label={c.orderId.label} defaultValue="GA-24A7" texts={{ invalid: c.orderId.invalid }} />
            </S>
          </div>
        </Sub>

        {/* Text, affixes, copy */}
        <Sub title={c.sections.text}>
          <div className={grid2}>
            <TextareaField label={c.textarea.label} optional={c.optional} placeholder={c.textarea.ph} helper={c.textarea.helper} maxLength={500} />
            <div className="flex flex-col gap-8">
              <TextField label={c.url.label} optional={c.optional} prefix="https://" valueDir="ltr" placeholder={c.url.ph} inputMode="url" autoCapitalize="off" spellCheck={false} />
              <TextField label={c.discount.label} suffix="%" valueDir="ltr" inputMode="numeric" defaultValue="15" helper={c.discount.helper} className="max-w-[220px]" />
            </div>
            <CopyField label={c.copy.label} value={c.copy.value} helper={c.copy.helper} texts={{ copy: c.copy.copy, copied: c.copy.copied }} />
          </div>
        </Sub>

        {/* Select */}
        <Sub title={c.sections.select}>
          <div className={grid2}>
            <div className="flex flex-col gap-8">
              <S name={s.closed}>
                <Select label={c.select.label} required placeholder={c.select.ph} groups={c.groups} helper={c.select.helper} />
              </S>
              <S name={s.focus}>
                <Select label={c.select.label} required placeholder={c.select.ph} groups={c.groups} helper={c.select.helper} force="focus" />
              </S>
              <S name={s.selected}>
                <Select label={c.select.label} required placeholder={c.select.ph} groups={c.groups} helper={c.select.helper} defaultValue="ps5" />
              </S>
              <S name={s.invalid}>
                <Select label={c.select.label} required placeholder={c.select.ph} groups={c.groups} error={c.select.error} />
              </S>
              <S name={s.disabled}>
                <Select label={c.select.label} placeholder={c.select.ph} groups={c.groups} defaultValue="ps5" disabled />
              </S>
            </div>
            <S name={s.open}>
              <SelectOpenPreview label={c.select.label} value={c.select.value} groups={c.groups} selected="ps5" active="steam" />
            </S>
          </div>
        </Sub>

        {/* Pickers */}
        <Sub title={c.sections.pickers}>
          <div className={grid3}>
            <S name={s.live}>
              <SearchableSelect label={c.game.label} placeholder={c.game.ph} searchPlaceholder={c.game.search} groups={c.games} texts={gameTexts} defaultValue="pubg" />
            </S>
            <S name={s.live}>
              <Combobox label={c.city.label} placeholder={c.city.ph} helper={c.city.helper} groups={c.cities} texts={cityTexts} />
            </S>
            <S name={s.live}>
              <Autocomplete label={c.autocomplete.label} helper={c.autocomplete.helper} placeholder={c.email.ph} suggest={suggestEmail} valueDir="ltr" inputType="email" texts={{ listLabel: c.listLabel }} />
            </S>
            <S name={s.results}>
              <SearchableSelect label={c.game.label} placeholder={c.game.ph} searchPlaceholder={c.game.search} groups={c.games} texts={gameTexts} defaultValue="ff" staticOpen defaultQuery={c.game.query} />
            </S>
            <S name={s.results}>
              <Combobox label={c.city.label} placeholder={c.city.ph} groups={c.cities} texts={cityTexts} staticOpen defaultQuery={c.city.query} />
            </S>
            <S name={s.results}>
              <Autocomplete label={c.autocomplete.label} placeholder={c.email.ph} suggest={suggestEmail} valueDir="ltr" inputType="email" defaultValue={c.autocomplete.partial} staticOpen texts={{ listLabel: c.listLabel }} />
            </S>
            <S name={s.noResults}>
              <SearchableSelect label={c.game.label} placeholder={c.game.ph} searchPlaceholder={c.game.search} groups={c.games} texts={gameTexts} staticOpen defaultQuery={c.game.noQuery} />
            </S>
          </div>
        </Sub>

              </div>
    </section>
  );
}
