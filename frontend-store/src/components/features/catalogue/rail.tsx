"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

/*
 * Rail (ported from the approved `section.tsx`): a horizontal row of cards that scrolls sideways with snap, swiped on
 * phones, with previous/next arrows from md that only show when the row overflows and turn off at each end.
 * RTL-aware: Arabic starts on the right and "next" moves left (browsers report a negative scrollLeft in RTL, so the
 * edges compare absolute values). The page never scrolls, only the row.
 *  - `heading` puts the kit's SectionHeading above the row, with the arrows after its action (a "View all" link).
 *  - Each child is one item; `itemClassName` sets the item widths (base = phone).
 */
function useRail() {
  const [el, setEl] = React.useState<HTMLUListElement | null>(null);
  const [edges, setEdges] = React.useState({ start: true, end: true });

  const update = React.useCallback(() => {
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: pos < 4, end: pos > max - 4 });
  }, [el]);

  React.useEffect(() => {
    if (!el) return;
    // ResizeObserver calls update once on observe, so the edges are right from the start
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [el, update]);

  const go = React.useCallback(
    (step: 1 | -1) => {
      if (!el) return;
      const rtl = getComputedStyle(el).direction === "rtl";
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({
        left: el.clientWidth * 0.85 * step * (rtl ? -1 : 1),
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [el],
  );

  return { setRef: setEl, edges, prev: () => go(-1), next: () => go(1) };
}

function Rail({
  label,
  heading,
  itemClassName,
  className,
  children,
}: {
  /** Names the list and the arrows for screen readers. */
  label: string;
  heading?: {
    id?: string;
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    action?: React.ReactNode;
  };
  itemClassName?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("Store.rail");
  const { setRef, edges, prev, next } = useRail();
  const scrolls = !(edges.start && edges.end);

  const arrows = scrolls ? (
    <div role="group" aria-label={label} className="hidden items-center gap-2 md:flex">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={t("previous")}
        onClick={prev}
        disabled={edges.start}
      >
        <ChevronRightIcon className="ltr:rotate-180" />
      </Button>
      <Button variant="outline" size="icon-sm" aria-label={t("next")} onClick={next} disabled={edges.end}>
        <ChevronLeftIcon className="ltr:rotate-180" />
      </Button>
    </div>
  ) : null;

  const row = (
    // The row bleeds to the screen edge on phones so the next card peeks in; the page gutter stays as padding
    <ul
      ref={setRef}
      aria-label={label}
      className={cn(
        "-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto overscroll-x-contain px-gutter pt-1 pb-3 sm:-mx-gutter-sm sm:scroll-px-gutter-sm sm:gap-4 sm:px-gutter-sm lg:mx-0 lg:scroll-px-0 lg:gap-5 lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {React.Children.map(children, (child) =>
        child ? (
          <li
            className={cn("flex-none snap-start max-sm:nth-[n+4]:after-load [--later-h:0px]", itemClassName)}
          >
            {child}
          </li>
        ) : null,
      )}
    </ul>
  );

  const head = heading ? (
    <SectionHeading
      id={heading.id}
      title={heading.title}
      subtitle={heading.subtitle}
      action={
        heading.action || arrows ? (
          <div className="flex items-center gap-3">
            {heading.action}
            {arrows}
          </div>
        ) : undefined
      }
    />
  ) : null;

  return (
    <>
      {head}
      {row}
    </>
  );
}

export { Rail, useRail };
