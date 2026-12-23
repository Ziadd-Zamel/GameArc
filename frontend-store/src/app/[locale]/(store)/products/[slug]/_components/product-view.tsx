"use client";

import * as React from "react";
import Image from "next/image";
import { InfoIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount } from "@/components/features/catalogue/price";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { regionRank } from "@/components/features/catalogue/region";
import type { CatalogueProduct, Region } from "@/components/features/types";
import { ProductInfo } from "@/components/features/product/content";
import { ChoiceChips } from "@/components/features/product/choice-chips";
import { PackageOptions } from "@/components/features/product/package-options";
import { HeroBackdrop, ProductChips } from "@/components/features/product/product-header";
import { Alert } from "@/components/ui/alert";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { checkoutHref, parseDraft, readDraftText, saveDraft, subscribeDraft } from "@/lib/purchase/draft";

import { AccountFields, checkAccount, type AccountValues } from "./account-fields";
import type { ProductView as View } from "./to-product-view";

/*
 * The product page (approved layout D): the banner as the page's backdrop; beside it the artwork with the order summary
 * (sticky on wide screens), and the purchase steps: 1 account details (when the product asks for any), 2 package (by
 * region and group); one package per order, no quantity. On phones everything runs in one column.
 * Once the packages and the summary are scrolled past, a buy bar (picture, package, price) stays at the bottom.
 * Buying saves the choice for /checkout (lib/purchase/draft); the server prices the order there.
 * Below: about / how to / FAQ tabs and similar products.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";

/** A purchase step's heading; n = null when the page has one step only (no number then) */
function StepHead({ n, title }: { n: number | null; title: string }) {
  const t = useTranslations("Store.product");
  return (
    <div className="mb-4 flex items-center gap-3">
      {n !== null ? (
        <span
          aria-hidden
          className="grid size-9 flex-none place-items-center rounded-[12px] bg-[linear-gradient(135deg,#d2f76b,#9fd12a)] font-heading text-[16px] font-extrabold text-navy shadow-[0_6px_14px_-6px_rgb(132_176_20/0.85)]"
        >
          {n}
        </span>
      ) : null}
      <h2 className="font-heading text-[19px] font-extrabold text-fg-strong">
        {n !== null ? <span className="sr-only">{t("step", { n })}: </span> : null}
        {title}
      </h2>
      <span aria-hidden className="h-px min-w-6 flex-1 bg-line-subtle" />
    </div>
  );
}

