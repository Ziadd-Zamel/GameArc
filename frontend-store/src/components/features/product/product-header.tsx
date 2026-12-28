"use client";

import * as React from "react";
import Image from "next/image";
import { ClockIcon, Gamepad2Icon, GiftIcon, GlobeIcon, InfoIcon, KeyRoundIcon, ZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { KindBadge } from "@/components/features/catalogue/kind-badge";
import { AREA, RegionList, RegionMark } from "@/components/features/catalogue/region";
import type { Artwork, Region } from "@/components/features/types";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";

/*
 * The top of a product page (from the old commerce kit, layout D).
 *  - ProductHeader: the product's artwork beside breadcrumbs, the name, its fact chips, a lead and a region note.
 *    With a `banner` the banner becomes the header's backdrop (HeroBackdrop) and the text turns white; without one it
 *    sits plainly on the page. Under 620px of width the artwork shrinks beside the title and the rest runs full width.
 *  - HeroBackdrop: a banner as a decorative backdrop (aria-hidden), shaded so text on it stays readable. It is
 *    cropped to fill, so nothing that must be read may sit in the banner file itself.
 *  - ProductChips: what the product is (type) and where it works (region), as small chips.
 *  - Banner: a banner shown whole, as a rounded figure.
 */
function HeroBackdrop({
  art,
  fill,
}: {
  art: Artwork;
  /** Fill its parent instead of the tall page backdrop. */ fill?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-x-0 top-0 -z-10 overflow-hidden bg-navy",
        fill
          ? "h-full"
          : "h-[480px] mask-[linear-gradient(180deg,#000_0%,#000_82%,transparent_100%)] min-[861px]:h-[clamp(560px,56vw,780px)] min-[861px]:mask-[linear-gradient(180deg,#000_0%,#000_62%,transparent_100%)]",
      )}
    >
      <Image
        src={art.src}
        alt=""
        fill
        sizes="100vw"
        priority
        fetchPriority="high"
        className="object-cover object-[50%_30%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_31_61/0.92)_0%,rgb(11_31_61/0.55)_25%,rgb(11_31_61/0.72)_55%,rgb(11_31_61/0.8)_100%)] min-[861px]:bg-[linear-gradient(90deg,rgb(11_31_61/0.5)_0%,rgb(11_31_61/0)_28%,rgb(11_31_61/0)_72%,rgb(11_31_61/0.5)_100%),linear-gradient(180deg,rgb(11_31_61/0.92)_0%,rgb(11_31_61/0.38)_22%,rgb(11_31_61/0.3)_50%,rgb(11_31_61/0.6)_100%)]" />
    </div>
  );
}

function Banner({ art, priority, className }: { art: Artwork; priority?: boolean; className?: string }) {
  return (
    <figure
      className={cn("overflow-hidden rounded-[clamp(12px,2vw,20px)] bg-[#0e1a33] shadow-sm", className)}
    >
      <Image
        src={art.src}
        alt={art.alt}
        width={art.width}
        height={art.height}
        sizes="(min-width: 1280px) 1240px, 100vw"
        priority={priority}
        className="block h-auto w-full"
      />
    </figure>
  );
}

const chip =
  "inline-flex h-[26px] items-center whitespace-nowrap gap-[5px] rounded-full bg-hover px-2.5 text-[12px] font-bold text-fg-body [&_svg]:size-[13px] [&_svg]:stroke-[2.4]";
const onDark =
  "group-data-[tone=banner]/ph:bg-white/14 group-data-[tone=banner]/ph:text-white group-data-[tone=banner]/ph:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] group-data-[tone=banner]/ph:backdrop-blur-[8px]";

/** Sold everywhere */
const WORLD = /^(GLB|GLOBAL|WW)$/i;

