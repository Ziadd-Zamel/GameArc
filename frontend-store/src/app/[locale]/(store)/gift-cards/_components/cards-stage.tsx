"use client";

import * as React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import type { CatalogueProduct } from "@/components/features/types";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { afterLoad } from "@/lib/utils/after-load";

const TURN = 3000;

/*
 * A few large gift cards standing side by side in 3D on a floor that mirrors them, all turned towards the one in the
 * middle, whose colours softly light the page behind them and whose name stands below.
 *  - It turns by itself every 3 seconds, and goes on after a swipe or a drag. It waits only while the mouse is on the
 *    cards, a card has the keyboard's focus, or it is off screen or hidden; never turns under reduced motion.
 *  - One tap opens any card, the ones at the side too.
 */
export default function CardsStage({ cards }: { cards: CatalogueProduct[] }) {
  // Translation
  const t = useTranslations("Store.giftCardsPage");
  const rtl = isRtl(useLocale());

  // State
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  // The backgrounds of the cards beside the middle one, not seen yet, come once the page has loaded
  const [ready, setReady] = React.useState(false);
  const from = React.useRef<number | null>(null);
  const dragged = React.useRef(false);
  const count = cards.length;
  const current = cards[active];

  // Effects
  React.useEffect(() => afterLoad(() => setReady(true)), []);
  React.useEffect(() => {
    if (count < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden && (root.current?.getBoundingClientRect().bottom ?? 0) > 200)
        setActive((i) => (i + 1) % count);
    }, TURN);
    return () => clearInterval(id);
    // A swipe starts the three seconds again
  }, [active, count, paused]);

  // Functions
  const turn = (to: number) => setActive((to + count) % count);
  /** How many places a card stands from the middle, the short way round */
  const place = (i: number) => {
    const d = (i - active + count) % count;
    return d > count / 2 ? d - count : d;
  };

  return (
    <section ref={root} className="relative isolate w-full overflow-hidden pt-4 pb-6 lg:pt-7 lg:pb-8">
      {/* The middle card's colours on the page, calm, and gone before the next section */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.55),#000_45%,transparent_96%)]"
      >
        {cards.map((c, i) =>
          Math.abs(place(i)) < (ready ? 2 : 1) && c.art ? (
            <Image
              key={c.id}
              src={c.art.src}
              alt=""
              fill
              priority={i === 0}
              sizes="64px"
              className={cn(
                "scale-125 object-cover blur-[90px] brightness-150 saturate-150 transition-opacity duration-700 motion-reduce:transition-none",
                i === active ? "opacity-35 dark:opacity-30" : "opacity-0",
              )}
            />
          ) : null,
        )}
      </div>

      <h1 className="text-center font-heading text-[40px] leading-[1.3] font-extrabold text-fg-strong lg:text-[64px]">
        {t("title")}
      </h1>
      <p className="container-page mt-1 text-center text-[15px] font-semibold text-fg-body lg:mt-1 lg:text-[20px]">
        {t("subtitle")}
      </p>

      <ul
        aria-label={t("title")}
        className="relative mt-9 h-[calc(var(--w)*1.4+66px)] cursor-grab touch-pan-y select-none [--w:196px] active:cursor-grabbing sm:[--w:220px] lg:mt-11 lg:[--w:clamp(210px,(100svh-510px)/1.4,264px)] xl:[--w:clamp(210px,(100svh-510px)/1.4,312px)]"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={(e) => {
          from.current = e.clientX;
          dragged.current = false;
        }}
        onPointerMove={(e) => {
          if (from.current === null) return;
          const x = e.clientX - from.current;
          if (Math.abs(x) < 40) return;
          from.current = null;
          dragged.current = true;
          turn(active + (x < 0 !== rtl ? 1 : -1));
        }}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      >
        {cards.map((c, i) => {
          const at = place(i);
          const far = Math.abs(at);
          const side = Math.sign(at) * (rtl ? -1 : 1);
          const x = far ? side * (0.88 + (far - 1) * 0.6) : 0;
          return (
            <li
              key={c.id}
              style={{
                zIndex: count - far,
                transform: `translateX(calc(-50% + var(--w) * ${x})) perspective(900px) rotateY(${side * -42}deg) scale(${far ? 0.92 : 1.1})`,
              }}
              className="absolute top-0 left-1/2 aspect-[5/7] w-(--w) transition-transform duration-700 ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:transition-none"
            >
              <Link
                href={c.href}
                draggable={false}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                onClick={(e) => {
                  // The end of a drag is not a tap
                  if (dragged.current && e.detail) e.preventDefault();
                  dragged.current = false;
                }}
                className="relative block size-full overflow-hidden rounded-[18px] bg-sunken shadow-[0_14px_30px_-10px_rgb(6_18_40/0.65),0_0_0_1px_rgb(255_255_255/0.22)] outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid"
              >
                <Image
                  src={c.art!.src}
                  alt={c.name}
                  fill
                  draggable={false}
                  priority={far < 2}
                  sizes="(min-width: 1280px) 312px, (min-width: 640px) 264px, 216px"
                  className="object-cover"
                />
              </Link>
              {/* Its reflection on the floor */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-[calc(100%+3px)] h-[10%] overflow-hidden rounded-t-[18px] [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.32),transparent_95%)]"
              >
                <Image
                  src={c.art!.src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 312px, (min-width: 640px) 264px, 216px"
                  className="-scale-y-100 object-cover object-bottom"
                />
              </span>
            </li>
          );
        })}
      </ul>

      {current ? (
        <p className="container-page mt-1 line-clamp-1 text-center font-heading text-[22px] font-extrabold text-fg-strong lg:text-[30px]">
          {current.name}
        </p>
      ) : null}
    </section>
  );
}
