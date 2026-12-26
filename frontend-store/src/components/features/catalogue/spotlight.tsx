"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Price } from "@/components/features/catalogue/price";
import { AREA, RegionMark } from "@/components/features/catalogue/region";
import type { CatalogueProduct } from "@/components/features/types";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * The banner of a store page (top-ups, gift cards, gift games): up to five products, one at a time, each with its name,
 * the price it starts from and its button; the row of covers picks another.
 *  - look "art": the product's wide artwork fills the banner.
 *  - look "card": the gift card itself, whole and large, on a stage lit by its own colours.
 *  - It moves on by itself every 6 seconds until the visitor picks or swipes; never while hovered, focused, hidden,
 *    off screen or under reduced motion.
 *  - Every product's link is in the HTML; pictures after the first load once the page is ready.
 * Always the dark look, in both themes.
 */
export type SpotlightItem = CatalogueProduct & { wide: string | null };

const INTERVAL = 6000;
const THUMB = {
  TOPUP: "aspect-square w-[52px] sm:w-16 lg:w-[76px]",
  GIFT_CARD: "aspect-[5/7] w-[52px] sm:w-16 lg:w-[72px]",
  STEAM_GAME: "aspect-[2/3] w-[52px] sm:w-16 lg:w-[72px]",
} as const;

