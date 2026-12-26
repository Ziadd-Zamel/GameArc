"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import type { CatalogueProduct } from "@/components/features/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";

const TURN = 3500;

/** A calm take on each card's brand colour, by the end of its address; dark enough for white text */
const COLOURS: Record<string, string> = {
  "playstation-store": "bg-[#24478f]",
  "steam-wallet": "bg-[#23506e]",
  "google-play": "bg-[#8c4541]",
  "apple-gift-card": "bg-[#5f4a99]",
  xbox: "bg-[#2c6036]",
};
const colourOf = (href: string) => COLOURS[href.split("/").pop() ?? ""] ?? "bg-[#24478f]";

/** Widths of the arcs behind the cards */
const ARCS = ["w-[560px]", "w-[900px]", "w-[1260px]", "w-[1640px]", "w-[2060px]"];

/*
 * A few large gift cards standing side by side in 3D on a floor that mirrors them, all turned towards the one in the
 * middle, whose name and button stand below. The whole section wears that card's colour, with wide arcs behind.
 *  - It turns by itself every 3.5 seconds; never while hovered, focused, off screen, hidden or under reduced motion,
 *    and no more once the visitor has turned it (swipe, drag, the arrows).
 *  - From lg the cards fit the screen's height, so the button is seen without scrolling.
 *  - One tap opens any card, the ones at the side too.
 */
export default function CardsStage({ cards }: { cards: CatalogueProduct[] }) {
  // Translation
  const t = useTranslations("Store.giftCardsPage");
  const tc = useTranslations("Store.category");
  const rtl = isRtl(useLocale());

  // State
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(0);
  const [turned, setTurned] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const from = React.useRef<number | null>(null);
  const dragged = React.useRef(false);
  const count = cards.length;
  const current = cards[active];

  // Effects
  React.useEffect(() => {
    if (count < 2 || turned || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden && (root.current?.getBoundingClientRect().bottom ?? 0) > 200)
        setActive((i) => (i + 1) % count);
    }, TURN);
    return () => clearInterval(id);
  }, [count, turned, paused]);

  // Functions
  const turn = (to: number) => {
    setTurned(true);
    setActive((to + count) % count);
  };
  /** How many places a card stands from the middle, the short way round */
  const place = (i: number) => {
    const d = (i - active + count) % count;
    return d > count / 2 ? d - count : d;
  };

  return (
    <section
      ref={root}
      className="relative isolate w-full overflow-hidden pt-4 pb-11 lg:pt-6 lg:pb-16"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* The middle card's colour, ending in an arc */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden [border-radius:0_0_50%_50%/0_0_26px_26px] lg:[border-radius:0_0_50%_50%/0_0_60px_60px]"
      >
        {cards.map((c, i) => (
          <span
            key={c.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
              colourOf(c.href),
              i !== active && "opacity-0",
            )}
          />
        ))}
        {ARCS.map((width) => (
          <span
            key={width}
            className={cn(
              "absolute top-[48%] left-1/2 aspect-square -translate-1/2 rounded-full bg-white/4 ring-1 ring-white/8",
              width,
            )}
          />
        ))}
      </div>

      <h1 className="text-center font-heading text-[40px] leading-[1.3] font-extrabold text-white lg:text-[64px]">
        {t("title")}
      </h1>
      <p className="container-page mt-1 text-center text-[15px] font-semibold text-white lg:mt-1 lg:text-[20px]">
        {t("subtitle")}
      </p>

      <ul
        aria-label={t("title")}
        className="relative mt-5 h-[calc(var(--w)*1.4+52px)] cursor-grab touch-pan-y select-none [--w:196px] active:cursor-grabbing sm:[--w:220px] lg:mt-6 lg:[--w:clamp(210px,(100svh-575px)/1.4,264px)] xl:[--w:clamp(210px,(100svh-575px)/1.4,312px)]"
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
          const x = far ? side * (0.86 + (far - 1) * 0.74) : 0;
          return (
            <li
              key={c.id}
              style={{
                zIndex: count - far,
                transform: `translateX(calc(-50% + var(--w) * ${x})) perspective(900px) rotateY(${side * -42}deg) scale(${far ? 0.92 : 1})`,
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
                  sizes="(min-width: 1280px) 312px, 264px"
                  className="object-cover"
                />
              </Link>
              {/* Its reflection on the floor */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-[calc(100%+3px)] h-[10%] overflow-hidden rounded-t-[18px] [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.5),transparent_95%)]"
              >
                <Image
                  src={c.art!.src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 312px, 264px"
                  className="-scale-y-100 object-cover object-bottom"
                />
              </span>
            </li>
          );
        })}
      </ul>

      {current ? (
        <div className="container-page mt-1 flex items-center justify-center gap-3 lg:gap-7">
          <Button
            variant="outline"
            size="icon-lg"
            aria-label={tc("previous")}
            onClick={() => turn(active - 1)}
          >
            <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2.5 text-center sm:max-w-[420px]">
            <p className="line-clamp-1 font-heading text-[20px] font-extrabold text-white lg:text-[30px]">
              {current.name}
            </p>
            <Link href={current.href} className={buttonVariants({ size: "lg", className: "px-9" })}>
              {t("buy")}
              <span className="sr-only">: {current.name}</span>
            </Link>
          </div>
          <Button variant="outline" size="icon-lg" aria-label={tc("next")} onClick={() => turn(active + 1)}>
            <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
        </div>
      ) : null}
    </section>
  );
}
