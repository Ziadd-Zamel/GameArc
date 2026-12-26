"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import type { CatalogueProduct } from "@/components/features/types";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";

const TURN = 3500;

/*
 * The top of /gift-cards: the biggest cards standing in 3D on a round lime stage, turned towards the one in the middle,
 * whose name is written on the stage's floor.
 *  - One tap opens any card, the ones at the side too. A swipe, a drag or the arrows bring another to the middle.
 *  - It turns by itself until the visitor turns it; it rests while pointed at or focused, off screen, in a hidden tab
 *    and under reduced motion.
 *  - From lg the cards fit the screen's height, so the middle one's name is seen without scrolling.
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
      className="relative w-full overflow-hidden pt-4 pb-2 lg:pt-7"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h1 className="text-center font-heading text-[40px] leading-[1.3] font-extrabold text-fg-strong lg:text-[60px]">
        {t("title")}
      </h1>

      <div className="relative isolate mt-4 [--w:206px] sm:[--w:226px] lg:mt-5 lg:[--w:clamp(200px,(100svh-450px)/1.4,300px)]">
        <ul
          aria-label={t("title")}
          className="relative z-10 h-[calc(var(--w)*1.4)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
          onPointerDown={(e) => {
            from.current = e.clientX;
            dragged.current = false;
          }}
          onPointerMove={(e) => {
            if (from.current === null) return;
            const x = e.clientX - from.current;
            if (Math.abs(x) < 32) return;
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
            const x = far ? side * (0.86 + (far - 1) * 0.7) : 0;
            return (
              <li
                key={c.id}
                style={{
                  zIndex: count - far,
                  transform: `translateX(calc(-50% + var(--w) * ${x})) perspective(900px) rotateY(${side * -34}deg) scale(${far ? 0.88 : 1})`,
                }}
                className="absolute top-0 left-1/2 aspect-[5/7] w-(--w) origin-[50%_92%] transition-transform duration-700 ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:transition-none"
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
                  className="relative block size-full overflow-hidden rounded-[16px] bg-navy shadow-[0_18px_26px_-10px_rgb(11_31_61/0.6)] outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid lg:rounded-[20px] dark:ring-1 dark:ring-white/20"
                >
                  <Image
                    src={c.art!.src}
                    alt={c.name}
                    fill
                    draggable={false}
                    priority={far < 2}
                    loading={far < 2 ? undefined : "eager"}
                    sizes="(min-width: 1024px) 300px, 226px"
                    className="object-cover"
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* The stage: its floor, its edge, and the middle card's name on it */}
        <div className="relative mx-auto -mt-[54px] h-[164px] w-[124%] -translate-x-[9.7%] sm:w-[96%] sm:translate-x-0 lg:-mt-[84px] lg:h-[226px] lg:max-w-[1240px] rtl:translate-x-[9.7%] rtl:sm:translate-x-0">
          <span
            aria-hidden
            className="absolute inset-x-0 top-4 bottom-0 rounded-[50%] bg-[#86b01f] lg:top-6"
          />
          <span aria-hidden className="absolute inset-x-0 top-0 bottom-4 rounded-[50%] bg-lime lg:bottom-6" />
          <div className="absolute inset-x-0 top-[66px] flex items-center justify-center gap-2 lg:top-[108px] lg:gap-5">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={tc("previous")}
              onClick={() => turn(active - 1)}
            >
              <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" />
            </Button>
            <p className="grid w-[212px] text-center font-heading text-[21px] leading-[1.3] font-extrabold whitespace-nowrap text-navy lg:w-[440px] lg:text-[36px]">
              {cards.map((c, i) => (
                <span
                  key={c.id}
                  aria-hidden={i !== active}
                  className={cn(
                    "col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none",
                    i !== active && "opacity-0",
                  )}
                >
                  {c.name}
                </span>
              ))}
            </p>
            <Button variant="outline" size="icon-lg" aria-label={tc("next")} onClick={() => turn(active + 1)}>
              <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
