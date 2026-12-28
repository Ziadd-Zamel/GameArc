"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowRightIcon,
  BadgePercentIcon,
  ChevronDownIcon,
  Gamepad2Icon,
  InfoIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount, OldPrice } from "@/components/features/catalogue/price";
import { ProductCard } from "@/components/features/catalogue/product-card";
import type { CatalogueProduct, Region } from "@/components/features/types";
import { ProductInfo } from "@/components/features/product/content";
import PaymentLogos from "@/components/features/payment/payment-logos";
import { ChoiceChips } from "@/components/features/product/choice-chips";
import { EditionOptions } from "@/components/features/product/edition-options";
import { DoubleNote, PackageOptions, SavedLine } from "@/components/features/product/package-options";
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
import { htmlToPlainText } from "@/lib/utils/page-html";
import { checkoutHref, parseDraft, readDraftText, saveDraft, subscribeDraft } from "@/lib/purchase/draft";

import { useQuote, useSession } from "@/hooks";
import { findSteamInvite } from "@/lib/utils/steam-invite";
import { toMoney } from "@/lib/utils/localize";

import { kindPath } from "@/lib/utils/product-path";
import { GameSpecs } from "./game-specs";
import { GameScreenshots } from "./game-screenshots";
import { ProductReviews } from "./product-reviews";
import { SavedAccounts } from "./saved-accounts";
import { AccountFields, checkAccount, type AccountValues } from "./account-fields";
import { openingPackages, openingRegion, type ProductView as View } from "./to-product-view";

/*
 * The product page (approved layout D): the banner as the page's backdrop; beside it the artwork with the order summary
 * (sticky on wide screens), and the purchase steps: region, package (by group), then account details (when the
 * product asks for any): the price is seen before anything is typed. One package per order, no quantity.
 * On phones everything runs in one column and the buy bar (picture, package, price, Buy) stays at the bottom until the summary's own button shows; on wide
 * screens it shows once the packages and the summary are scrolled past.
 * Buying saves the choice for /checkout (lib/purchase/draft); the server prices the order there.
 * Below: about / how to / FAQ tabs and similar products.
 */
const card = "rounded-[20px] bg-surface p-[clamp(16px,2.4vw,22px)] shadow-sm";

/** The width where the page gets its side column, as in the min-[861px] classes */
const WIDE = "(min-width: 861px)";
function onWide(listener: () => void) {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

/** The package a region opens on: the cheapest of its opening packages */
const firstChoice = (groups: View["regions"][number]["groups"] = []) => openingPackages(groups)[0]?.id;

/** The long text without the short one it often opens with: that is already at the top of the page */
function aboutText({ content, description }: View) {
  const text = htmlToPlainText(content);
  const lead = description.trim();
  return lead && text.startsWith(lead) ? text.slice(lead.length).trim() : text;
}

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
      <h2 className="font-heading text-[18px] font-extrabold text-fg-strong">
        {n !== null ? <span className="sr-only">{t("step", { n })}: </span> : null}
        {title}
      </h2>
      <span aria-hidden className="h-px min-w-6 flex-1 bg-line-subtle" />
    </div>
  );
}

/** "How do I know my region?": opens under the regions, like the ID field's help */
function RegionHelp({ gift }: { gift: boolean }) {
  const t = useTranslations("Store.product.regionHelp");
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-8 items-center gap-1 rounded-[4px] text-[13px] font-semibold text-accent-text outline-none hover:underline hover:underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring"
      >
        {t("label")}
        <ChevronDownIcon
          aria-hidden
          className={cn("size-[15px] stroke-[2.25] transition-transform", open && "rotate-180")}
        />
      </button>
      <div
        id={id}
        hidden={!open}
        className="mt-1 rounded-[12px] bg-field-panel px-3.5 py-3 text-[13.5px] leading-[1.7] text-fg-body"
      >
        {t(gift ? "gift" : "topup")}{" "}
        <Link href="/contact" className="font-semibold text-accent-text underline underline-offset-3">
          {t("ask")}
        </Link>
      </div>
    </div>
  );
}

