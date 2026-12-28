"use client";

import * as React from "react";
import Image from "next/image";
import { GiftIcon, ThumbsUpIcon, TrophyIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount, OldPrice, Price, discountPct } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { afterLoad } from "@/lib/utils/after-load";

const TURN = 5000;
const CHIP =
  "inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-[13px] max-[379px]:px-2.5 max-[379px]:text-[12px] font-bold text-white [&>svg]:size-4 [&>svg]:flex-none";

export type StageGame = {
  id: string;
  name: string;
  href: string;
  /** The tall Steam cover */
  cover: string;
  wide: string | null;
  text: string | null;
  tags: string[];
  /** Its place in Steam's top sellers in Egypt; null when Steam's list is not known */
  rank: number | null;
  /** Steam's share of positive reviews */
  positive: number | null;
  price: number;
  was: number | null;
};

/*
 * The top of /gift-games: six best sellers as a row of tall covers, the middle one's name, words, price and button
 * beside it, on that game's own artwork, blurred and dark.
 *  - PC: as tall as the screen under the header, and a few pixels more: no line of the next section shows.
 *  - Phones: the covers first, then the words.
 *  - It moves on by itself every 5 seconds, also after a swipe. It waits while the mouse is on it (the button must not
 *    change under it), on keyboard focus, off screen and hidden; never moves under reduced motion.
 *  - Two covers show on each side. A tap on a cover only brings it to the middle: the button opens the game.
 */
