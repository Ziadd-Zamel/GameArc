"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { Price } from "@/components/features/catalogue/price";
import type { CatalogueProduct } from "@/components/features/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";

/*
 * Gift cards standing in 3D from one edge of the screen to the other, all turned towards the one in the middle, whose
 * colours light the page behind them and whose name, price and button stand below.
 *  - It turns by itself every 3.5 seconds; never while hovered, focused, off screen, hidden or under reduced motion,
 *    and no more once the visitor has turned it (swipe, drag, the arrows, or a click on a card at the side).
 *  - Every card's link is in the HTML; only the middle one opens, the others come to the middle first.
 */
const TURN = 3500;
/** Cards seen on each side of the middle one */
const SIDE = 5;

export default function Stage({ cards, children }: { cards: CatalogueProduct[]; children: React.ReactNode }) {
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
      className="relative isolate w-full overflow-hidden pb-6 lg:pb-8"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* The middle card's colours on the page, gone before the next section */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.55),#000_45%,transparent_96%)]"
      >
        {cards.map((c, i) =>
          Math.abs(place(i)) < 2 && c.art ? (
            <Image
              key={c.id}
              src={c.art.src}
              alt=""
              fill
              sizes="64px"
              className={cn(
                "scale-125 object-cover blur-[90px] brightness-150 saturate-200 transition-opacity duration-700",
                i === active ? "opacity-60 dark:opacity-45" : "opacity-0",
              )}
            />
          ) : null,
        )}
      </div>

      {children}

      <ul
        aria-label={t("title")}
        className="relative mt-5 h-[calc(var(--w)*1.4+26px)] cursor-grab touch-pan-y select-none [--w:196px] active:cursor-grabbing sm:[--w:220px] lg:mt-6 lg:[--w:256px] 2xl:[--w:272px]"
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
          const x = far ? side * (0.8 + (far - 1) * 0.56) : 0;
          return (
            <li
              key={c.id}
              style={{
                zIndex: SIDE + 1 - far,
                transform: `translateX(calc(-50% + var(--w) * ${x})) perspective(900px) rotateY(${side * -46}deg) scale(${far ? 0.9 : 1})`,
              }}
              className={cn(
                "absolute top-0 left-1/2 aspect-[5/7] w-(--w) transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:transition-none",
                far > SIDE && "pointer-events-none opacity-0",
              )}
            >
              <Link
                href={c.href}
                draggable={false}
                tabIndex={far ? -1 : undefined}
                onClick={(e) => {
                  if (!far && !dragged.current) return;
                  e.preventDefault();
                  if (!dragged.current) turn(i);
                }}
                className="relative block size-full overflow-hidden rounded-[18px] bg-sunken shadow-[0_34px_44px_-26px_rgb(6_18_40/0.75),0_0_0_1px_rgb(255_255_255/0.22)] outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid"
              >
                <Image
                  src={c.art!.src}
                  alt={c.name}
                  fill
                  draggable={false}
                  priority={far < 2}
                  sizes="(min-width: 1536px) 272px, (min-width: 1024px) 256px, 220px"
                  className="object-cover"
                />
              </Link>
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
            <div>
              <p className="line-clamp-1 font-heading text-[20px] font-extrabold text-fg-strong lg:text-[26px]">
                {current.name}
              </p>
              <Price amount={current.fromPrice!} was={current.compareAtPrice} size="lg" from />
            </div>
            <Link href={current.href} className={buttonVariants({ size: "lg", className: "px-9" })}>
              {t("action")}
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