export default function Spotlight({
  title,
  subtitle,
  action,
  look,
  items,
}: {
  /** The page's h1 */
  title: string;
  subtitle: string;
  /** The button's words */
  action: string;
  look: "art" | "card";
  items: SpotlightItem[];
}) {
  // Translation
  const t = useTranslations("Store.spotlight");

  // State
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(0);
  const [picked, setPicked] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const touch = React.useRef<{ x: number; y: number } | null>(null);
  const card = look === "card";
  const count = items.length;

  // Effects
  React.useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(id);
  }, []);

  React.useEffect(() => {
    if (count < 2 || picked || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = window.setInterval(() => {
      const box = root.current?.getBoundingClientRect();
      if (!document.hidden && box && box.bottom > 120) setActive((i) => (i + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [count, picked, paused]);

  // Functions
  const pick = (i: number) => {
    setPicked(true);
    setReady(true);
    setActive((i + count) % count);
  };
  const swiped = (e: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    const to = e.changedTouches[0];
    if (!from || !to || count < 2) return;
    const x = to.clientX - from.x;
    if (Math.abs(x) < 45 || Math.abs(x) < Math.abs(to.clientY - from.y) * 1.5) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    pick(active + (x < 0 !== rtl ? 1 : -1));
  };

  const heading = (
    <div className="flex flex-col items-start gap-1.5 lg:gap-2.5">
      <h1 className="rounded-full bg-lime px-3.5 py-1 font-heading text-[15px] leading-6 font-bold text-navy lg:px-4 lg:text-[17px]">
        {title}
      </h1>
      <p className="text-[14px] leading-6 text-white/80 lg:text-[16px]">{subtitle}</p>
    </div>
  );

  return (
    <section
      ref={root}
      className="dark relative isolate w-full overflow-hidden bg-navy text-white"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY };
      }}
      onTouchEnd={swiped}
    >
      {/* The backdrop: the artwork, or the card's own colours */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 -z-10",
          card ? "bottom-0" : "h-[270px] sm:h-[380px] lg:h-full",
        )}
      >
        {items.map((p, i) => {
          const src = card ? p.art?.src : p.wide;
          return src && (i === 0 || ready) ? (
            <Image
              key={p.id}
              src={src}
              alt=""
              fill
              priority={i === 0 && !card}
              sizes={card ? "64px" : "(min-width: 1024px) 100vw, (min-width: 640px) 150vw, 215vw"}
              className={cn(
                "object-cover transition-opacity duration-700 motion-reduce:transition-none",
                card ? "scale-150 blur-[70px] saturate-150" : "object-[50%_30%]",
                i === active ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null;
        })}
        {card ? (
          <span className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-navy),rgb(11_31_61/0.45)_60%,rgb(11_31_61/0.55))]" />
        ) : (
          <>
            <span className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-navy)_2%,rgb(11_31_61/0.72)_30%,transparent_68%)]" />
            <span className="absolute inset-0 hidden bg-[linear-gradient(to_right,rgb(11_31_61/0.82),transparent_52%)] lg:block lg:rtl:bg-[linear-gradient(to_left,rgb(11_31_61/0.82),transparent_52%)]" />
          </>
        )}
      </div>

      <div
        className={cn(
          "container-page flex flex-col gap-5 pb-6 sm:pb-8 lg:pb-10",
          card
            ? "pt-5 sm:pt-8 lg:relative lg:min-h-[500px] lg:justify-between lg:pt-12"
            : "pt-[168px] sm:pt-[240px] lg:min-h-[500px] lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:pt-28",
        )}
      >
        {card ? heading : null}
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          {card ? null : heading}
          {/* Every product in the same place, only the chosen one showing: the banner never changes height */}
          <ul className="grid">
            {items.map((p, i) => (
              <li
                key={p.id}
                className={cn(
                  "[grid-area:1/1] transition-[opacity,visibility] duration-500 motion-reduce:transition-none",
                  i === active ? "visible opacity-100" : "invisible opacity-0",
                  card
                    ? "grid grid-cols-[132px_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-7 lg:block"
                    : "self-end",
                )}
              >
                {card && p.art ? (
                  <span className="relative block aspect-[5/7] overflow-hidden rounded-[5.5%/3.9%] shadow-[0_24px_50px_-14px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.14)] lg:absolute lg:end-[9%] lg:top-10 lg:bottom-10">
                    {i === 0 || ready ? (
                      <Image
                        src={p.art.src}
                        alt=""
                        fill
                        priority={i === 0}
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 180px, 132px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                ) : null}
                <div className="flex min-w-0 flex-col items-start gap-3 lg:gap-4">
                  <h2
                    dir="auto"
                    className={cn(
                      "line-clamp-3 font-heading leading-[1.15] font-extrabold text-white",
                      card
                        ? "text-[25px] sm:text-[36px] lg:max-w-[38rem] lg:text-[54px]"
                        : "text-[30px] sm:text-[40px] lg:max-w-[36rem] lg:text-[54px]",
                    )}
                  >
                    {p.name}
                  </h2>
                  {card ? <Countries regions={p.regions} /> : null}
                  <div
                    className={cn(
                      "flex w-full items-center gap-x-5 gap-y-3",
                      card ? "flex-wrap" : "justify-between sm:justify-start",
                    )}
                  >
                    {p.fromPrice !== null ? (
                      <Price amount={p.fromPrice} was={p.compareAtPrice} size="lg" from />
                    ) : null}
                    <Link
                      href={p.href}
                      tabIndex={i === active ? undefined : -1}
                      className={buttonVariants({ size: "lg" })}
                    >
                      {action}
                      <span className="sr-only">: {p.name}</span>
                      <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {count > 1 ? (
          <div role="group" aria-label={t("choose")} className="flex flex-none gap-2.5 lg:gap-3">
            {items.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={p.name}
                aria-pressed={i === active}
                onClick={() => pick(i)}
                className={cn(
                  "relative flex-none cursor-pointer overflow-hidden rounded-[12px] bg-white/10 outline-none transition-[opacity,box-shadow,translate] duration-200 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-white motion-reduce:transition-none",
                  THUMB[p.kind],
                  i === active
                    ? "-translate-y-1 shadow-[0_0_0_2px_var(--color-navy),0_0_0_4.5px_var(--color-lime)]"
                    : "opacity-70 hover:opacity-100",
                )}
              >
                {p.art ? <Image src={p.art.src} alt="" fill sizes="76px" className="object-cover" /> : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** The countries a card is sold for: the first thing to check before buying one */
function Countries({ regions }: { regions: CatalogueProduct["regions"] }) {
  const t = useTranslations("Store");
  const flags = regions.filter((r) => !AREA.test(r.code)).slice(0, 5);
  if (!flags.length) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] font-semibold text-white/85 lg:text-[15px]">
      <span aria-hidden className="flex gap-1">
        {flags.map((r) => (
          <RegionMark key={r.code} code={r.code} className="h-4 w-[22px] rounded-[3px]" />
        ))}
      </span>
      {regions.length > 1 ? t("regions", { n: regions.length }) : regions[0]!.name}
    </p>
  );
}
