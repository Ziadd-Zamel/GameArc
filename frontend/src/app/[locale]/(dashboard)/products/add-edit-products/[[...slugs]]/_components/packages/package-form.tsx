"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2, X } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DeleteConfirmAlert } from "@/components/shared/dialogs/delete-confirm-alert";
import { ImageUploader } from "@/components/shared/form/image-uploader";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  BONUS_LIMIT,
  NONE,
  PACKAGE_BADGES,
  type PackageFields,
  priceAfter,
  priceWithMargin,
  toAmount,
  usePackageSchema,
} from "@/lib/schemas/product-package.schema";
import { cn } from "@/lib/utils/cn";
import { uploadProductImage } from "../../../../_hooks/use-product";
import { usePackageActions } from "../../../../_hooks/use-product-packages";
import OfferPicker from "./offer-picker";
import OfferRow from "./offer-row";
import { bestOffer, profitOf } from "./offer-utils";

type PackageFormProps = {
  productId: string;
  link: ProductRegionItem;
  zones: PackageZone[];
  groups: PackageGroup[];
  kind: ProductKind;
  /** Empty = a new package */
  pack?: ProductPackage;
  /** After a save: the package's id (a new one gets its id here) */
  onSaved: (id: string) => void;
  onDeleted: () => void;
  onCancel: () => void;
  disabled?: boolean;
};

/** A typed amount as a number, or null when empty */
const amountOrNull = (v: string) => (v.trim() ? toAmount(v.trim()) : null);
const round2 = (n: number) => Math.round(n * 100) / 100;

/** A saved price as the form shows it: the price before the discount, and the discount */
function priceFields(p?: PackageZonePrice): Omit<PackageFields["prices"][number], "zoneId"> {
  if (!p) return { price: "", discountType: NONE, discountValue: "", autoMarginPct: "" };
  const autoMarginPct = p.autoMarginPct === null ? "" : String(Number(p.autoMarginPct));
  const price = Number(p.price);
  const was = p.compareAtPrice === null ? null : Number(p.compareAtPrice);
  if (was === null || was <= price)
    return { price: String(price), discountType: NONE, discountValue: "", autoMarginPct };
  return {
    price: String(was),
    discountType: p.discountType ?? "FIXED",
    discountValue: String(p.discountValue === null ? round2(was - price) : Number(p.discountValue)),
    autoMarginPct,
  };
}

/** What the customer pays in a zone; null until the price and its discount make sense */
function finalPrice(p?: PackageFields["prices"][number]) {
  const normal = amountOrNull(p?.price ?? "");
  if (!p || normal === null || Number.isNaN(normal)) return null;
  if (p.discountType === NONE) return { price: normal, was: null };
  const value = amountOrNull(p.discountValue);
  if (!value) return { price: normal, was: null };
  const price = priceAfter(normal, p.discountType, value);
  return price > 0 && price < normal ? { price, was: normal } : null;
}

/** "300 + 25 UC" → [300, 25]; "660 UC" → [660, null] */
function unitsFrom(name: string): [string, string] {
  const num = (s: string) => String(Number(s.replace(/,/g, "")));
  const plus = name.match(/(\d[\d,]*)\s*\+\s*(\d[\d,]*)/);
  if (plus) return [num(plus[1]), num(plus[2])];
  const first = name.match(/\d[\d,]*/);
  return [first ? num(first[0]) : "", ""];
}