export default function GamesStage({ games }: { games: StageGame[] }) {
  // Translation
  const t = useTranslations("Store.giftGamesPage");
  const ts = useTranslations("Store");
  const rtl = isRtl(useLocale());

  // State
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  // The backgrounds of the games beside the middle one, not seen yet, come once the page has loaded
  const [ready, setReady] = React.useState(false);
  const from = React.useRef<number | null>(null);
  const dragged = React.useRef(false);
  const count = games.length;

  // Effects
  React.useEffect(() => afterLoad(() => setReady(true)), []);
  React.useEffect(() => {
    if (count < 2 || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden && (root.current?.getBoundingClientRect().bottom ?? 0) > 200)
        setActive((i) => (i + 1) % count);
    }, TURN);
    return () => clearInterval(id);
    // A swipe starts the five seconds again
  }, [active, count, paused]);

  // Functions
  const turn = (to: number) => setActive((to + count) % count);
  /** How many places a cover stands from the middle, the short way round */
  const place = (i: number) => {
    const d = (i - active + count) % count;
    return d > count / 2 ? d - count : d;
  };

  return (
    <section
      ref={root}
      className="relative isolate flex w-full flex-col justify-center overflow-hidden lg:min-h-[min(calc(100svh-172px),1000px)]"
    >
      {/* The middle game's banner, softly blurred and darker under the words, gone before the next section */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000_50%,transparent_98%)]"
      >
        {games.map((g, i) =>
          Math.abs(place(i)) < (ready ? 2 : 1) ? (
            <Image
              key={g.id}
              src={g.wide ?? g.cover}
              alt=""
              fill
              priority={i === 0}
              // Half the size it fills on phones: the blur hides it
              sizes="(min-width: 1024px) 1200px, (min-width: 640px) 800px, 420px"
              className={cn(
                "scale-105 object-cover object-[50%_30%] blur-[4px] transition-opacity lg:blur-[6px] duration-700 motion-reduce:transition-none",
                i === active ? "opacity-90" : "opacity-0",
              )}
            />
          ) : null,
        )}
        <span className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_10_22/0.15),rgb(5_10_22/0.7)_48%)] lg:bg-[linear-gradient(to_right,rgb(5_10_22/0.74),rgb(5_10_22/0.55)_45%,rgb(5_10_22/0.2))] lg:rtl:bg-[linear-gradient(to_left,rgb(5_10_22/0.74),rgb(5_10_22/0.55)_45%,rgb(5_10_22/0.2))]" />
      </div>

      <div
        className="container-page flex flex-col gap-4 pt-5 pb-7 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-center lg:gap-10 lg:pt-12 lg:pb-14"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <ul
          aria-label={t("title")}
          className="relative h-[calc(var(--w)*1.5)] cursor-grab touch-pan-y select-none [--w:168px] active:cursor-grabbing sm:[--w:230px] lg:col-start-2 lg:row-start-1 lg:[--w:clamp(200px,(100svh-370px)/1.5,232px)] xl:[--w:clamp(220px,(100svh-370px)/1.5,290px)]"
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
          {games.map((g, i) => {
            const at = place(i);
            const far = Math.abs(at);
            const side = Math.sign(at) * (rtl ? -1 : 1);
            const x = far ? side * (0.48 + (far - 1) * 0.28) : 0;
            return (
              <li
                key={g.id}
                style={{
                  zIndex: count - far,
                  transform: `translateX(calc(-50% + var(--w) * ${x})) perspective(1100px) rotateY(${side * -14}deg) scale(${1 - far * 0.1})`,
                }}
                className={cn(
                  "absolute top-0 left-1/2 aspect-[2/3] w-(--w) transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,0.8,0.24,1)] motion-reduce:transition-none",
                  far > 2 && "pointer-events-none opacity-0",
                )}
              >
                <button
                  type="button"
                  aria-label={g.name}
                  aria-pressed={!far}
                  tabIndex={far > 2 ? -1 : undefined}
                  onClick={(e) => {
                    // The end of a drag is not a tap
                    if (!dragged.current || !e.detail) setActive(i);
                    dragged.current = false;
                  }}
                  className="relative block cursor-[inherit] size-full overflow-hidden rounded-[18px] bg-sunken shadow-[0_24px_50px_-14px_rgb(0_0_0/0.85),0_0_0_1px_rgb(255_255_255/0.14)] outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid lg:rounded-[22px]"
                >
                  <Image
                    src={g.cover}
                    alt=""
                    fill
                    draggable={false}
                    priority={far < 2}
                    sizes="(min-width: 1024px) 310px, (min-width: 640px) 230px, 168px"
                    className="object-cover"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0 bg-black transition-opacity duration-700 motion-reduce:transition-none",
                      far === 0 ? "opacity-0" : far === 1 ? "opacity-35" : "opacity-60",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex min-w-0 flex-col gap-2 lg:col-start-1 lg:row-start-1 lg:gap-4">
          <h1 className="sr-only">{t("title")}</h1>
          {/* Every game in the same place, only the middle one showing: the page never jumps. A shorter one is centred */}
          <ul className="grid">
            {games.map((g, i) => (
              <li
                key={g.id}
                className={cn(
                  "flex min-w-0 flex-col items-start gap-2.5 transition-[opacity,visibility] duration-500 [grid-area:1/1] motion-reduce:transition-none lg:justify-center lg:gap-5",
                  i === active ? "visible opacity-100" : "invisible opacity-0",
                )}
              >
                <p className="flex flex-wrap gap-2 lg:gap-1.5">
                  {g.rank ? (
                    <span className={cn(CHIP, "bg-lime text-navy")}>
                      <TrophyIcon aria-hidden />
                      {t("rank", { n: g.rank })}
                    </span>
                  ) : null}
                  {g.tags.map((tag, n) => (
                    <span key={tag} className={cn(CHIP, n && "max-sm:hidden")}>
                      {tag}
                    </span>
                  ))}
                </p>
                <h2 className="line-clamp-2 font-heading text-[32px] leading-[1.2] font-extrabold text-fg-strong lg:text-[56px]">
                  {g.name}
                </h2>
                {g.text ? (
                  <p className="line-clamp-2 max-w-[34rem] text-[15px] leading-6.5 text-fg-body lg:text-[18px] lg:line-clamp-3 lg:leading-8">
                    {g.text}
                  </p>
                ) : null}
                <div className="mt-1 flex w-full flex-col items-start gap-3 lg:mt-2 lg:gap-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-[380px]:gap-x-4 lg:gap-x-5">
                    {g.was ? (
                      <>
                        <span
                          aria-hidden
                          dir="ltr"
                          className="font-heading text-[30px] leading-none min-[380px]:text-[38px] font-extrabold text-lime tabular-nums lg:text-[42px] xl:text-[60px]"
                        >
                          -{discountPct(g.price, g.was)}%
                        </span>
                        <span className="flex flex-col gap-[3px]">
                          <OldPrice
                            value={g.was}
                            size="sm"
                            className="self-start lg:[&_[data-slot=amount]]:text-[18px]"
                          />
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1.5 min-[380px]:gap-x-3 lg:gap-x-4">
                            <span>
                              <span className="sr-only">{ts("now")} </span>
                              <Amount
                                value={g.price}
                                size="xl"
                                className="leading-[1.1] lg:text-[28px] xl:text-[36px]"
                              />
                            </span>
                            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-lime/15 px-3 text-[13px] font-bold text-lime lg:h-8 lg:px-3.5 lg:text-[15px] [&_[data-slot=amount-cur]]:text-inherit [&_[data-slot=amount]]:text-[length:inherit] [&_[data-slot=amount]]:text-inherit">
                              {ts("save")} <Amount value={g.was - g.price} />
                            </span>
                          </span>
                        </span>
                      </>
                    ) : (
                      <Price
                        amount={g.price}
                        size="xl"
                        from
                        className="lg:[&_[data-slot=price-now]_[data-slot=amount]]:text-[38px]"
                      />
                    )}
                    {g.positive ? (
                      <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-fg-body lg:text-[15px]">
                        <ThumbsUpIcon aria-hidden className="size-4 text-lime" />
                        {t("positive", { n: g.positive })}
                      </span>
                    ) : null}
                  </div>
                  <Link
                    href={g.href}
                    tabIndex={i === active ? undefined : -1}
                    className={buttonVariants({
                      size: "lg",
                      className: "w-full sm:w-auto sm:px-10",
                    })}
                  >
                    <GiftIcon aria-hidden />
                    {t("buy")}
                    <span className="sr-only">: {g.name}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