/** The product's facts as chips. Put inside a ProductHeader for the white-on-banner look. */
function ProductChips({
  kind,
  login,
  regions,
  variant = "chips",
  className,
}: {
  kind: ProductKind;
  /** A login top-up (the product asks for the game account password): said plainly, never "direct" */
  login?: boolean;
  regions: Region[];
  /** chips: the pills; eyebrow: the phone card's: the product card's badge, then a pill like it with where it works */
  variant?: "chips" | "eyebrow";
  className?: string;
}) {
  const t = useTranslations("Store");
  const gift = kind === "GIFT_CARD";
  const steam = kind === "STEAM_GAME";
  // As on the product card: countries first, up to four flags
  const flags = [
    ...regions.filter((r) => !AREA.test(r.code)),
    ...regions.filter((r) => AREA.test(r.code)),
  ].slice(0, 4);
  // Sold everywhere: a globe, not a flag
  const everywhere = regions.length === 1 && WORLD.test(regions[0].code);
  if (variant === "eyebrow")
    return (
      <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
        <KindBadge
          kind={kind}
          login={login}
          className="h-[22px] shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_2px_8px_rgb(4_12_32/0.16)]"
        />
        {/* The same white pill, so the two read as one row; two flags at most (none on the smallest
            phones when there are several), so they stay on one line */}
        {regions.length ? (
          <span className="inline-flex h-[22px] items-center gap-1 rounded-full bg-white/92 ps-[5px] pe-[7px] text-[12px] leading-none font-bold whitespace-nowrap text-navy shadow-[0_0_0_1px_rgb(11_31_61/0.08),0_2px_8px_rgb(4_12_32/0.16)]">
            <span className="sr-only">{t("region")}: </span>
            {everywhere ? (
              <GlobeIcon aria-hidden className="size-3.5 flex-none stroke-[2.4] text-royal" />
            ) : (
              <span
                aria-hidden
                className={cn("flex flex-none items-center", regions.length > 1 && "max-[379px]:hidden")}
              >
                {flags.slice(0, 2).map((r, i) => (
                  <RegionMark
                    key={r.code}
                    code={r.code}
                    className={cn(
                      "relative h-3 w-4 rounded-[2.5px] shadow-[0_0_0_1px_white] not-first:-ms-[2.5px]",
                      ["z-[2]", "z-[1]"][i],
                    )}
                  />
                ))}
              </span>
            )}
            {regions.length > 1 ? t("regions", { n: regions.length }) : regions[0].name}
          </span>
        ) : null}
      </div>
    );
  return (
    <ul className={cn("flex flex-wrap justify-start gap-1.5", className)}>
      <li className={cn(chip, "bg-royal text-white")}>
        {gift ? (
          <GiftIcon aria-hidden />
        ) : steam ? (
          <Gamepad2Icon aria-hidden />
        ) : login ? (
          <KeyRoundIcon aria-hidden />
        ) : (
          <ZapIcon aria-hidden />
        )}
        {gift ? t("gift") : steam ? t("steamGift") : login ? t("loginShort") : t("topup")}
      </li>
      {login && !gift ? (
        <li className={cn(chip, onDark)}>
          <ClockIcon aria-hidden />
          {t("loginTime")}
        </li>
      ) : null}
      {regions.length ? (
        <li className={cn(chip, onDark)}>
          <span className="sr-only">{t("region")}: </span>
          {everywhere ? (
            <>
              <GlobeIcon aria-hidden />
              {regions[0].name}
            </>
          ) : (
            <RegionList regions={regions} variant="summary" />
          )}
        </li>
      ) : null}
    </ul>
  );
}

type Crumb = { label: string; href?: string };