/** Every detail of one package, on the page beside the list */
export default function PackageForm({
  productId,
  link,
  zones,
  groups,
  kind,
  pack,
  onSaved,
  onDeleted,
  onCancel,
  disabled,
}: PackageFormProps) {
  const t = useTranslations("Packages");
  const locale = useLocale();
  const format = useFormatter();
  const { create, update, remove } = usePackageActions();
  const isPending = create.isPending || update.isPending;
  const steam = kind === "STEAM_GAME";

  // Zones to price: every active zone, plus any the package already has a price in
  const priced = new Map(pack?.prices.map((p) => [p.zoneId, p]));
  const shownZones = zones.filter((z) => z.isActive || priced.has(z.id));

  // The linked items' details (the form keeps only their ids)
  const [offers, setOffers] = useState<PackageOffer[]>(pack?.offers ?? []);

  // units holds the total; the form shows what is bought and the free part apart
  const bonus = pack?.bonusUnits ? Number(pack.bonusUnits) : 0;
  const base = pack?.units ? round2(Number(pack.units) - bonus) : null;

  const schema = usePackageSchema();
  const form = useForm<PackageFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      groupId: pack?.groupId ?? NONE,
      badge: pack?.badge ?? NONE,
      image: pack?.imagePath && pack.imageUrl ? { path: pack.imagePath, url: pack.imageUrl } : null,
      units: base ? String(base) : "",
      bonusUnits: bonus ? String(bonus) : "",
      bonusEn: pack?.bonusEn ?? "",
      bonusAr: pack?.bonusAr ?? "",
      nameEn: pack?.nameEn ?? "",
      nameAr: pack?.nameAr ?? "",
      isActive: pack?.isActive ?? true,
      double: (pack?.deliverTimes ?? 1) > 1,
      prices: shownZones.map((z) => ({ zoneId: z.id, ...priceFields(priced.get(z.id)) })),
      offerIds: pack?.offers.map((o) => o.id) ?? [],
    },
  });
  const [prices, offerIds, units, bonusUnits, nameEn, double] = useWatch({
    control: form.control,
    name: ["prices", "offerIds", "units", "bonusUnits", "nameEn", "double"],
  });

  const linked = offerIds
    .map((id) => offers.find((o) => o.id === id))
    .filter((o): o is PackageOffer => Boolean(o));
  const best = bestOffer(linked);
  // A double is bought twice
  const times = double ? 2 : 1;
  const costUsd = best?.priceUsd != null ? best.priceUsd * times : null;

  const baseNum = Number(units.replace(",", "."));
  const bonusNum = Number(bonusUnits.replace(",", "."));
  const total =
    units.trim() && !Number.isNaN(baseNum)
      ? round2(baseNum + (bonusUnits.trim() && !Number.isNaN(bonusNum) ? bonusNum : 0))
      : null;

  function linkOffer(offer: PackageOffer) {
    setOffers((list) => (list.some((o) => o.id === offer.id) ? list : [...list, offer]));
    form.setValue("offerIds", [...form.getValues("offerIds"), offer.id], {
      shouldDirty: true,
    });
    // An empty package takes its name and units from the first item linked
    const v = form.getValues();
    const [u, b] = unitsFrom(offer.name);
    if (!v.nameEn.trim()) form.setValue("nameEn", offer.name);
    if (!v.nameAr.trim()) form.setValue("nameAr", offer.name);
    if (!v.units.trim() && u) {
      form.setValue("units", u);
      if (b && !v.bonusUnits.trim()) form.setValue("bonusUnits", b);
    }
  }

  function unlinkOffer(id: string) {
    form.setValue(
      "offerIds",
      form.getValues("offerIds").filter((o) => o !== id),
      { shouldDirty: true },
    );
  }

  function onSubmit(values: PackageFields) {
    const unitsNum = amountOrNull(values.units);
    const bonusN = unitsNum === null ? null : amountOrNull(values.bonusUnits);
    const data = {
      groupId: values.groupId === NONE ? null : values.groupId,
      badge: values.badge === NONE ? null : values.badge,
      imagePath: values.image?.path ?? null,
      units: unitsNum === null ? null : round2(unitsNum + (bonusN ?? 0)),
      bonusUnits: bonusN,
      // A bonus with no line of its own gets a short one
      bonusEn: values.bonusEn || (bonusN ? `+${bonusN} bonus` : ""),
      bonusAr: values.bonusAr || (bonusN ? `+${bonusN} مجاناً` : ""),
      nameEn: values.nameEn,
      nameAr: values.nameAr,
      isActive: values.isActive,
      deliverTimes: values.double ? 2 : 1,
      // A zone without a price doesn't sell the package
      prices: values.prices
        .filter((p) => p.price !== "")
        .map((p) => {
          const normal = toAmount(p.price);
          const autoMarginPct = steam ? amountOrNull(p.autoMarginPct) : null;
          if (p.discountType === NONE)
            return {
              zoneId: p.zoneId,
              price: normal,
              compareAtPrice: null,
              discountType: null,
              discountValue: null,
              autoMarginPct,
            };
          const value = toAmount(p.discountValue);
          return {
            zoneId: p.zoneId,
            price: priceAfter(normal, p.discountType, value),
            compareAtPrice: normal,
            discountType: p.discountType,
            discountValue: value,
            autoMarginPct,
          };
        }),
      offerIds: values.offerIds,
    };
    if (pack) {
      update.mutate({ productId, packageId: pack.id, ...data }, { onSuccess: () => onSaved(pack.id) });
    } else {
      create.mutate(
        { productId, linkId: link.id, ...data },
        { onSuccess: (res) => onSaved((res as { id: string }).id) },
      );
    }
  }

  const money = (value: number, currency: string) => format.number(value, { style: "currency", currency });
  const field = (label: string, children: React.ReactNode) => (
    <FormItem className="w-full">
      <FormLabel>{label}</FormLabel>
      {children}
      <div className="min-h-5">
        <FormMessage />
      </div>
    </FormItem>
  );

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.stopPropagation();
          void form.handleSubmit(onSubmit)(e);
        }}
        className="space-y-4"
      >
        <fieldset disabled={disabled || isPending} className="space-y-4">
          {/* The package */}
          <SectionCard title={pack ? t("edit_package") : t("new_package")}>
            <div className="flex flex-col gap-4 md:flex-row">
              <FormField
                control={form.control}
                name="image"
                render={({ field: f }) => (
                  <FormItem className="shrink-0">
                    <FormLabel>{t("package_image")}</FormLabel>
                    <ImageUploader
                      value={f.value}
                      onChange={f.onChange}
                      upload={uploadProductImage}
                      alt={nameEn}
                      aspect="aspect-square"
                      disabled={disabled}
                      className="w-36"
                    />
                    <p className="w-36 text-xs leading-5 text-weaker">{t("package_image_fallback")}</p>
                  </FormItem>
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="grid gap-x-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="nameEn"
                    render={({ field: f }) =>
                      field(
                        t("name_en"),
                        <FormControl>
                          <Input
                            {...f}
                            dir="ltr"
                            placeholder="5549 + 200 UC"
                            inputSize="dashboard"
                            radius="sm"
                          />
                        </FormControl>,
                      )
                    }
                  />
                  <FormField
                    control={form.control}
                    name="nameAr"
                    render={({ field: f }) =>
                      field(
                        t("name_ar"),
                        <FormControl>
                          <Input
                            {...f}
                            dir="rtl"
                            placeholder="5549 + 200 شدة"
                            inputSize="dashboard"
                            radius="sm"
                          />
                        </FormControl>,
                      )
                    }
                  />
                  <FormField
                    control={form.control}
                    name="groupId"
                    render={({ field: f }) =>
                      field(
                        t("group"),
                        <Select value={f.value} onValueChange={f.onChange}>
                          <FormControl>
                            <SelectTrigger size="dashboard" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={NONE}>{t("no_group")}</SelectItem>
                            {groups.map((g) => (
                              <SelectItem key={g.id} value={g.id}>
                                {locale === "ar" ? g.nameAr : g.nameEn}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>,
                      )
                    }
                  />
                  <FormField
                    control={form.control}
                    name="badge"
                    render={({ field: f }) =>
                      field(
                        t("badge"),
                        <Select value={f.value} onValueChange={f.onChange}>
                          <FormControl>
                            <SelectTrigger size="dashboard" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={NONE}>{t("no_badge")}</SelectItem>
                            {PACKAGE_BADGES.map((b) => (
                              <SelectItem key={b} value={b}>
                                {t(`badges.${b}`)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>,
                      )
                    }
                  />
                </div>
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field: f }) => (
                    <FormItem className="flex items-center justify-between gap-4 rounded-xl border border-border-default p-3">
                      <div>
                        <FormLabel className="text-sm font-semibold text-strong">
                          {t("package_active")}
                        </FormLabel>
                        <p className="text-xs text-weaker">{t("package_active_hint")}</p>
                      </div>
                      <FormControl>
                        <Switch checked={f.value} onCheckedChange={f.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </SectionCard>

          {/* What the customer gets */}
          {steam ? null : (
            <SectionCard title={t("amount")}>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="units"
                  render={({ field: f }) =>
                    field(
                      t("base_units"),
                      <FormControl>
                        <Input
                          {...f}
                          dir="ltr"
                          inputMode="decimal"
                          placeholder="5549"
                          inputSize="dashboard"
                          radius="sm"
                        />
                      </FormControl>,
                    )
                  }
                />
                <FormField
                  control={form.control}
                  name="bonusUnits"
                  render={({ field: f }) =>
                    field(
                      t("bonus_units"),
                      <FormControl>
                        <Input
                          {...f}
                          dir="ltr"
                          inputMode="decimal"
                          placeholder="200"
                          inputSize="dashboard"
                          radius="sm"
                        />
                      </FormControl>,
                    )
                  }
                />
                <FormField
                  control={form.control}
                  name="bonusEn"
                  render={({ field: f }) =>
                    field(
                      t("bonus_en"),
                      <FormControl>
                        <Input
                          {...f}
                          dir="ltr"
                          maxLength={BONUS_LIMIT}
                          placeholder={bonusUnits.trim() ? `+${bonusUnits.trim()} bonus` : ""}
                          inputSize="dashboard"
                          radius="sm"
                        />
                      </FormControl>,
                    )
                  }
                />
                <FormField
                  control={form.control}
                  name="bonusAr"
                  render={({ field: f }) =>
                    field(
                      t("bonus_ar"),
                      <FormControl>
                        <Input
                          {...f}
                          dir="rtl"
                          maxLength={BONUS_LIMIT}
                          placeholder={bonusUnits.trim() ? `+${bonusUnits.trim()} مجاناً` : ""}
                          inputSize="dashboard"
                          radius="sm"
                        />
                      </FormControl>,
                    )
                  }
                />
              </div>
              <p className="rounded-lg bg-surface-neutral px-3 py-2 text-sm text-weak">
                {total !== null ? (
                  <>
                    {t("customer_gets")}{" "}
                    <span dir="ltr" className="font-semibold text-strong">
                      {bonusUnits.trim() && !Number.isNaN(bonusNum)
                        ? `${format.number(baseNum)} + ${format.number(bonusNum)} = ${format.number(total)}`
                        : format.number(total)}
                      {double ? ` × 2 = ${format.number(round2(total * 2))}` : null}
                    </span>
                  </>
                ) : (
                  t("units_hint")
                )}
              </p>
              {kind === "TOPUP" ? (
                <FormField
                  control={form.control}
                  name="double"
                  render={({ field: f }) => (
                    <FormItem className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-border-default p-3">
                      <div>
                        <FormLabel className="text-sm font-semibold text-strong">{t("double")}</FormLabel>
                        <p className="text-xs leading-5 text-weaker">{t("double_hint")}</p>
                      </div>
                      <FormControl>
                        <Switch checked={f.value} onCheckedChange={f.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              ) : null}
            </SectionCard>
          )}

          {/* Prices */}
          <SectionCard title={t("prices")}>
            {shownZones.length === 0 ? (
              <p className="text-sm text-weaker">{t("no_zones")}</p>
            ) : (
              <div className="space-y-3">
                {shownZones.map((z, i) => {
                  const pays = finalPrice(prices[i]);
                  const calc = profitOf(pays?.price ?? null, costUsd, z.rate);
                  const discountType = prices[i]?.discountType ?? NONE;
                  const auto = steam && Boolean(prices[i]?.autoMarginPct.trim());
                  return (
                    <div
                      key={z.id}
                      className="grid items-start gap-x-4 rounded-xl border border-border-default p-3 sm:grid-cols-3"
                    >
                      {steam ? (
                        <FormField
                          control={form.control}
                          name={`prices.${i}.autoMarginPct`}
                          render={({ field: f }) => (
                            <FormItem className="mb-3 w-full sm:col-span-3">
                              <FormLabel>{t("auto_margin")}</FormLabel>
                              <FormControl>
                                <Input
                                  {...f}
                                  onChange={(e) => {
                                    f.onChange(e);
                                    const pct = amountOrNull(e.target.value);
                                    if (pct !== null && pct <= 90 && costUsd !== null && z.rate !== null)
                                      form.setValue(
                                        `prices.${i}.price`,
                                        String(priceWithMargin(costUsd * z.rate, pct)),
                                        { shouldDirty: true },
                                      );
                                  }}
                                  dir="ltr"
                                  inputMode="decimal"
                                  placeholder="15"
                                  inputSize="dashboard"
                                  radius="sm"
                                  className="sm:max-w-40"
                                />
                              </FormControl>
                              <p className="text-xs leading-5 text-weaker">{t("auto_margin_hint")}</p>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      ) : null}
                      <FormField
                        control={form.control}
                        name={`prices.${i}.price`}
                        render={({ field: f }) =>
                          field(
                            `${t("price")} (${z.currencyCode})`,
                            <FormControl>
                              <Input
                                {...f}
                                readOnly={auto}
                                dir="ltr"
                                inputMode="decimal"
                                placeholder="0.00"
                                inputSize="dashboard"
                                radius="sm"
                              />
                            </FormControl>,
                          )
                        }
                      />
                      <div className="flex items-start gap-2">
                        <FormField
                          control={form.control}
                          name={`prices.${i}.discountType`}
                          render={({ field: f }) =>
                            field(
                              t("discount"),
                              <Select value={f.value} onValueChange={f.onChange}>
                                <FormControl>
                                  <SelectTrigger size="dashboard">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value={NONE}>{t("discount_none")}</SelectItem>
                                  <SelectItem value="PERCENT">{t("discount_percent")}</SelectItem>
                                  <SelectItem value="FIXED">
                                    {t("discount_fixed", { currency: z.currencyCode })}
                                  </SelectItem>
                                </SelectContent>
                              </Select>,
                            )
                          }
                        />
                        {discountType !== NONE ? (
                          <FormField
                            control={form.control}
                            name={`prices.${i}.discountValue`}
                            render={({ field: f }) =>
                              field(
                                discountType === "PERCENT" ? "%" : z.currencyCode,
                                <FormControl>
                                  <Input
                                    {...f}
                                    dir="ltr"
                                    inputMode="decimal"
                                    placeholder="0"
                                    aria-label={t("discount_value")}
                                    inputSize="dashboard"
                                    radius="sm"
                                  />
                                </FormControl>,
                              )
                            }
                          />
                        ) : null}
                      </div>
                      <div className="space-y-1 pt-1 text-sm">
                        <p className="text-weak">{locale === "ar" ? z.nameAr : z.nameEn}</p>
                        {pays?.was ? (
                          <p className="font-semibold text-strong">
                            {t("customer_pays")}{" "}
                            <span dir="ltr" className="tabular-nums">
                              {money(pays.price, z.currencyCode)}
                            </span>{" "}
                            <s dir="ltr" className="text-xs font-normal tabular-nums text-weaker">
                              {money(pays.was, z.currencyCode)}
                            </s>
                          </p>
                        ) : null}
                        {calc ? (
                          <>
                            <p className="text-weaker">
                              {t(double ? "cost_double" : "cost")}{" "}
                              <span dir="ltr" className="tabular-nums">
                                {money(calc.cost, z.currencyCode)}
                              </span>
                            </p>
                            <p
                              className={cn("font-semibold", calc.profit < 0 ? "text-error" : "text-success")}
                            >
                              {calc.profit < 0 ? t("loss") : t("profit")}{" "}
                              <span dir="ltr" className="tabular-nums">
                                {money(calc.profit, z.currencyCode)}
                                {calc.marginPct !== null && ` (${calc.marginPct}%)`}
                              </span>
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-weaker">
                            {z.rate === null ? t("no_rate", { currency: z.currencyCode }) : t("no_cost")}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* Who delivers it */}
          <SectionCard title={t("providers")}>
            <div className="space-y-4">
              <p className="text-xs leading-5 text-weaker">{t("providers_hint")}</p>
              {linked.length === 0 ? (
                <p className="rounded-xl border border-dashed border-warning p-3 text-sm text-warning">
                  {t("no_providers_linked")}
                </p>
              ) : (
                <div className="space-y-2">
                  {linked.map((o) => (
                    <OfferRow
                      key={o.id}
                      offer={o}
                      best={o.id === best?.id}
                      zones={shownZones}
                      action={
                        <Button
                          type="button"
                          size="icon-md"
                          variant="ghost"
                          className="shrink-0 rounded-lg text-error"
                          aria-label={t("unlink")}
                          onClick={() => unlinkOffer(o.id)}
                        >
                          <X className="size-4" />
                        </Button>
                      }
                    />
                  ))}
                  {!best && <p className="text-xs font-medium text-error">{t("none_in_stock")}</p>}
                </div>
              )}
              {!disabled && (
                <OfferPicker
                  productId={productId}
                  regionCode={link.region.code}
                  initialSearch={pack?.nameEn ?? ""}
                  linkedIds={offerIds}
                  zones={shownZones}
                  onLink={linkOffer}
                />
              )}
            </div>
          </SectionCard>
        </fieldset>

        {/* Save bar */}
        {!disabled && (
          <div className="sticky bottom-0 z-10 flex items-center gap-2 rounded-2xl border border-border-default bg-surface-raised p-3 shadow-lg">
            {pack && (
              <DeleteConfirmAlert
                title={t("delete_package_title")}
                description={t("delete_package_description", {
                  name: locale === "ar" ? pack.nameAr : pack.nameEn,
                })}
                confirmLabel={t("delete")}
                cancelLabel={t("cancel")}
                isPending={remove.isPending}
                onConfirm={() => remove.mutate({ productId, packageId: pack.id }, { onSuccess: onDeleted })}
              >
                <Button type="button" variant="ghost" size="md" className="rounded-lg text-error">
                  <Trash2 className="size-4" />
                  {t("delete")}
                </Button>
              </DeleteConfirmAlert>
            )}
            <div className="ms-auto flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="md"
                className="rounded-lg"
                disabled={isPending}
                onClick={() => (pack ? form.reset() : onCancel())}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" size="md" className="rounded-lg" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {t("save")}
              </Button>
            </div>
          </div>
        )}
      </form>
    </Form>
  );
}
