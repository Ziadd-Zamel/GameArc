"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Amount, Price } from "@/components/features/catalogue/price";
import type { SpotlightItem } from "@/components/features/catalogue/spotlight";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { pickPackage } from "@/lib/purchase/picked-package";

/*
 * The top of /top-ups: a stage of framed game artwork, whole and in full colour, the games before and after showing at
 * both sides; the page behind takes the colours of the game in front. Under it, that game's cover, name and a few real
 * packages: one tap opens the game with that package chosen.
 *  - Moves on by itself every 7 seconds until the visitor picks or swipes; never while hovered, focused, hidden,
 *    off screen or under reduced motion.
 */
export type HeroGame = SpotlightItem & {
  slug: string;
  /** The portrait cover, with the game's logo */
  cover: string | null;
  packs: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    badge: PackageBadge | null;
    best: boolean;
    /** Left out on phones */
    extra: boolean;
  }[];
};

const INTERVAL = 7000;

export default function TopupsHero({ games }: { games: HeroGame[] }) {
  // Translation
  const t = useTranslations("Store.topupsPage");
  const ts = useTranslations("Store");

  // State
  const root = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState(0);
  const [picked, setPicked] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const touch = React.useRef<{ x: number; y: number } | null>(null);
  const count = games.length;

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
      if (!document.hidden && box && box.bottom > 160) setActive((i) => (i + 1) % count);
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
  /** How far a game is from the one in front, the short way round: -1 before it, 1 after it */
  const away = (i: number) => {
    const d = (i - active + count) % count;
    return d > count / 2 ? d - count : d;
  };

  return (
    <section
      ref={root}
      className="relative isolate w-full overflow-hidden pb-6 lg:pb-9"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY };
      }}
      onTouchEnd={swiped}
    >
      {/* The colours of the game in front (its cover is richer than the wide artwork), down to the middle of the panel */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 bottom-[190px] -z-10 overflow-hidden bg-navy lg:bottom-[104px]"
      >
        {games.map((g, i) =>
          (g.cover ?? g.wide) && (i === 0 || ready) ? (
            <Image
              key={g.id}
              src={(g.cover ?? g.wide)!}
              alt=""
              fill
              sizes="64px"
              className={cn(
                "scale-125 object-cover blur-[60px] brightness-[0.72] saturate-[2] transition-opacity duration-700 motion-reduce:transition-none",
                i === active ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null,
        )}
      </div>

      <div className="container-page flex items-center justify-between gap-8 pt-5 pb-4 lg:pt-7 lg:pb-5">
        <div className="min-w-0 text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]">
          <h1 className="font-heading text-[26px] leading-[1.25] font-extrabold lg:text-[38px]">
            {t("title")}
          </h1>
          <p className="text-[14px] leading-6 font-medium text-white/90 lg:text-[16px]">{t("subtitle")}</p>
        </div>
        <Picker
          games={games}
          active={active}
          pick={pick}
          label={ts("spotlight.choose")}
          className="max-lg:hidden"
        />
      </div>

      {/* The stage */}
      <div className="container-page">
        <div className="relative aspect-[16/10] w-full sm:aspect-[2.3] lg:aspect-[3.05]">
          {games.map((g, i) => {
            const d = away(i);
            const near = Math.abs(d) <= 1;
            return (
              <div
                key={g.id}
                style={{ "--away": d } as React.CSSProperties}
                className={cn(
                  "absolute inset-0 overflow-hidden rounded-[22px] bg-navy transition-[translate,scale,opacity,filter,visibility] duration-700 ease-[cubic-bezier(0.22,0.9,0.24,1)] motion-reduce:transition-none lg:rounded-[30px]",
                  "translate-x-[calc(var(--away)*(100%+10px))] lg:translate-x-[calc(var(--away)*(100%+22px))] rtl:translate-x-[calc(var(--away)*(-100%-10px))] lg:rtl:translate-x-[calc(var(--away)*(-100%-22px))]",
                  d === 0
                    ? "z-10 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.65),0_0_0_1px_rgb(255_255_255/0.22)]"
                    : "scale-y-[0.88] brightness-[0.6]",
                  near ? "visible opacity-100" : "invisible opacity-0",
                )}
              >
                {g.wide && (i === 0 || ready) ? (
                  <Image
                    src={g.wide}
                    alt=""
                    fill
                    priority={i === 0}
                    sizes="(min-width: 1240px) 1192px, (min-width: 640px) 100vw, 200vw"
                    className="object-cover"
                  />
                ) : null}
                {d === 0 ? (
                  <Link href={g.href} tabIndex={-1} aria-hidden className="absolute inset-0" />
                ) : (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    onClick={() => pick(i)}
                    className="absolute inset-0 cursor-pointer"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* The game in front. Every game keeps the same place, so the page never moves */}
        <ul className="relative z-20 -mt-9 grid sm:-mt-12 lg:-mt-16 lg:px-9">
          {games.map((g, i) => (
            <li
              key={g.id}
              className={cn(
                "mx-2.5 flex flex-col gap-3.5 rounded-[22px] bg-raised p-3.5 text-fg-strong shadow-[0_0_0_1px_var(--card-edge),0_14px_34px_-18px_rgb(11_31_61/0.45)] transition-[opacity,visibility] duration-500 [grid-area:1/1] motion-reduce:transition-none sm:mx-5 lg:mx-0 lg:flex-row lg:items-center lg:gap-5 lg:rounded-[26px] lg:p-4 lg:pe-6",
                i === active ? "visible opacity-100" : "invisible opacity-0",
              )}
            >
              <div className="flex items-center gap-3.5 lg:w-[290px] lg:flex-none lg:gap-4">
                {(g.cover ?? g.art?.src) ? (
                  <span className="relative -mt-10 block aspect-[3/4] w-[76px] flex-none overflow-hidden rounded-[14px] bg-navy shadow-[0_0_0_3px_var(--bg-raised),0_14px_26px_-10px_rgb(0_0_0/0.6)] lg:-my-1 lg:-mt-14 lg:w-[112px] lg:rounded-[18px]">
                    <Image
                      src={(g.cover ?? g.art?.src)!}
                      alt=""
                      fill
                      priority={i === 0}
                      sizes="112px"
                      className="object-cover"
                    />
                  </span>
                ) : null}
                <div className="min-w-0">
                  <h2
                    dir="auto"
                    className="line-clamp-2 font-heading text-[20px] leading-[1.25] font-extrabold lg:text-[25px]"
                  >
                    {g.name}
                  </h2>
                  {g.fromPrice !== null ? (
                    <Price amount={g.fromPrice} was={g.compareAtPrice} size="sm" from className="mt-1" />
                  ) : null}
                </div>
              </div>

              {g.packs.length ? (
                <ul className="grid min-w-0 flex-1 grid-cols-3 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none lg:gap-2.5">
                  {g.packs.map((p) => (
                    <li key={p.id} className={cn("relative min-w-0", p.extra && "max-sm:hidden")}>
                      <Link
                        href={g.href}
                        onClick={() => pickPackage(g.slug, p.id)}
                        className={cn(
                          "flex h-full flex-col items-center gap-1 rounded-[16px] px-1.5 pt-3.5 pb-2.5 text-center outline-none transition-[background-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:bg-accent-subtle hover:shadow-[inset_0_0_0_1.5px_var(--accent-solid)] focus-visible:shadow-[inset_0_0_0_2px_var(--accent-solid)] motion-reduce:transition-none",
                          p.badge
                            ? "bg-[#fff1e8] shadow-[inset_0_0_0_1.5px_#ff8a4c] dark:bg-[#ff8a4c]/12"
                            : p.best
                              ? "bg-lime-subtle shadow-[inset_0_0_0_1.5px_var(--color-lime)]"
                              : "bg-sunken",
                        )}
                      >
                        {p.badge || p.best ? (
                          <span
                            className={cn(
                              "absolute inset-x-0 -top-2.5 mx-auto w-fit rounded-full px-2 text-[11px] leading-[20px] font-bold whitespace-nowrap",
                              p.badge
                                ? "bg-[linear-gradient(90deg,#c2410c,#d9480f)] text-white"
                                : "bg-lime text-navy",
                            )}
                          >
                            {p.badge ? ts(`badge.${p.badge}`) : ts("bestValue")}
                          </span>
                        ) : null}
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt=""
                            width={40}
                            height={40}
                            className="size-8 object-contain lg:size-9"
                          />
                        ) : null}
                        <span className="line-clamp-2 text-[12.5px] leading-[1.35] font-semibold text-fg-body lg:text-[13.5px]">
                          {p.name}
                        </span>
                        <Amount value={p.price} size="sm" className="mt-auto" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              <Link
                href={g.href}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "max-lg:w-full",
                  !g.packs.length && "lg:ms-auto",
                )}
              >
                {t("action")}
                <span className="sr-only">: {g.name}</span>
                <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
        <Picker
          games={games}
          active={active}
          pick={pick}
          label={ts("spotlight.choose")}
          className="justify-center pt-4 lg:hidden"
        />
      </div>
    </section>
  );
}

function Picker({
  games,
  active,
  pick,
  label,
  className,
}: {
  games: HeroGame[];
  active: number;
  pick: (i: number) => void;
  label: string;
  className?: string;
}) {
  if (games.length < 2) return null;
  return (
    <div role="group" aria-label={label} className={cn("flex flex-none gap-2.5 lg:gap-3", className)}>
      {games.map((g, i) => (
        <button
          key={g.id}
          type="button"
          aria-label={g.name}
          aria-pressed={i === active}
          onClick={() => pick(i)}
          className={cn(
            "relative size-[50px] flex-none cursor-pointer overflow-hidden rounded-[15px] bg-navy outline-none transition-[scale,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-royal motion-reduce:transition-none lg:size-[62px] lg:rounded-[18px]",
            i === active
              ? "scale-105 shadow-[0_0_0_3px_var(--color-lime),0_8px_18px_-8px_rgb(0_0_0/0.6)]"
              : "shadow-[0_0_0_1.5px_rgb(255_255_255/0.5)] hover:scale-105",
          )}
        >
          {g.art ? <Image src={g.art.src} alt="" fill sizes="62px" className="object-cover" /> : null}
        </button>
      ))}
    </div>
  );
}