export default function ProductView({
  view,
  regions,
  related,
  servers,
  ordersEnabled,
  homeLabel,
}: {
  view: View;
  regions: Region[];
  related: CatalogueProduct[];
  /** The game's server list, loaded with the page (null: no server field, or the list couldn't be read) */
  servers: ServerList | null;
  ordersEnabled: boolean;
  homeLabel: string;
}) {
  // Translation
  const t = useTranslations("Store.product");
  const tShort = useTranslations("Store.regionShort");
  const router = useRouter();

  // Purchase state
  // Opens on the first region that has something to buy
  const [regionId, setRegionId] = React.useState(
    () =>
      (view.regions.find((r) => r.groups.some((g) => g.options.some((o) => o.inStock))) ?? view.regions[0])
        ?.id,
  );
  const region = view.regions.find((r) => r.id === regionId) ?? view.regions[0];
  const options = region?.groups.flatMap((g) => g.options) ?? [];
  // The cheapest pack that can be bought is chosen from the start (and again when the region changes)
  const cheapest = (list: typeof options) =>
    list.filter((o) => o.inStock).sort((a, b) => a.price - b.price)[0]?.id;
  const [pkgId, setPkgId] = React.useState<string | undefined>(() => cheapest(options));
  const pkg = options.find((o) => o.id === pkgId);
  const [account, setAccount] = React.useState<AccountValues>({ fields: {}, idState: "empty" });
  const [errors, setErrors] = React.useState<ReturnType<typeof checkAccount>>({});
  const [notice, setNotice] = React.useState<"pick" | "fixFields" | "outOfStock" | "closed" | null>(null);

  // Back from checkout to change something: this product's saved choice is filled in again, once, after hydration.
  // A game password is not (it is never shown back): it has to be typed again.
  const saved = React.useSyncExternalStore(subscribeDraft, readDraftText, () => undefined);
  const [restored, setRestored] = React.useState(false);
  if (saved !== undefined && !restored) {
    setRestored(true);
    const draft = parseDraft(saved);
    if (draft?.slug === view.slug) {
      const home = view.regions.find((r) =>
        r.groups.some((g) => g.options.some((o) => o.id === draft.packageId && o.inStock)),
      );
      if (home) {
        setRegionId(home.id);
        setPkgId(draft.packageId);
      }
      setAccount({
        fields: draft.fields,
        ...(draft.serverListId ? { serverListId: draft.serverListId, serverName: draft.serverName } : {}),
        ...(draft.playerName
          ? { idState: "found", playerName: draft.playerName }
          : { idState: draft.fields.PLAYER_ID ? "ready" : "empty" }),
      });
    }
  }

  const total = pkg ? pkg.price : null;
  // The buy bar's picture: the package's own, else the game's
  const barArt = pkg?.art ?? view.thumb;

  // The buy bar shows once the purchase part of the page is above the screen (the floating header covers its last 80px)
  const purchaseRef = React.useRef<HTMLElement>(null);
  const [passed, setPassed] = React.useState(false);
  React.useEffect(() => {
    const el = purchaseRef.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => setPassed(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.top < 0)),
      { rootMargin: "-80px 0px 0px 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const similar = related.filter((p) => p.fromPrice !== null).slice(0, 5);
  const firstBuyable = options.find((o) => o.inStock)?.id ?? null;

  const onAccount = (v: AccountValues) => {
    setAccount(v);
    setErrors({});
    setNotice(null);
  };

  const buy = () => {
    if (!ordersEnabled) return setNotice("closed");
    const found = checkAccount(view.fields, account, view.slug);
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
        // A password is sent exactly as typed
        .map(([k, v]) => [k, k === "PASSWORD" ? v : v?.trim()])
        .filter(([, v]) => v),
    ) as CheckoutFieldValues;
    saveDraft({
      slug: view.slug,
      name: view.name,
      image: view.thumb?.src,
      packageName: pkg.name,
      packageId: pkg.id,
      quantity: 1,
      fields,
      ...(account.idState === "found" && account.playerName ? { playerName: account.playerName } : {}),
      ...(account.serverListId ? { serverListId: account.serverListId, serverName: account.serverName } : {}),
    });
    router.push(checkoutHref(view.slug));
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

  const crumbs = [
    { label: homeLabel, href: "/" },
    { label: view.category.name, href: view.category.href },
    { label: view.name },
  ];
  // Gift cards show no banner: the card artwork is the page's picture
  const bannerArt = view.kind === "GIFT_CARD" ? null : view.banner;
  const banner = Boolean(bannerArt);

  // Steps are numbered only when there are several (account, region, package)
  const numbered = view.fields.length > 0 || view.regions.length > 1;
  let step = 0;
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <section ref={purchaseRef} className="relative isolate pt-3 pb-2 min-[861px]:pt-[18px]">
        {bannerArt ? <HeroBackdrop art={bannerArt} /> : null}
        <div
          data-tone={banner ? "banner" : "plain"}
          className={cn(
            "group/ph container-page grid items-center gap-x-3.5 gap-y-2.5 [grid-template-areas:'crumbs''hero''note''flow''sum'] grid-cols-[minmax(0,1fr)]",
            "min-[861px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)] min-[861px]:items-start min-[861px]:gap-x-[clamp(24px,3.4vw,44px)] min-[861px]:[grid-template-areas:none]",
          )}
        >
          {/* Side (wide screens): the artwork, then the summary, which stays in view (below the floating header) until the packages end */}
          <div className="contents min-[861px]:row-span-6 min-[861px]:flex min-[861px]:flex-col min-[861px]:gap-4 min-[861px]:self-stretch min-[861px]:pt-[52px]">
            {view.art ? (
              <Image
                src={view.art.src}
                alt={view.art.alt}
                width={view.art.width}
                height={view.art.height}
                sizes="(min-width: 861px) 340px, 84px"
                priority
                className={cn(
                  "block h-auto w-full rounded-[22px] max-[860px]:hidden",
                  banner
                    ? "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_26px_50px_-14px_rgb(0_0_0/0.6)]"
                    : "shadow-[0_18px_36px_-18px_rgb(11_31_61/0.45)]",
                )}
              />
            ) : (
              <span aria-hidden className="aspect-[3/4] rounded-[22px] bg-hover max-[860px]:hidden" />
            )}

            {/* Order summary */}
            <section
              aria-labelledby="summary-h"
              className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-5 shadow-md [grid-area:sum] min-[861px]:sticky min-[861px]:top-[88px] min-[861px]:z-[1]"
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
                return (
                  <React.Fragment key={i}>
                    <BreadcrumbItem>
                      {last || !c.href ? (
                        <BreadcrumbPage>{c.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild>
                          <Link href={c.href}>{c.label}</Link>
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {last ? null : <BreadcrumbSeparator />}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          {/*
            Phones: one dark card: the cover beside the name and the facts, the summary full width under them.
            Wide screens: the card melts away (display: contents) and its name, chips and description become the
            column's own rows, so the page has one h1 and one description on every width.
          */}
          <div
            className={cn(
              "relative isolate flex flex-col gap-3 overflow-hidden rounded-[20px] bg-navy p-3 text-white sm:gap-3.5 sm:p-4 shadow-[0_18px_40px_-22px_rgb(11_31_61/0.9)] [grid-area:hero] min-[861px]:contents dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]",
              "before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(90%_120%_at_0%_0%,rgb(200_242_90/0.16),transparent_55%),radial-gradient(70%_90%_at_100%_100%,rgb(47_111_228/0.28),transparent_60%)] min-[861px]:before:hidden",
              banner && "bg-navy/80 backdrop-blur-md",
            )}
          >
            <div className="flex items-center gap-3 sm:gap-4 min-[861px]:contents">
              {view.art ? (
                <Image
                  src={view.art.src}
                  alt={view.art.alt}
                  width={view.art.width}
                  height={view.art.height}
                  sizes="(min-width: 640px) 96px, 64px"
                  priority
                  className="block h-auto w-[64px] flex-none rounded-[11px] shadow-[0_10px_20px_-10px_rgb(0_0_0/0.7)] sm:w-[96px] sm:rounded-[14px] min-[861px]:hidden"
                />
              ) : null}
              <div className="flex min-w-0 flex-col gap-1.5 min-[861px]:contents">
                <h1
                  dir="auto"
                  className={cn(
                    "font-heading text-[22px] leading-[1.2] font-extrabold text-white sm:text-[28px] min-[861px]:text-[clamp(28px,4vw,46px)]",
                    banner
                      ? "min-[861px]:[text-shadow:0_2px_18px_rgb(0_0_0/0.35)]"
                      : "min-[861px]:text-fg-strong",
                  )}
                >
                  {view.name}
                </h1>
                <ProductChips
                  variant="eyebrow"
                  kind={view.kind}
                  login={view.fields.some((f) => f.kind === "PASSWORD")}
                  regions={regions}
                  className="min-[861px]:hidden"
                />
              </div>
            </div>
            <ProductChips
              kind={view.kind}
              login={view.fields.some((f) => f.kind === "PASSWORD")}
              regions={regions}
              className="max-[860px]:hidden"
            />
            {view.description ? (
              <p
                dir="auto"
                className={cn(
                  "text-[13.5px] leading-[1.7] text-white/78 min-[861px]:max-w-[62ch] min-[861px]:text-[15px]",
                  banner
                    ? "min-[861px]:text-white/88 min-[861px]:[text-shadow:0_1px_10px_rgb(11_31_61/0.9)]"
                    : "min-[861px]:text-fg-body",
                )}
              >
                {view.description}
              </p>
            ) : null}
          </div>
          {view.regionNote ? (
            <p
              className={cn(
                "flex gap-2 text-[12.5px] leading-[1.55] text-fg-muted [grid-area:note] min-[861px]:text-[13px] min-[861px]:[grid-area:auto] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none [&>svg]:text-royal",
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
              <section id="step-account" className={cn(card, "scroll-mt-24")}>
                <StepHead n={numbered ? ++step : null} title={t("accountTitle")} />
                <div className="flex flex-col gap-3.5">
                  <div className="rounded-[16px] bg-field-panel p-2 sm:rounded-[18px] sm:p-5">
                    <AccountFields
                      slug={view.slug}
                      playerCheck={view.playerCheck}
                      // The ID field keeps its own text: a new one is made when the saved choice is filled in
                      key={String(restored)}
                      fields={view.fields}
                      packageId={pkg?.id ?? firstBuyable}
                      initialServers={servers}
                      value={account}
                      onChange={onAccount}
                      errors={errors}
                    />
                  </div>
                  {/* A login product already explains itself in the password notice above: no second warning */}
                  {view.note && !view.fields.some((f) => f.kind === "PASSWORD") ? (
                    <Alert tone="warning" title={view.note} />
                  ) : null}
                </div>
              </section>
            ) : null}

            {view.regions.length > 1 ? (
              <section id="step-region" className={cn(card, "scroll-mt-24")}>
                <StepHead n={++step} title={t("regionStep")} />
                <ChoiceChips
                  label={t("regionTitle")}
                  value={region?.id}
                  onValueChange={(id) => {
                    setRegionId(id);
                    const r = view.regions.find((x) => x.id === id);
                    setPkgId(cheapest(r?.groups.flatMap((g) => g.options) ?? []));
                    setNotice(null);
                  }}
                  choices={[...view.regions]
                    .sort((a, b) => regionRank(a.code) - regionRank(b.code))
                    .map((r) => {
                      const code = r.code.toUpperCase();
                      const short = tShort.has(code) ? tShort(code) : null;
                      return {
                        id: r.id,
                        label: short ?? r.name,
                        title: short ? r.name : undefined,
                        flag: r.code,
                      };
                    })}
                />
              </section>
            ) : null}

            <section id="step-package" className={cn(card, "scroll-mt-24")}>
              <StepHead n={numbered ? ++step : null} title={t("pkgTitle")} />
              {region ? (
                <PackageOptions
                  key={`${region.id}-${restored}`}
                  variant="amount"
                  label={t("pkgTitle")}
                  groups={region.groups}
                  value={pkgId}
                  onValueChange={(id) => {
                    setPkgId(id);
                    setNotice(null);
                  }}
                  wide
                  voucher={view.kind === "GIFT_CARD"}
                />
              ) : (
                <p className="text-[14px] text-fg-muted">{t("noPackages")}</p>
              )}
            </section>
          </div>
        </div>
      </section>

      {/* Below: information and similar products */}
      <div className="container-page flex flex-col gap-[clamp(32px,4vw,48px)] pt-9 pb-12">
        <div className="mx-auto w-full max-w-[900px]">
          <ProductInfo
            kind={view.kind}
            about={view.content || undefined}
            steps={view.steps}
            faqs={view.faqs}
          />
        </div>
        {similar.length ? (
          <section aria-labelledby="related-h">
            <h2 id="related-h" className="mb-3.5 font-heading text-[20px] font-bold text-fg-strong">
              {t("related")}
            </h2>
            {/* One row: five that can be bought now; phones scroll it sideways */}
            <ul className="-mx-gutter sm:-mx-gutter-sm grid snap-x snap-mandatory auto-cols-[42%] grid-flow-col gap-3 overflow-x-auto scroll-px-gutter px-gutter sm:scroll-px-gutter-sm sm:px-gutter-sm pb-1 [scrollbar-width:none] sm:auto-cols-[28%] lg:mx-0 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {similar.map((p) => (
                <li key={p.id} className="snap-start">
                  <ProductCard product={p} sizes="(min-width: 1024px) 220px, 45vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Buy bar: once the packages and the summary are scrolled past (above the tab bar on phones). The footer leaves room for it */}
      <div
        data-buy-bar
        inert={!passed}
        className={cn(
          "fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 bg-surface/95 py-2.5 shadow-[0_-6px_24px_-12px_rgb(11_31_61/0.3)] backdrop-blur-md transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none md:bottom-0 md:pb-[calc(10px+env(safe-area-inset-bottom))]",
          !passed && "invisible translate-y-[calc(100%+64px+env(safe-area-inset-bottom))]",
        )}
      >
        <div className="container-page flex items-center gap-3 lg:gap-4">
          {barArt ? (
            <Image
              src={barArt.src}
              alt=""
              width={52}
              height={52}
              className="size-[52px] flex-none rounded-[12px] object-contain"
            />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col">
            <strong
              dir="auto"
              className="truncate text-start text-[14px] leading-5 text-fg-strong lg:text-[16px] lg:leading-6"
            >
              {view.name}
            </strong>
            <span
              dir="auto"
              className="truncate text-start text-[12.5px] leading-[18px] text-fg-muted lg:text-[14px]"
            >
              {pkg?.name ?? t("none")}
            </span>
          </div>
          {total !== null ? (
            <Amount value={total} size="lg" className="flex-none font-heading font-extrabold" />
          ) : null}
          <Button onClick={buy} className="flex-none lg:min-w-[180px]">
            {t("buy")}
          </Button>
        </div>
        {notice ? <div className="container-page mt-2">{noticeLine}</div> : null}
      </div>
    </div>
  );
}