export default function ProductView({
  view,
  regions,
  related,
  servers,
  steamCountries,
  firstPurchase,
  ordersEnabled,
  homeLabel,
  kindLabel,
}: {
  view: View;
  regions: Region[];
  related: CatalogueProduct[];
  /** The game's server list, loaded with the page (null: no server field, or the list couldn't be read) */
  servers: ServerList | null;
  /** Steam games: the account countries the opening edition can be sent to */
  steamCountries: string[] | null;
  /** The first-purchase discount, when it is on */
  firstPurchase: PublicSettings["firstPurchase"];
  ordersEnabled: boolean;
  homeLabel: string;
  /** The page this product belongs to: Top-ups, Gift cards or Gift games */
  kindLabel: string;
}) {
  // Translation
  const t = useTranslations("Store.product");
  const pay = useTranslations("Store.payNames");
  const tShort = useTranslations("Store.regionShort");
  const ts = useTranslations("Store");
  const router = useRouter();

  // Purchase state
  // Opens on the first region that has something to buy
  const [regionId, setRegionId] = React.useState(() => openingRegion(view.regions)?.id);
  const region = view.regions.find((r) => r.id === regionId) ?? view.regions[0];
  const options = region?.groups.flatMap((g) => g.options) ?? [];
  // A package is chosen from the start (and again when the region changes)
  const [pkgId, setPkgId] = React.useState<string | undefined>(() => firstChoice(region?.groups));
  const pkg = options.find((o) => o.id === pkgId);
  const [account, setAccount] = React.useState<AccountValues>({ fields: {}, idState: "empty" });
  const [errors, setErrors] = React.useState<ReturnType<typeof checkAccount>>({});
  // A saved account was chosen: the account step starts again with it (the ID field keeps its own text)
  const [picks, setPicks] = React.useState(0);
  const [notice, setNotice] = React.useState<"pick" | "fixFields" | "outOfStock" | "closed" | null>(null);

  // Back from checkout to change something: this product's saved choice is filled in again, once, after hydration.
  // A game password is not (it is never shown back): it has to be typed again.
  const saved = React.useSyncExternalStore(subscribeDraft, readDraftText, () => undefined);
  const [restored, setRestored] = React.useState(false);
  if (saved !== undefined && !restored) {
    setRestored(true);
    const draft = parseDraft(saved, view.slug);
    if (draft) {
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

  const steam = view.kind === "STEAM_GAME";
  const total = pkg ? pkg.price : null;

  // Told only when this package really gets it: the API knows who bought before and what the package can give
  const session = useSession();
  const mayDiscount =
    firstPurchase &&
    !steam &&
    ordersEnabled &&
    pkg?.inStock &&
    firstPurchase.levels?.some((l) => pkg.price >= l.from && (l.to === null || pkg.price < l.to)) &&
    (view.kind === "TOPUP" || !firstPurchase.topupsOnly) &&
    session.data !== undefined;
  const quote = useQuote(mayDiscount ? { packageId: pkg.id } : null, session.data?.id ?? null);
  const offer =
    mayDiscount && !quote.isPlaceholderData && quote.data?.discount?.kind === "FIRST_PURCHASE"
      ? toMoney(quote.data.discount.amount)
      : null;
  // The buy bar's picture: the package's own, else the game's
  const barArt = pkg?.art ?? view.thumb;
  // The cover's real shape (height over width), read from the picture; until then the usual one: cards 5:7, covers 2:3
  const [tall, setTall] = React.useState(view.kind === "GIFT_CARD" ? 1.4 : 1.5);

  // The buy bar shows once the purchase part of the page is above the screen (the floating header covers its last 80px)
  const purchaseRef = React.useRef<HTMLElement>(null);
  const [passed, setPassed] = React.useState(false);
  React.useEffect(() => {
    const el = purchaseRef.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      // Scrolling while the page loads queues several entries: only the last one is true now
      (entries) => {
        const entry = entries.at(-1);
        setPassed(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.top < 0));
      },
      { rootMargin: "-80px 0px 0px 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // One Buy at a time: the bar steps aside while the summary's own button is on screen (above where the bar sits)
  const buyRef = React.useRef<HTMLButtonElement>(null);
  const [atBuy, setAtBuy] = React.useState(false);
  React.useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const seen = new IntersectionObserver((entries) => setAtBuy(Boolean(entries.at(-1)?.isIntersecting)), {
      rootMargin: "-80px 0px -140px 0px",
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const wide = React.useSyncExternalStore(
    onWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );

  const similar = related.filter((p) => p.fromPrice !== null).slice(0, 5);
  const firstBuyable = options.find((o) => o.inStock)?.id ?? null;

  const login = view.fields.some((f) => f.kind === "PASSWORD");
  const soldOut = !view.regions.some((r) => r.groups.some((g) => g.options.some((o) => o.inStock)));

  const onAccount = (v: AccountValues) => {
    setAccount(v);
    setErrors({});
    setNotice(null);
  };

  const pickSaved = (a: SavedAccount) => {
    onAccount({
      fields: { ...account.fields, ...a.fields },
      ...(a.playerName ? { idState: "found", playerName: a.playerName } : { idState: "ready" }),
    });
    setPicks((n) => n + 1);
  };

  const buy = () => {
    if (!ordersEnabled) return setNotice("closed");
    if (!pkg) return setNotice("pick");
    if (!pkg.inStock) return setNotice("outOfStock");
    const found = checkAccount(view.fields, account, view.slug);
    setErrors(found);
    if (Object.keys(found).length) {
      setNotice("fixFields");
      document.getElementById("step-account")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const fields = Object.fromEntries(
      Object.entries(account.fields)
        // A password is sent exactly as typed
        .map(([k, v]) => [
          k,
          k === "PASSWORD" ? v : (k === "STEAM_INVITE" && findSteamInvite(v ?? "")) || v?.trim(),
        ])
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
    { label: kindLabel, href: kindPath(view.kind) },
    { label: view.name },
  ];
  // Gift cards show no banner: the card artwork is the page's picture
  const bannerArt = view.kind === "GIFT_CARD" ? null : view.banner;
  const banner = Boolean(bannerArt);

  // Under the Buy button: what the delivery and refund policies say
  const promises = [
    {
      icon: steam ? <Gamepad2Icon aria-hidden /> : <ZapIcon aria-hidden />,
      text: t(
        login
          ? "promise.login"
          : view.kind === "GIFT_CARD"
            ? "promise.code"
            : steam
              ? "promise.steam"
              : "promise.topup",
      ),
    },
    {
      icon: <ShieldCheckIcon aria-hidden />,
      text: (
        <Link
          href="/refund"
          className="rounded-[4px] text-inherit underline underline-offset-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus-ring"
        >
          {t("promise.refund")}
        </Link>
      ),
    },
  ];
  const regionNote = view.regionNote ? (
    <p
      className={cn(
        "flex gap-2 text-[12.5px] leading-[1.55] [grid-area:note] min-[861px]:text-[13px] min-[861px]:[grid-area:auto] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none",
        banner
          ? "text-white/80 min-[861px]:text-white [&>svg]:text-lime"
          : "text-fg-muted [&>svg]:text-royal",
      )}
    >
      <InfoIcon aria-hidden />
      {view.regionNote}
    </p>
  ) : null;
  const similarRow = (
    <ul className="-mx-gutter sm:-mx-gutter-sm grid snap-x snap-mandatory auto-cols-[42%] grid-flow-col gap-3 overflow-x-auto scroll-px-gutter px-gutter sm:scroll-px-gutter-sm sm:px-gutter-sm pb-1 [scrollbar-width:none] sm:auto-cols-[28%] lg:mx-0 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
      {similar.map((p) => (
        <li key={p.id} className="snap-start">
          <ProductCard product={p} sizes="(min-width: 1024px) 220px, 45vw" />
        </li>
      ))}
    </ul>
  );
  // One edition is nothing to choose
  const pkgTitle = t(steam ? (options.length > 1 ? "editionTitle" : "editionOne") : "pkgTitle");
  const asksAccount = view.fields.length > 0 && !soldOut;

  // Steps are numbered only when there are several (region, package, account)
  const numbered = asksAccount || view.regions.length > 1;
  let step = 0;
  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <section ref={purchaseRef} className="relative isolate pt-3 pb-2 min-[861px]:pt-[18px]">
        {bannerArt ? <HeroBackdrop art={bannerArt} /> : null}
        <div
          data-tone={banner ? "banner" : "plain"}
          // Rows above the steps on wide screens: the side column covers exactly these and the steps, so it ends with them
          style={
            {
              "--head": banner ? 2 : 3 + Number(Boolean(view.description)) + Number(Boolean(view.regionNote)),
            } as React.CSSProperties
          }
          className={cn(
            "group/ph container-page grid items-center gap-x-3.5 gap-y-2.5 [grid-template-areas:'crumbs''hero''note''flow''sum'] grid-cols-[minmax(0,1fr)]",
            "min-[861px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)] min-[861px]:items-start min-[861px]:gap-x-[clamp(24px,3.4vw,44px)] min-[861px]:[grid-template-areas:none] min-[861px]:[grid-template-rows:repeat(var(--head),auto)_1fr]",
          )}
        >
          {/* Side (wide screens): the artwork, then the summary, which stays in view (below the floating header) until the packages end */}
          <div className="contents min-[861px]:row-[1/-1] min-[861px]:flex min-[861px]:flex-col min-[861px]:gap-4 min-[861px]:self-stretch min-[861px]:pt-[38px]">
            {view.art ? (
              // The frame takes the picture's own shape, so the picture fills it whole; the steps' last card grows with it
              <div
                style={{ aspectRatio: 1 / tall }}
                className={cn(
                  "relative isolate w-full flex-none overflow-hidden rounded-[22px] bg-navy max-[860px]:hidden",
                  banner
                    ? "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_26px_50px_-14px_rgb(0_0_0/0.6)]"
                    : "shadow-[0_18px_36px_-18px_rgb(11_31_61/0.45)]",
                )}
              >
                <Image
                  src={view.art.src}
                  alt={view.art.alt}
                  fill
                  sizes="(min-width: 861px) 340px, 84px"
                  priority
                  // A picture that failed to load has no size (0 / 0)
                  onLoad={(e) => setTall(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth || 1)}
                  className="object-cover"
                />
              </div>
            ) : (
              <span aria-hidden className="aspect-[3/4] rounded-[22px] bg-hover max-[860px]:hidden" />
            )}

            {/* Order summary. First in the HTML but last on phones: there it waits until everything above it has arrived
                (the purchase section has a sibling after it), or it would show at the top and jump down */}
            <section
              aria-labelledby="summary-h"
              className="flex flex-col rounded-[20px] bg-surface bg-[radial-gradient(62%_42%_at_100%_10%,rgb(182_230_62/0.22),transparent_72%)] p-4 shadow-md rtl:bg-[radial-gradient(62%_42%_at_0%_10%,rgb(182_230_62/0.22),transparent_72%)] [grid-area:sum] max-[860px]:[section:not(:has(~*))>div>div>&]:hidden min-[861px]:sticky min-[861px]:top-[88px] min-[861px]:z-[1] min-[861px]:p-6"
            >
              {/* 1. What is bought: its name, and its picture free at the other end over the card's glow */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5 min-[861px]:gap-1">
                  <h2 id="summary-h" className="text-[13px] leading-5 text-fg-muted">
                    {t("summary")}
                  </h2>
                  <p
                    dir="auto"
                    className="text-start font-heading text-[19px] leading-[1.3] font-extrabold text-fg-strong min-[861px]:text-[22px]"
                  >
                    {pkg?.name ?? view.name}
                  </p>
                  {pkg ? (
                    <p dir="auto" className="text-start text-[14px] leading-5 text-fg-body">
                      {view.name}
                    </p>
                  ) : null}
                </div>
                {barArt ? (
                  <Image
                    src={barArt.src}
                    alt=""
                    width={184}
                    height={176}
                    className="h-[72px] w-[78px] flex-none object-contain drop-shadow-[0_10px_10px_rgb(11_31_61/0.28)] min-[861px]:h-[88px] min-[861px]:w-[92px]"
                  />
                ) : null}
              </div>

              {/* 2. The price and the button */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-divider pt-4 min-[861px]:mt-5 min-[861px]:pt-5">
                <span className="text-[15px] font-semibold text-fg-body">{t("total")}</span>
                {total !== null ? (
                  <span className="flex flex-wrap items-baseline justify-end gap-x-2.5">
                    {pkg?.compareAtPrice && pkg.compareAtPrice > total ? (
                      <OldPrice value={pkg.compareAtPrice} size="sm" />
                    ) : null}
                    <Amount
                      value={total}
                      className="font-heading text-[26px] leading-none min-[861px]:text-[28px] font-extrabold"
                    />
                  </span>
                ) : (
                  <span className="text-[13px] font-semibold text-fg-muted">{soldOut ? "—" : t("none")}</span>
                )}
              </div>
              {pkg && !soldOut ? <SavedLine option={pkg} className="mt-2.5" /> : null}
              {(pkg?.deliverTimes ?? 1) > 1 ? (
                <DoubleNote units={pkg?.units} name={pkg?.name ?? ""} className="mt-3" />
              ) : null}
              {offer ? (
                <p className="mt-3 flex gap-2 rounded-[12px] bg-lime-subtle px-3 py-2 text-[13px] leading-[1.6] font-semibold text-lime-text [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none">
                  <BadgePercentIcon aria-hidden />
                  {t(session.data ? "firstPurchaseYours" : "firstPurchaseNew", { amount: offer })}
                </p>
              ) : null}
              <Button
                ref={buyRef}
                size="lg"
                className={cn(
                  "mt-3.5 w-full min-[861px]:mt-4 min-[861px]:h-12 min-[861px]:text-[17px]",
                  !soldOut &&
                    "shadow-[0_10px_18px_-10px_rgb(150_210_40/0.7),inset_0_1px_0_rgb(255_255_255/0.5)]",
                )}
                disabled={soldOut}
                onClick={buy}
              >
                {t(soldOut ? "soldOut" : "buy")}
                {soldOut ? null : <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />}
              </Button>
              <div className={cn("mt-3 empty:hidden", !atBuy && "max-[860px]:hidden")}>{noticeLine}</div>

              {/* 3. What backs it */}
              {soldOut ? null : (
                <>
                  <ul className="mt-4 flex flex-col gap-2 text-[13px] leading-5 min-[861px]:mt-5 min-[861px]:gap-3 text-fg-body">
                    {promises.map((p, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2.5 [&>svg]:size-[18px] [&>svg]:flex-none [&>svg]:text-accent-text"
                      >
                        {p.icon}
                        <span>{p.text}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-divider pt-3.5 min-[861px]:mt-5 min-[861px]:pt-4">
                    <span className="text-[13px] text-fg-muted">{t("payWith")}</span>
                    <PaymentLogos
                      names={{
                        vodafone: pay("vodafone"),
                        instapay: pay("instapay"),
                        orange: pay("orange"),
                      }}
                      className="flex-nowrap"
                      logoClassName="h-9 rounded-[7px] shadow-[0_0_0_1px_rgb(11_31_61/0.1)]"
                    />
                  </div>
                </>
              )}
            </section>
          </div>

          {/* Titles */}
          <Breadcrumb
            aria-label={t("crumbs")}
            className={cn(
              // 28px and the 10px gap: the artwork beside it starts level with the title
              "[grid-area:crumbs] min-[861px]:flex min-[861px]:h-7 min-[861px]:items-center min-[861px]:[grid-area:auto]",
              banner &&
                "[&_a]:text-white/80 [&_a:hover]:text-white [&_[aria-current]]:text-white [&_li>svg]:text-white/60 [&_button]:text-white/80",
            )}
          >
            <BreadcrumbList>
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <React.Fragment key={i}>
                    <BreadcrumbItem className={last ? "max-sm:hidden" : undefined}>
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
                        className={i === crumbs.length - 2 ? "max-sm:hidden" : undefined}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          {/*
            Phones: one card, glass over the banner or white on the plain page: the cover beside the name and the facts, the summary full width under them.
            Wide screens: over a banner the glass stays, so the words never sit on the picture itself; on the plain page
            the card melts away (display: contents) and its parts become the column's own rows.
          */}
          <div
            className={cn(
              "relative isolate flex flex-col gap-3 overflow-hidden rounded-[20px] p-3 [grid-area:hero] sm:gap-3.5 sm:p-4",
              banner
                ? "bg-white/12 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)] backdrop-blur-[14px] min-[861px]:gap-3.5 min-[861px]:rounded-[24px] min-[861px]:p-6 min-[861px]:backdrop-blur-[22px] min-[861px]:backdrop-brightness-[0.58] min-[861px]:backdrop-saturate-150 min-[861px]:[grid-area:auto]"
                : "bg-surface shadow-md min-[861px]:contents",
            )}
          >
            <div className="flex items-center gap-3.5 sm:gap-4 min-[861px]:contents">
              {view.art ? (
                <Image
                  src={view.art.src}
                  alt={view.art.alt}
                  width={view.art.width}
                  height={Math.round(view.art.width * tall)}
                  sizes="(min-width: 640px) 120px, 96px"
                  priority
                  className="block h-auto w-[96px] flex-none rounded-[12px] shadow-[0_10px_20px_-10px_rgb(0_0_0/0.7)] sm:w-[120px] sm:rounded-[14px] min-[861px]:hidden"
                />
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-2.5 min-[861px]:contents">
                <h1
                  dir="auto"
                  className={cn(
                    "font-heading text-[20px] leading-[1.25] font-extrabold sm:text-[24px] lg:text-[32px]",
                    banner ? "text-white" : "text-fg-strong",
                  )}
                >
                  {view.name}
                </h1>
                <ProductChips
                  variant="eyebrow"
                  kind={view.kind}
                  login={login}
                  regions={steam ? [] : regions}
                  className="min-[861px]:hidden"
                />
              </div>
            </div>
            <ProductChips
              kind={view.kind}
              login={login}
              regions={steam ? [] : regions}
              className="max-[860px]:hidden"
            />
            {view.description ? (
              <p
                dir="auto"
                className={cn(
                  "text-[13.5px] leading-[1.7] min-[861px]:max-w-[62ch] min-[861px]:text-[15px]",
                  banner ? "text-white/88 min-[861px]:text-white" : "text-fg-body",
                )}
              >
                {view.description}
              </p>
            ) : null}
            {banner ? regionNote : null}
          </div>
          {banner ? null : regionNote}

          {/* Purchase steps */}
          <div className="mt-2 flex min-w-0 flex-col gap-3.5 [grid-area:flow] min-[861px]:mt-1 min-[861px]:self-stretch min-[861px]:[grid-area:auto] min-[861px]:[&>:last-child]:grow">
            {view.regions.length > 1 ? (
              <section id="step-region" className={cn(card, "scroll-mt-24")}>
                <StepHead n={++step} title={t("regionStep")} />
                <ChoiceChips
                  label={t("regionTitle")}
                  value={region?.id}
                  onValueChange={(id) => {
                    setRegionId(id);
                    const r = view.regions.find((x) => x.id === id);
                    setPkgId(firstChoice(r?.groups));
                    setNotice(null);
                  }}
                  // The API's order (the regions used in Egypt first), then the ones with nothing to buy now
                  choices={view.regions
                    .map((r) => {
                      const code = r.code.toUpperCase();
                      const short = tShort.has(code) ? tShort(code) : null;
                      const price = openingPackages(r.groups)[0]?.price;
                      return {
                        id: r.id,
                        label: short ?? r.name,
                        title: short ? r.name : undefined,
                        flag: r.code,
                        disabled: !price,
                        note: price ? (
                          <>
                            {ts("fromShort")} <bdi>{price.toLocaleString("en-US")}</bdi> {ts("currency")}
                          </>
                        ) : (
                          ts("unavailableShort")
                        ),
                      };
                    })
                    .sort((a, b) => Number(a.disabled) - Number(b.disabled))}
                />
                <RegionHelp gift={view.kind === "GIFT_CARD"} />
              </section>
            ) : null}

            {/* Nothing to buy here: what can be bought instead comes before the packages */}
            {soldOut && similar.length ? (
              <section aria-labelledby="instead-h" className={cn(card, "overflow-hidden")}>
                <h2 id="instead-h" className="mb-3.5 font-heading text-[18px] font-extrabold text-fg-strong">
                  {t("instead")}
                </h2>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {similar.slice(0, 4).map((p) => (
                    <li key={p.id} className="min-w-0">
                      <ProductCard product={p} sizes="(min-width: 640px) 190px, 42vw" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section id="step-package" className={cn(card, "scroll-mt-24")}>
              <StepHead n={numbered ? ++step : null} title={pkgTitle} />
              {region && steam ? (
                <EditionOptions
                  label={pkgTitle}
                  options={options}
                  value={pkgId}
                  onValueChange={(id) => {
                    setPkgId(id);
                    setNotice(null);
                  }}
                  cover={view.art}
                  wide={view.banner ?? view.art}
                />
              ) : region ? (
                <PackageOptions
                  key={`${region.id}-${restored}`}
                  variant="amount"
                  label={pkgTitle}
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

            {asksAccount ? (
              <section id="step-account" className={cn(card, "scroll-mt-24")}>
                <StepHead n={numbered ? ++step : null} title={t(steam ? "steam.title" : "accountTitle")} />
                <div className="flex flex-col gap-3.5">
                  <div className="rounded-[16px] bg-field-panel p-2 sm:rounded-[18px] sm:p-5">
                    <SavedAccounts productId={view.id} current={account.fields} onPick={pickSaved} />
                    <AccountFields
                      slug={view.slug}
                      playerCheck={view.playerCheck}
                      // The ID field keeps its own text: a new one is made when the saved choice is filled in
                      key={`${restored}-${picks}`}
                      fields={view.fields}
                      packageId={pkg?.id ?? firstBuyable}
                      initialServers={servers}
                      initialCountries={steamCountries}
                      price={total}
                      value={account}
                      onChange={onAccount}
                      errors={errors}
                    />
                  </div>
                  {/* A login product already explains itself in the password notice above: no second warning */}
                  {view.note && !login ? <Alert tone="warning" size="sm" title={view.note} /> : null}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </section>

      {/* Below: information and similar products */}
      <div className="container-page flex flex-col gap-[clamp(32px,4vw,48px)] pt-9 pb-12">
        {view.screenshots.length ? <GameScreenshots name={view.name} shots={view.screenshots} /> : null}
        {view.gameInfo ? (
          <GameSpecs info={view.gameInfo} art={view.banner?.src ?? view.art?.src ?? null} />
        ) : null}
        <div className="mx-auto w-full max-w-[900px]">
          <ProductInfo
            kind={view.kind}
            about={aboutText(view) || undefined}
            steps={view.steps}
            faqs={view.faqs}
          />
        </div>
        <ProductReviews slug={view.slug} first={view.reviews} />
        {similar.length && !soldOut ? (
          // Room around the cards for their shadows, which render-later would cut
          <section aria-labelledby="related-h" className="-mx-4 -mb-6 render-later px-4 pb-6">
            <h2
              id="related-h"
              className="mb-3.5 font-heading text-[20px] font-bold text-fg-strong lg:text-[24px]"
            >
              {t("related")}
            </h2>
            {/* One row: five that can be bought now; phones scroll it sideways */}
            {similarRow}
          </section>
        ) : null}
      </div>

      {/* Buy bar: once the packages and the summary are scrolled past (on phones it stands on the tab bar). The footer leaves room for it */}
      <div
        data-buy-bar
        inert={wide ? !passed : atBuy}
        className={cn(
          "fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 bg-surface/95 py-2.5 shadow-[0_-6px_24px_-12px_rgb(11_31_61/0.3)] backdrop-blur-md transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none md:bottom-0 md:pb-[calc(10px+env(safe-area-inset-bottom))]",
          !passed && "min-[861px]:invisible min-[861px]:translate-y-full",
          atBuy && "max-[860px]:invisible max-[860px]:translate-y-full",
        )}
      >
        <div className="container-page flex items-center gap-3 lg:gap-4">
          {barArt ? (
            <Image
              src={barArt.src}
              alt=""
              width={52}
              height={52}
              className="size-[52px] flex-none rounded-[12px] object-contain max-[359px]:hidden"
            />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col">
            <strong
              dir="auto"
              className="line-clamp-2 text-start text-[14px] leading-5 text-fg-strong lg:text-[16px] lg:leading-6"
            >
              {pkg?.name ?? view.name}
            </strong>
            <span
              dir="auto"
              className="truncate text-start text-[12.5px] leading-[18px] text-fg-muted lg:text-[14px]"
            >
              {pkg ? view.name : soldOut ? null : t("none")}
            </span>
          </div>
          {total !== null ? (
            <span className="flex flex-none flex-col items-end lg:flex-row-reverse lg:items-baseline lg:gap-2.5">
              {pkg?.compareAtPrice && pkg.compareAtPrice > total ? (
                <OldPrice value={pkg.compareAtPrice} className="leading-none" />
              ) : null}
              <Amount value={total} size="lg" className="font-heading font-extrabold" />
            </span>
          ) : null}
          <Button onClick={buy} disabled={soldOut} className="flex-none lg:min-w-[180px]">
            {t(soldOut ? "soldOut" : "buy")}
          </Button>
        </div>
        {notice ? <div className="container-page mt-2">{noticeLine}</div> : null}
      </div>
    </div>
  );
}
