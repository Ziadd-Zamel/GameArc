"use client";

import {
  AlertTriangle,
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gift,
  Globe,
  Headphones,
  Info,
  Loader2,
  Lock,
  Pencil,
  ShoppingCart,
  Wallet,
  Zap,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import {
  adminPlaceOrderService,
  serverListService,
  verifyPlayerService,
} from "@/lib/services/order.service";
import { callAction } from "@/lib/utils/call-action";
import { cn } from "@/lib/utils/cn";
import RegionFlag from "../../../../regions/_components/region-flag";
import PackageTile, {
  discountPct,
} from "../../../add-edit-products/[[...slugs]]/_components/packages/package-tile";
import { packageImage } from "../../../add-edit-products/[[...slugs]]/_components/packages/offer-utils";
import { DASHBOARD_PATH } from "@/config/routes";
import ServerPicker from "./server-picker";

type Bilingual = { en: string | null; ar: string | null };

/** A package as the store sells it in one zone */
type Offer = {
  pack: ProductPackage;
  price: number | null;
  compareAtPrice: number | null;
  units: number | null;
  inStock: boolean;
  bestValue: boolean;
};

/** The customer's product page, built from the saved product and packages, with buying turned off */
export default function StorePreview({
  product,
  tree,
}: {
  product: Product;
  tree: ProductPackagesTree;
}) {
  const t = useTranslations("StorePreview");
  const tCheckout = useTranslations("Products.checkout");
  const locale = useLocale();
  const ar = locale === "ar";
  const format = useFormatter();
  const pick = ({ en, ar: arText }: Bilingual) => (ar ? arText : en) ?? "";

  // The store only shows regions and packages that are on
  const regions = tree.productRegions.filter((r) => r.isActive);
  const zones = tree.zones.filter((z) => z.isActive);

  const [regionId, setRegionId] = useState(regions[0]?.id ?? null);
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? null);
  const [groupId, setGroupId] = useState<string | "all">("all");
  const [packageId, setPackageId] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const region = regions.find((r) => r.id === regionId) ?? null;
  const zone = zones.find((z) => z.id === zoneId) ?? null;
  const currency = zone?.currencyCode ?? null;
  const zoneName = zone ? (ar ? zone.nameAr : zone.nameEn) : "";
  const name = ar ? product.nameAr : product.nameEn;

  const money = (value: number) =>
    currency
      ? format.number(value, { style: "currency", currency })
      : format.number(value);

  // Each package with its price in the chosen zone
  const offers: Offer[] =
    !region || !zone
      ? []
      : region.packages
          .filter((pack) => pack.isActive)
          .map((pack) => {
            const zonePrice = pack.prices.find((p) => p.zoneId === zone.id);
            return {
              pack,
              price: zonePrice ? Number(zonePrice.price) : null,
              compareAtPrice: zonePrice?.compareAtPrice
                ? Number(zonePrice.compareAtPrice)
                : null,
              units: pack.units === null ? null : Number(pack.units),
              inStock: pack.bestOfferId !== null,
              bestValue: pack.bestValueZoneIds.includes(zone.id),
            };
          });

  // Packages not priced in this zone aren't sold there
  const sold = offers.filter((o) => o.price !== null);

  // The groups that have packages, in the product's order; ungrouped ones last
  const sections = (() => {
    const list = tree.groups
      .map((g) => ({
        id: g.id,
        title: ar ? g.nameAr : g.nameEn,
        items: sold.filter((o) => o.pack.groupId === g.id),
      }))
      .filter((s) => s.items.length > 0);
    const rest = sold.filter(
      (o) =>
        !o.pack.groupId || !tree.groups.some((g) => g.id === o.pack.groupId),
    );
    if (rest.length > 0)
      list.push({
        id: "none",
        title: list.length > 0 ? t("no_group") : "",
        items: rest,
      });
    return list;
  })();

  const shown =
    groupId === "all" ? sections : sections.filter((s) => s.id === groupId);
  const selected = sold.find((o) => o.pack.id === packageId) ?? null;

  // What the store would show wrong, for the admin
  const problems = [
    !product.isActive && t("problem_inactive"),
    zone &&
      region &&
      sold.length === 0 &&
      t("problem_no_price", { country: zoneName }),
    sold.some((o) => !o.inStock) &&
      t("problem_no_stock", { count: sold.filter((o) => !o.inStock).length }),
  ].filter(Boolean) as string[];

  const noteShown =
    pick({ en: product.noteEn, ar: product.noteAr }) &&
    (!product.noteEndsAt || new Date(product.noteEndsAt) > new Date());
  const regionNote = pick({
    en: product.regionNoteEn,
    ar: product.regionNoteAr,
  });
  const content = pick({ en: product.contentEn, ar: product.contentAr });
  const terms = pick({ en: product.termsEn, ar: product.termsAr });
  const fieldLabel = (f: ProductCheckoutField) =>
    pick({ en: f.labelEn, ar: f.labelAr }) || tCheckout(`kinds.${f.kind}`);
  const firstField = product.checkoutFields[0];
  const Chevron = ar ? ChevronLeft : ChevronRight;
  const KindIcon = product.kind === "TOPUP" ? Zap : Gift;
  const kindLabel = product.kind === "TOPUP" ? t("top_up") : t("gift_card");
  const off = selected
    ? discountPct(selected.price, selected.compareAtPrice)
    : null;
  const filledAccount = firstField ? fields[firstField.kind] : "";
  const router = useRouter();
  // Games whose provider has a server list get a dropdown; the list comes from the package's provider
  // (the chosen one, else the region's first), and the order is sent with that list's id
  const listPackageId = selected?.pack.id ?? sold[0]?.pack.id ?? null;
  const asksServer = product.checkoutFields.some((f) => f.kind === "SERVER_ID");
  const serverList = useQuery({
    queryKey: ["server-list", listPackageId],
    queryFn: async () =>
      await callAction(serverListService, { packageId: listPackageId! }),
    enabled: asksServer && Boolean(listPackageId),
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
  const servers = serverList.data?.servers ?? [];
  const serverListId = serverList.data?.listId ?? null;
  // A server picked from another provider's list means nothing to this one: it counts as not picked
  const [pickedFrom, setPickedFrom] = useState<string | null>(null);
  const stalePick = pickedFrom !== null && pickedFrom !== serverListId;
  const entered = (
    stalePick ? { ...fields, SERVER_ID: "" } : fields
  ) as Partial<Record<OrderFieldKind, string>>;
  const missingField = product.checkoutFields.some(
    (f) => f.required && !entered[f.kind]?.trim(),
  );

  // Staff can buy from here, for their own account, to test the whole order flow
  const placeOrder = useMutation({
    mutationFn: async () =>
      await callAction(adminPlaceOrderService, {
        packageId: selected!.pack.id,
        zoneId: zone!.id,
        fields: entered,
        ...(pickedFrom && !stalePick ? { serverListId: pickedFrom } : {}),
      }),
    onSuccess: (order) => {
      toast.success(t("order_placed", { number: order.number }));
      // Waiting for payment: straight to the Cashly page, as a customer would go
      if (order.paymentUrl) window.location.assign(order.paymentUrl);
      else router.push(`${DASHBOARD_PATH}/orders/${order.id}`);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  // The player ID check the store will run before buying
  const [playerCheck, setPlayerCheck] = useState<{
    valid: boolean | null;
    playerName: string | null;
    message: string | null;
  } | null>(null);
  const verifyPlayer = useMutation({
    mutationFn: async () =>
      await callAction(verifyPlayerService, {
        packageId: selected!.pack.id,
        fields: entered,
      }),
    onSuccess: setPlayerCheck,
    onError: (error: Error) => toast.error(error.message),
  });
  const canBuy = Boolean(
    selected &&
    selected.price !== null &&
    selected.inStock &&
    zone &&
    !missingField,
  );

  return (
    <div className="space-y-6">
      {/* ── Admin bar: what this page is, and where it stands ─────────── */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-default bg-surface-raised p-3 sm:p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-weakest text-brand-primary">
          <Eye className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-strong">{t("title")}</p>
          <p className="text-xs text-weaker">{t("bar")}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            product.isActive
              ? "bg-success-weakest text-success-strong"
              : "bg-warning-weakest text-warning-strong",
          )}
        >
          {product.isActive ? (
            <BadgeCheck className="size-3.5" />
          ) : (
            <EyeOff className="size-3.5" />
          )}
          {product.isActive ? t("live") : t("hidden")}
        </span>
        {zones.length > 0 && (
          <Select value={zoneId ?? undefined} onValueChange={setZoneId}>
            <SelectTrigger
              className="h-9 w-auto min-w-40"
              aria-label={t("zone")}
            >
              <SelectValue placeholder={t("zone")} />
            </SelectTrigger>
            <SelectContent>
              {zones.map((z) => (
                <SelectItem key={z.id} value={z.id}>
                  {ar ? z.nameAr : z.nameEn} · {z.currencyCode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button variant="outline" size="lg" asChild>
          <Link
            href={`${DASHBOARD_PATH}/products/add-edit-products/${product.id}`}
          >
            <Pencil className="size-4" />
            {t("edit")}
          </Link>
        </Button>
      </div>

      {problems.length > 0 && (
        <div className="flex gap-3 rounded-2xl border border-warning-weak bg-warning-weakest p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning-strong" />
          <div className="text-sm">
            <p className="font-bold text-strong">{t("missing_title")}</p>
            <p className="text-weak">{t("missing_hint")}</p>
            <ul className="mt-1 list-disc space-y-0.5 ps-5 text-weak">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ── The store page ───────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-3xl border border-border-default bg-surface-base">
        {/* Hero: banner, picture, name */}
        <section className="relative isolate bg-navy">
          <div className="relative h-56 w-full overflow-hidden bg-navy sm:h-72 lg:h-80">
            {product.bannerUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- our API's upload
              <img
                src={product.bannerUrl}
                alt={
                  pick({ en: product.imageAltEn, ar: product.imageAltAr }) ||
                  name
                }
                className="size-full object-cover"
              />
            ) : (
              <div className="size-full bg-gradient-to-br from-navy via-deep-blue to-royal" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent" />
          </div>

          <div className="relative -mt-28 px-4 pb-6 sm:-mt-32 sm:px-8">
            <nav className="mb-4 flex items-center gap-1.5 text-xs text-white/70">
              <span>{t("home")}</span>
              <Chevron className="size-3" />
              <span>
                {ar ? product.category.nameAr : product.category.nameEn}
              </span>
              <Chevron className="size-3" />
              <span className="font-semibold text-white">{name}</span>
            </nav>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              {product.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- our API's upload
                <img
                  src={product.imageUrl}
                  alt={name}
                  className="size-28 shrink-0 rounded-2xl border-4 border-surface-base object-cover shadow-xl sm:size-36"
                />
              )}
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {!product.tags.some(
                    (tag) => (ar ? tag.labelAr : tag.labelEn) === kindLabel,
                  ) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-navy">
                      <KindIcon className="size-3.5" />
                      {kindLabel}
                    </span>
                  )}
                  {product.tags.map((tag) => (
                    <span
                      key={tag.labelEn}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur"
                    >
                      {ar ? tag.labelAr : tag.labelEn}
                    </span>
                  ))}
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {name}
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                  {ar ? product.descriptionAr : product.descriptionEn}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Buying flow beside the order summary */}
        <div className="grid gap-6 px-4 pb-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* Region picker, only when there is a choice */}
            {regions.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {regions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRegionId(r.id);
                      setPackageId(null);
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
                      r.id === regionId
                        ? "border-brand-primary bg-brand-primary text-white"
                        : "border-border-default bg-surface-raised text-weak hover:border-brand-primary",
                    )}
                  >
                    <RegionFlag
                      region={r.region}
                      className="h-4 w-6 min-w-6 text-[8px]"
                    />
                    {ar ? r.region.nameAr : r.region.nameEn}
                  </button>
                ))}
              </div>
            )}

            {/* Notes above the packages */}
            {(regionNote || noteShown) && (
              <div className="space-y-3">
                {regionNote && (
                  <div className="flex gap-3 rounded-2xl border border-info-weak bg-info-weakest p-4 text-sm text-strong">
                    <Globe className="mt-0.5 size-5 shrink-0 text-info-strong" />
                    <p>{regionNote}</p>
                  </div>
                )}
                {noteShown && (
                  <div className="flex gap-3 rounded-2xl border border-warning-weak bg-warning-weakest p-4 text-sm text-strong">
                    <Info className="mt-0.5 size-5 shrink-0 text-warning-strong" />
                    <div>
                      <p>{pick({ en: product.noteEn, ar: product.noteAr })}</p>
                      {product.noteEndsAt && (
                        <p className="mt-1 text-xs text-weaker">
                          {t("note_until", {
                            date: format.dateTime(
                              new Date(product.noteEndsAt),
                              {
                                dateStyle: "medium",
                              },
                            ),
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: account details */}
            {product.checkoutFields.length > 0 && (
              <StepCard number={1} title={t("step_account")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {product.checkoutFields.map((f) => (
                    <div key={f.kind} className="space-y-1.5">
                      <label
                        htmlFor={`field-${f.kind}`}
                        className="text-sm font-semibold text-strong"
                      >
                        {fieldLabel(f)}
                        {f.required && <span className="text-error"> *</span>}
                      </label>
                      {f.kind === "SERVER_ID" && servers.length > 0 ? (
                        <ServerPicker
                          id={`field-${f.kind}`}
                          servers={servers}
                          value={entered.SERVER_ID ?? ""}
                          onChange={(value) => {
                            setFields((prev) => ({
                              ...prev,
                              SERVER_ID: value,
                            }));
                            setPickedFrom(serverListId);
                            setPlayerCheck(null);
                          }}
                        />
                      ) : (
                        <Input
                          id={`field-${f.kind}`}
                          dir="ltr"
                          inputMode={
                            f.kind === "PLAYER_ID" ||
                            f.kind === "SERVER_ID" ||
                            f.kind === "PHONE"
                              ? "numeric"
                              : undefined
                          }
                          placeholder={f.placeholder ?? ""}
                          value={fields[f.kind] ?? ""}
                          onChange={(e) => {
                            setFields((prev) => ({
                              ...prev,
                              [f.kind]: e.target.value,
                            }));
                            setPlayerCheck(null);
                          }}
                        />
                      )}
                      {f.kind === "SERVER_ID" && serverList.isFetching && (
                        <span className="text-xs text-weaker">
                          {t("server_loading")}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {product.kind === "TOPUP" &&
                  product.checkoutFields.some(
                    (f) => f.kind === "PLAYER_ID",
                  ) && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={
                          !selected ||
                          !fields.PLAYER_ID?.trim() ||
                          verifyPlayer.isPending
                        }
                        onClick={() => verifyPlayer.mutate()}
                      >
                        {verifyPlayer.isPending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <BadgeCheck className="size-4" />
                        )}
                        {t("check_player")}
                      </Button>
                      {!selected && (
                        <span className="text-xs text-weaker">
                          {t("check_player_pick")}
                        </span>
                      )}
                      {playerCheck && (
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            playerCheck.valid === true && "text-success",
                            playerCheck.valid === false && "text-error",
                            playerCheck.valid === null && "text-weaker",
                          )}
                        >
                          {playerCheck.valid === true
                            ? t("player_valid", {
                                name: playerCheck.playerName ?? "—",
                              })
                            : playerCheck.valid === false
                              ? t("player_invalid", {
                                  message: playerCheck.message ?? "",
                                })
                              : t("player_unknown")}
                        </span>
                      )}
                    </div>
                  )}
              </StepCard>
            )}

            {/* Step 2: packages */}
            <StepCard
              number={product.checkoutFields.length > 0 ? 2 : 1}
              title={t("step_package")}
            >
              {sold.length === 0 ? (
                <p className="rounded-xl bg-surface-neutral p-6 text-center text-sm text-weaker">
                  {region
                    ? t("not_sold", { country: zoneName })
                    : t("no_packages")}
                </p>
              ) : (
                <div className="space-y-5">
                  {sections.length > 1 && (
                    <div className="flex flex-wrap gap-2">
                      {[{ id: "all", title: t("all") }, ...sections].map(
                        (s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setGroupId(s.id)}
                            className={cn(
                              "rounded-full px-4 py-1.5 text-sm font-semibold transition",
                              groupId === s.id
                                ? "bg-navy text-white dark:bg-brand-primary"
                                : "bg-surface-neutral text-weak hover:text-strong",
                            )}
                          >
                            {s.title}
                          </button>
                        ),
                      )}
                    </div>
                  )}

                  {shown.map((section) => (
                    <div key={section.id} className="space-y-3">
                      {sections.length > 1 && section.title && (
                        <h3 className="flex items-center gap-2 text-sm font-bold text-strong">
                          <span className="h-4 w-1 rounded-full bg-brand-primary" />
                          {section.title}
                        </h3>
                      )}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {section.items.map((o) => {
                          const active = o.pack.id === packageId;
                          return (
                            <button
                              key={o.pack.id}
                              type="button"
                              disabled={!o.inStock}
                              aria-pressed={active}
                              onClick={() => setPackageId(o.pack.id)}
                              className={cn(
                                "relative rounded-xl text-start outline-none transition",
                                "focus-visible:ring-2 focus-visible:ring-brand-primary",
                                active
                                  ? "ring-2 ring-brand-primary ring-offset-2 ring-offset-surface-base"
                                  : "hover:-translate-y-0.5 hover:shadow-lg",
                                !o.inStock && "cursor-not-allowed opacity-50",
                              )}
                            >
                              <PackageTile
                                name={ar ? o.pack.nameAr : o.pack.nameEn}
                                bonus={pick({
                                  en: o.pack.bonusEn,
                                  ar: o.pack.bonusAr,
                                })}
                                imageUrl={packageImage(
                                  o.pack,
                                  tree.groups,
                                  region!,
                                  product.imageUrl,
                                )}
                                badge={o.pack.badge}
                                bestValue={o.bestValue}
                                price={o.price}
                                compareAtPrice={o.compareAtPrice}
                                currency={currency}
                                units={o.units}
                              />
                              {active && (
                                <span className="absolute -end-2 -top-2 z-20 flex size-6 items-center justify-center rounded-full bg-brand-primary text-white shadow">
                                  <Check className="size-4" />
                                </span>
                              )}
                              {!o.inStock && (
                                <span className="absolute inset-x-3 bottom-3 rounded-full bg-strong/80 py-1 text-center text-[11px] font-bold text-white">
                                  {t("out_of_stock")}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </StepCard>
          </div>

          {/* Order summary, sticky beside the packages */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-raised shadow-sm">
              <div className="flex items-center gap-3 border-b border-border-default p-4">
                {product.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- our API's upload
                  <img
                    src={product.imageUrl}
                    alt=""
                    className="size-12 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-weaker">
                    {t("summary")}
                  </p>
                  <p className="truncate font-bold text-strong">{name}</p>
                </div>
              </div>

              <dl className="space-y-3 p-4 text-sm">
                {region && (
                  <Row label={t("region")}>
                    <span className="inline-flex items-center gap-2">
                      <RegionFlag
                        region={region.region}
                        className="h-4 w-6 min-w-6 text-[8px]"
                      />
                      {ar ? region.region.nameAr : region.region.nameEn}
                    </span>
                  </Row>
                )}
                {firstField && (
                  <Row label={fieldLabel(firstField)}>
                    <span dir="ltr" className="tabular-nums">
                      {filledAccount || "—"}
                    </span>
                  </Row>
                )}
                <Row label={t("package")}>
                  {selected ? (
                    <span className="text-end">
                      {ar ? selected.pack.nameAr : selected.pack.nameEn}
                      {pick({
                        en: selected.pack.bonusEn,
                        ar: selected.pack.bonusAr,
                      }) && (
                        <span className="block text-xs font-semibold text-success">
                          {pick({
                            en: selected.pack.bonusEn,
                            ar: selected.pack.bonusAr,
                          })}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-weaker">{t("pick_package")}</span>
                  )}
                </Row>
              </dl>

              <div className="space-y-3 border-t border-border-default p-4">
                <div className="flex items-end justify-between gap-3">
                  <span className="text-sm font-semibold text-weak">
                    {t("total")}
                  </span>
                  <div className="text-end" dir="ltr">
                    {selected?.price != null ? (
                      <>
                        {off !== null && (
                          <p className="text-xs text-weaker line-through">
                            {money(selected.compareAtPrice!)}
                          </p>
                        )}
                        <p className="text-2xl font-extrabold tabular-nums text-strong">
                          {money(selected.price)}
                        </p>
                      </>
                    ) : (
                      <p className="text-2xl font-extrabold text-weakest">—</p>
                    )}
                  </div>
                </div>
                {off !== null && selected && (
                  <p className="rounded-lg bg-success-weakest px-3 py-1.5 text-center text-xs font-semibold text-success-strong">
                    {t("you_save", {
                      amount: money(selected.compareAtPrice! - selected.price!),
                    })}
                  </p>
                )}
                <Button
                  className="w-full"
                  disabled={!canBuy || placeOrder.isPending}
                  onClick={() => placeOrder.mutate()}
                >
                  {placeOrder.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <ShoppingCart className="size-5" />
                  )}
                  {t("buy_admin")}
                </Button>
                <p className="flex items-start justify-center gap-1.5 text-center text-xs text-weaker">
                  <Lock className="mt-0.5 size-3 shrink-0" />
                  {missingField ? t("fill_required") : t("admin_order_note")}
                </p>
              </div>

              <ul className="space-y-2.5 border-t border-border-default bg-surface-neutral p-4 text-xs text-weak">
                <Trust icon={Zap}>{t("trust_id")}</Trust>
                {currency && (
                  <Trust icon={Wallet}>
                    {t("trust_currency", { currency })}
                  </Trust>
                )}
                <Trust icon={Headphones}>{t("trust_support")}</Trust>
              </ul>
            </div>
          </aside>
        </div>

        {/* Below the fold: about, steps, FAQ, terms */}
        <div className="space-y-10 border-t border-border-default bg-surface-raised px-4 py-10 sm:px-8">
          {product.steps.length > 0 && (
            <section className="space-y-5">
              <SectionTitle>{t("how_to")}</SectionTitle>
              <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {product.steps.map((step, i) => (
                  <li
                    key={step.textEn}
                    className="relative rounded-2xl border border-border-default bg-surface-base p-5"
                  >
                    <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-brand-primary text-sm font-extrabold text-white">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-weak">
                      {ar ? step.textAr : step.textEn}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {content && (
            <section className="space-y-4">
              <SectionTitle>{t("about", { name })}</SectionTitle>
              <div className="max-w-3xl space-y-3 text-sm leading-7 text-weak sm:text-base">
                {content.split(/\n{2,}/).map((para) => (
                  <p key={para.slice(0, 40)} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          )}

          {product.faqs.length > 0 && (
            <section className="space-y-4">
              <SectionTitle>{t("faq")}</SectionTitle>
              <Accordion
                type="single"
                collapsible
                className="max-w-3xl divide-y divide-border-default rounded-2xl border border-border-default bg-surface-base px-5"
              >
                {product.faqs.map((faq, i) => (
                  <AccordionItem
                    key={faq.questionEn}
                    value={`faq-${i}`}
                    className="border-0"
                  >
                    <AccordionTrigger className="text-start text-sm font-bold text-strong hover:no-underline sm:text-base">
                      {ar ? faq.questionAr : faq.questionEn}
                    </AccordionTrigger>
                    <AccordionContent className="whitespace-pre-line text-sm leading-relaxed text-weak">
                      {ar ? faq.answerAr : faq.answerEn}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}

          {terms && (
            <section className="space-y-4">
              <SectionTitle>{t("terms")}</SectionTitle>
              <div className="max-w-3xl whitespace-pre-line rounded-2xl border border-border-default bg-surface-base p-5 text-sm leading-relaxed text-weak">
                {terms}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function StepCard({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border-default bg-surface-raised p-4 sm:p-5">
      <h2 className="mb-4 flex items-center gap-3 text-base font-bold text-strong">
        <span className="flex size-8 items-center justify-center rounded-full bg-navy text-sm font-extrabold text-lime dark:bg-brand-primary dark:text-white">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-extrabold text-strong">
      <span className="h-1 w-6 rounded-full bg-brand-primary" />
      {children}
    </h2>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-weaker">{label}</dt>
      <dd className="min-w-0 text-end font-semibold text-strong">{children}</dd>
    </div>
  );
}

function Trust({
  icon: Icon,
  children,
}: {
  icon: typeof Zap;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand-primary" />
      {children}
    </li>
  );
}