function ProductHeader({
  kind,
  name,
  art,
  banner,
  crumbs,
  crumbsLabel,
  crumbsMore,
  regions,
  lead,
  note,
  className,
}: {
  kind: ProductKind;
  name: string;
  art: Artwork | null;
  banner?: Artwork | null;
  /** Home → … → the product (the last item is the current page). */
  crumbs: Crumb[];
  crumbsLabel: string;
  /** The "…" button's label on phones ("Show full path"). */
  crumbsMore: string;
  regions: Region[];
  lead?: string;
  note?: string;
  className?: string;
}) {
  const gift = kind === "GIFT_CARD";
  const tone = banner ? "banner" : "plain";
  return (
    <header
      data-tone={tone}
      className={cn(
        "group/ph @container/ph relative isolate rounded-[18px]",
        banner
          ? "overflow-hidden px-[clamp(16px,3vw,32px)] pt-[22px] pb-[26px] @max-[620px]/ph:px-4 @max-[620px]/ph:pt-4 @max-[620px]/ph:pb-5"
          : "overflow-visible",
        className,
      )}
    >
      {banner ? <HeroBackdrop art={banner} fill /> : null}
      <div
        className={cn(
          "grid grid-cols-[200px_minmax(0,1fr)] grid-rows-[auto_auto_auto_auto_1fr] items-start gap-x-[clamp(20px,3vw,36px)] gap-y-2.5 [grid-template-areas:'art_crumbs''art_title''art_chips''art_lead''art_note']",
          "@max-[620px]/ph:grid-cols-[104px_minmax(0,1fr)] @max-[620px]/ph:grid-rows-none @max-[620px]/ph:items-center @max-[620px]/ph:gap-x-3.5 @max-[620px]/ph:[grid-template-areas:'crumbs_crumbs''art_title''art_chips''lead_lead''note_note']",
        )}
      >
        <div className="[grid-area:art]">
          {art ? (
            <Image
              src={art.src}
              alt={art.alt}
              width={art.width}
              height={art.height}
              sizes="(min-width: 1024px) 200px, 104px"
              priority
              className={cn(
                "block h-auto w-full rounded-[16px] @max-[620px]/ph:rounded-[12px]",
                banner
                  ? "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_26px_50px_-14px_rgb(0_0_0/0.6)]"
                  : "shadow-[0_18px_36px_-18px_rgb(11_31_61/0.45)]",
              )}
            />
          ) : (
            <span
              aria-hidden
              className={cn(
                "grid place-items-center rounded-[16px] bg-hover text-fg-muted [&>svg]:size-10",
                gift ? "aspect-[5/7]" : "aspect-[3/4]",
              )}
            >
              {gift ? <GiftIcon /> : <ZapIcon />}
            </span>
          )}
        </div>
        <Breadcrumb
          collapse
          aria-label={crumbsLabel}
          className={cn(
            "[grid-area:crumbs]",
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
                  {i === 1 ? <BreadcrumbEllipsis label={crumbsMore} /> : null}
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
            "font-heading text-[clamp(24px,3.2vw,34px)] leading-[1.2] font-extrabold text-fg-strong [grid-area:title] @max-[620px]/ph:self-end @max-[620px]/ph:text-[24px]",
            banner && "text-[clamp(28px,4vw,46px)] text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.35)]",
          )}
        >
          {name}
        </h1>
        <ProductChips
          kind={kind}
          regions={regions}
          className="[grid-area:chips] @max-[620px]/ph:self-start"
        />
        {lead ? (
          <p
            dir="auto"
            className={cn(
              "max-w-[62ch] text-[15px] leading-[1.7] text-fg-body [grid-area:lead]",
              banner && "text-white/88 [text-shadow:0_1px_10px_rgb(11_31_61/0.9)]",
            )}
          >
            {lead}
          </p>
        ) : null}
        {note ? (
          <p
            className={cn(
              "flex gap-2 text-[13px] leading-[1.6] text-fg-muted [grid-area:note] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:flex-none [&>svg]:text-royal",
              banner && "text-white/72 [text-shadow:0_1px_10px_rgb(11_31_61/0.9)] [&>svg]:text-lime",
            )}
          >
            <InfoIcon aria-hidden />
            {note}
          </p>
        ) : null}
      </div>
    </header>
  );
}

export { Banner, HeroBackdrop, ProductChips, ProductHeader };
