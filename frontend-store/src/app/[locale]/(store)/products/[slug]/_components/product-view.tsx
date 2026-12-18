"use client";

import * as React from "react";
import Image from "next/image";
import { InfoIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount } from "@/components/features/catalogue/price";
import { ProductCard } from "@/components/features/catalogue/product-card";
import type { CatalogueProduct, Region } from "@/components/features/types";
import { ProductInfo } from "@/components/features/product/content";
import { PackageOptions } from "@/components/features/product/package-options";
import { HeroBackdrop, ProductChips } from "@/components/features/product/product-header";
import { QuantityStepper } from "@/components/features/product/quantity-stepper";
import { Alert } from "@/components/ui/alert";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { saveDraft } from "@/lib/purchase/draft";

import { AccountFields, checkAccount, type AccountValues } from "./account-fields";
import type { ProductView as View } from "./to-product-view";

/*
 * The product page (approved layout D): the banner as the page's backdrop; beside it the artwork with the order summary
 * (sticky on wide screens), and the purchase steps: 1 account details (when the product asks for any), 2 package (by
 * region and group), 3 quantity. On phones everything runs in one column and a buy bar stays at the bottom.
 * Buying saves the choice for /checkout (lib/purchase/draft); the server prices the order there.
 * Below: about / how to / FAQ tabs and similar products.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";

function StepHead({ n, title }: { n: number; title: string }) {
  const t = useTranslations("Store.product");
  return (
    <div className="mb-3.5 flex items-center gap-2.5">
      <span
        aria-hidden
        className="grid size-7 flex-none place-items-center rounded-full bg-navy font-heading text-[14px] font-extrabold text-white"
      >
        {n}
      </span>
      <h2 className="font-heading text-[18px] font-bold text-fg-strong">
        <span className="sr-only">{t("step", { n })}: </span>
        {title}
      </h2>
    </div>
  );
}

export default function ProductView({
  view,
  regions,
  related,
  maxQuantity,
  ordersEnabled,
  homeLabel,
}: {
  view: View;
  regions: Region[];
  related: CatalogueProduct[];
  maxQuantity: number;
  ordersEnabled: boolean;
  homeLabel: string;
}) {
  // Translation
  const t = useTranslations("Store.product");
  const router = useRouter();

  // Purchase state
  const [regionId, setRegionId] = React.useState(view.regions[0]?.id);
  const region = view.regions.find((r) => r.id === regionId) ?? view.regions[0];
  const options = region?.groups.flatMap((g) => g.options) ?? [];
  const [pkgId, setPkgId] = React.useState<string | undefined>();
  const pkg = options.find((o) => o.id === pkgId);
  const [qty, setQty] = React.useState(1);
  const [account, setAccount] = React.useState<AccountValues>({ fields: {}, idState: "empty" });
  const [errors, setErrors] = React.useState<ReturnType<typeof checkAccount>>({});
  const [notice, setNotice] = React.useState<"pick" | "fixFields" | "outOfStock" | "closed" | null>(null);
  const total = pkg ? pkg.price * qty : null;
  const firstBuyable = options.find((o) => o.inStock)?.id ?? null;

  const onAccount = (v: AccountValues) => {
    setAccount(v);
    setErrors({});
    setNotice(null);
  };

  const buy = () => {
    if (!ordersEnabled) return setNotice("closed");
    const found = checkAccount(view.fields, account);
    setErrors(found);
    if (Object.keys(found).length) {
      setNotice("fixFields");
      document.getElementById("step-account")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!pkg) return setNotice("pick");
    if (!pkg.inStock) return setNotice("outOfStock");
    const fields = Object.fromEntries(
      Object.entries(account.fields)
        .map(([k, v]) => [k, v?.trim()])
        .filter(([, v]) => v),
    ) as CheckoutFieldValues;
    saveDraft({
      slug: view.slug,
      packageId: pkg.id,
      quantity: qty,
      fields,
      ...(account.serverListId ? { serverListId: account.serverListId } : {}),
    });
    router.push(`/checkout?product=${encodeURIComponent(view.slug)}`);
  };

  const noticeLine = notice ? (
    <p
      role="status"
      className="flex items-start gap-1.5 text-[13px] leading-normal text-fg-body [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none [&>svg]:text-royal"
    >
      <InfoIcon aria-hidden />
      {t(notice)}
    </p>
  ) : null;
  const pkgLine = pkg ? `${pkg.name}${qty > 1 ? ` × ${qty}` : ""}` : null;

  const crumbs = [
    { label: homeLabel, href: "/" },
    { label: view.category.name, href: view.category.href },
    { label: view.name },
  ];
  const banner = Boolean(view.banner);

  let step = 0;
  return (
    <div className="flex w-full flex-1 flex-col bg-page pb-24 lg:pb-0">
      <section className="relative isolate pt-[18px] pb-2">
        {view.banner ? <HeroBackdrop art={view.banner} /> : null}
        <div
          data-tone={banner ? "banner" : "plain"}
          className={cn(
            "group/ph container-page grid items-center gap-x-4 gap-y-3 [grid-template-areas:'crumbs_crumbs''art_title''art_chips''lead_lead''note_note''flow_flow''sum_sum'] grid-cols-[112px_minmax(0,1fr)]",
            "min-[861px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)] min-[861px]:items-start min-[861px]:gap-x-[clamp(24px,3.4vw,44px)] min-[861px]:[grid-template-areas:none]",
          )}
        >
          {/* Side (wide screens): artwork and summary, sticky */}
          <div className="contents min-[861px]:sticky min-[861px]:top-4 min-[861px]:row-span-6 min-[861px]:flex min-[861px]:flex-col min-[861px]:gap-4 min-[861px]:pt-[52px]">
            {view.art ? (
              <Image
                src={view.art.src}
                alt={view.art.alt}
                width={view.art.width}
                height={view.art.height}
                sizes="(min-width: 861px) 340px, 112px"
                priority
                className={cn(
                  "block h-auto w-full rounded-[14px] [grid-area:art] min-[861px]:rounded-[22px]",
                  banner
                    ? "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_26px_50px_-14px_rgb(0_0_0/0.6)]"
                    : "shadow-[0_18px_36px_-18px_rgb(11_31_61/0.45)]",
                )}
              />
            ) : (
              <span aria-hidden className="aspect-[3/4] rounded-[14px] bg-hover [grid-area:art]" />
            )}

            {/* Order summary */}
            <section
              aria-labelledby="summary-h"
              className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-5 shadow-md [grid-area:sum]"
            >
              <h2 id="summary-h" className="font-heading text-[18px] font-bold text-fg-strong">
                {t("summary")}
              </h2>
              <dl className="flex flex-col gap-[9px] text-[14px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">{t("product")}</dt>
                  <dd className="text-end font-bold text-fg-strong">{view.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">{t("pkg")}</dt>
                  <dd dir="auto" className="text-end font-bold text-fg-strong">
                    {pkg?.name ?? "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">{t("unit")}</dt>
                  <dd className="text-end font-bold">{pkg ? <Amount value={pkg.price} size="sm" /> : "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-fg-muted">{t("count")}</dt>
                  <dd className="text-end font-bold text-fg-strong tabular-nums">{qty}</dd>
                </div>
              </dl>
              <div className="flex items-baseline justify-between gap-3 border-t border-divider pt-3.5 font-bold text-fg-strong">
                <span>{t("total")}</span>
                {total !== null ? (
                  <Amount value={total} size="xl" />
                ) : (
                  <span className="text-[13px] font-semibold text-fg-muted">{t("none")}</span>
                )}
              </div>
              <Button size="lg" className="w-full" onClick={buy}>
                {t("buy")}
              </Button>
              {noticeLine}
            </section>
          </div>

          {/* Titles */}
          <Breadcrumb
            collapse
            aria-label={t("crumbs")}
            className={cn(
              "[grid-area:crumbs] min-[861px]:[grid-area:auto]",
              banner &&
                "[&_a]:text-white/80 [&_a:hover]:text-white [&_[aria-current]]:text-white [&_li>svg]:text-white/60 [&_button]:text-white/80",
            )}
          >
            <BreadcrumbList>
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                const middle = i > 0 && !last;
                return (
                  <React.Fragment key={i}>
                    {i === 1 ? <BreadcrumbEllipsis label={t("crumbsMore")} /> : null}
                    <BreadcrumbItem middle={middle}>
                      {last || !c.href ? (
                        <BreadcrumbPage>{c.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild>
                          <Link href={c.href}>{c.label}</Link>
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {last ? null : (
                      <BreadcrumbSeparator
                        className={middle ? "max-[639px]:group-data-folded/crumbs:hidden" : undefined}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <h1
            dir="auto"
            className={cn(
              "self-end font-heading text-[24px] leading-[1.2] font-extrabold text-fg-strong [grid-area:title] min-[861px]:self-auto min-[861px]:text-[clamp(28px,4vw,46px)] min-[861px]:[grid-area:auto]",
              banner && "text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.35)]",
            )}
          >
            {view.name}
          </h1>
          <ProductChips
            kind={view.kind}
            regions={regions}
            category={view.category}
            className="self-start [grid-area:chips] min-[861px]:[grid-area:auto]"
          />
          {view.description ? (
            <p
              dir="auto"
              className={cn(
                "mt-1 max-w-[62ch] text-[15px] leading-[1.7] text-fg-body [grid-area:lead] min-[861px]:mt-0 min-[861px]:[grid-area:auto]",
                banner && "text-white/88 [text-shadow:0_1px_10px_rgb(11_31_61/0.9)]",
              )}
            >
              {view.description}
            </p>
          ) : null}
          {view.regionNote ? (
            <p
              className={cn(
                "flex gap-2 text-[13px] leading-[1.6] text-fg-muted [grid-area:note] min-[861px]:[grid-area:auto] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none [&>svg]:text-royal",
                banner && "text-white/72 [text-shadow:0_1px_10px_rgb(11_31_61/0.9)] [&>svg]:text-lime",
              )}
            >
              <InfoIcon aria-hidden />
              {view.regionNote}
            </p>
          ) : null}

          {/* Purchase steps */}
          <div className="mt-2 flex min-w-0 flex-col gap-3.5 [grid-area:flow] min-[861px]:mt-1 min-[861px]:[grid-area:auto]">
            {view.fields.length ? (
              <section id="step-account" className={card}>
                <StepHead n={++step} title={t("accountTitle")} />
                <div className="flex flex-col gap-3.5">
                  <div className="rounded-[18px] bg-field-panel p-4 sm:p-5">
                    <AccountFields
                      fields={view.fields}
                      packageId={pkg?.id ?? firstBuyable}
                      value={account}
                      onChange={onAccount}
                      errors={errors}
                    />
                  </div>
                  {view.note ? <Alert tone="warning" title={view.note} /> : null}
                </div>
              </section>
            ) : null}

            <section className={card}>
              <StepHead n={++step} title={t("pkgTitle")} />
              {view.regions.length > 1 ? (
                <div role="group" aria-label={t("regionTitle")} className="mb-3.5 flex flex-wrap gap-2">
                  {view.regions.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={r.id === region?.id}
                      onClick={() => {
                        setRegionId(r.id);
                        setPkgId(undefined);
                        setNotice(null);
                      }}
                      className="inline-flex h-[38px] cursor-pointer items-center rounded-full bg-hover px-4 text-[14px] font-bold text-fg-body outline-none transition-colors duration-150 hover:bg-accent-subtle hover:text-accent-text focus-visible:shadow-[0_0_0_3px_var(--focus-ring)] aria-pressed:bg-accent-solid aria-pressed:text-white"
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              ) : null}
              {region ? (
                <PackageOptions
                  key={region.id}
                  variant={view.kind === "GIFT_CARD" ? "tile" : "amount"}
                  label={t("pkgTitle")}
                  groups={region.groups}
                  value={pkgId}
                  onValueChange={(id) => {
                    setPkgId(id);
                    setNotice(null);
                  }}
                  wide
                />
              ) : (
                <p className="text-[14px] text-fg-muted">{t("noPackages")}</p>
              )}
            </section>

            <section className={card}>
              <StepHead n={++step} title={t("qtyTitle")} />
              <div className="flex flex-wrap items-center gap-4">
                <QuantityStepper
                  aria-label={t("qtyLabel")}
                  texts={{ decrease: t("decrease"), increase: t("increase") }}
                  min={1}
                  max={maxQuantity}
                  value={qty}
                  onValueChange={setQty}
                  disabled={!pkg}
                />
                {pkg && qty > 1 ? (
                  <p aria-live="polite" className="text-[14px] text-fg-body">
                    <Amount value={pkg.price} size="sm" /> × <bdi dir="ltr">{qty}</bdi> ={" "}
                    <Amount value={pkg.price * qty} size="sm" />
                  </p>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* Below: information and similar products */}
      <div className="container-page flex flex-col gap-[clamp(32px,4vw,48px)] pt-9 pb-12">
        <div className="mx-auto w-full max-w-[900px]">
          <ProductInfo about={view.content || undefined} steps={view.steps} faqs={view.faqs} />
        </div>
        {related.length ? (
          <section aria-labelledby="related-h">
            <h2 id="related-h" className="mb-3.5 font-heading text-[20px] font-bold text-fg-strong">
              {t("related")}
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} sizes="(min-width: 1024px) 220px, 45vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Phone and tablet buy bar: above the phone tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 bg-surface/95 px-[clamp(14px,3vw,24px)] py-2.5 md:bottom-0 md:pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_-12px_rgb(11_31_61/0.3)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[760px] items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <span dir="auto" className="truncate text-[12px] font-bold text-fg-muted">
              {pkgLine ?? t("none")}
            </span>
            {total !== null ? (
              <Amount value={total} size="lg" className="font-heading font-extrabold" />
            ) : null}
          </div>
          <Button onClick={buy}>{t("buy")}</Button>
        </div>
        {notice ? <div className="mx-auto mt-2 max-w-[760px]">{noticeLine}</div> : null}
      </div>
    </div>
  );
}
