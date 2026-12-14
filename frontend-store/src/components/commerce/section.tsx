"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ds/button";
import { Link } from "@/i18n/navigation";
import { useCommerce } from "./i18n";

/* ---------------------------------------------- Rail control ---------------------------------------------- */

/**
 * Scroll state of a horizontal rail. RTL-aware: in Arabic the rail starts on the right and "next" moves left
 * (Chrome and Firefox report negative scrollLeft in RTL; we compare absolute values).
 */
export function useRail() {
  const [el, setEl] = useState<HTMLUListElement | null>(null);
  const { dir } = useCommerce();
  const [edges, setEdges] = useState({ start: true, end: false });
  const update = useCallback(() => {
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: pos < 4, end: pos > max - 4 });
  }, [el]);
  useEffect(() => {
    if (!el) return;
    // ResizeObserver calls update once on observe, so the edges are right from the start.
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [el, update]);
  const go = useCallback(
    (step: 1 | -1) => {
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const amount = el.clientWidth * 0.85 * step * (dir === "rtl" ? -1 : 1);
      el.scrollBy({ left: amount, behavior: reduce ? "auto" : "smooth" });
    },
    [dir, el],
  );
  return { setRef: setEl, edges, prev: () => go(-1), next: () => go(1) };
}

export function RailArrows({ edges, prev, next, label }: { edges: { start: boolean; end: boolean }; prev: () => void; next: () => void; label: string }) {
  const { t } = useCommerce();
  return (
    <div className="cm-arrows" role="group" aria-label={label}>
      <IconButton label={t.prev} size="sm" variant="outline" onClick={prev} disabled={edges.start}>
        <ChevronLeft className="ds-dir" aria-hidden="true" />
      </IconButton>
      <IconButton label={t.next} size="sm" variant="outline" onClick={next} disabled={edges.end}>
        <ChevronRight className="ds-dir" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

/* ---------------------------------------------- Section heading ---------------------------------------------- */

/**
 * Section heading for open storefront sections (no bordered box around the section). One component, optional
 * parts: subtitle, product count, a View all link, tabs, carousel arrows, or the featured treatment.
 */
export function SectionHeader({
  title,
  subtitle,
  count,
  viewAll,
  tabs,
  arrows,
  featured,
  kicker,
  id,
  level = 2,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  viewAll?: { href: string; label?: string };
  tabs?: ReactNode;
  arrows?: ReactNode;
  featured?: boolean;
  kicker?: string;
  id?: string;
  level?: 2 | 3;
}) {
  const { t } = useCommerce();
  const H = `h${level}` as "h2" | "h3";
  return (
    <div className="cm-sh" data-featured={featured || undefined}>
      <div className="cm-sh__text">
        {kicker ? <span className="cm-sh__kicker">{kicker}</span> : null}
        <H className="cm-sh__title" id={id}>
          {title}
          {count !== undefined ? <span className="cm-sh__count">{t.products(count)}</span> : null}
        </H>
        {subtitle ? <p className="cm-sh__sub">{subtitle}</p> : null}
      </div>
      {viewAll || arrows ? (
        <div className="cm-sh__actions">
          {viewAll ? (
            <Link href={viewAll.href} className="ds-btn" data-variant="text" data-size="sm">
              <span className="ds-btn__label">{viewAll.label ?? t.viewAll}</span>
              <ChevronRight className="ds-dir" aria-hidden="true" />
            </Link>
          ) : null}
          {arrows}
        </div>
      ) : null}
      {tabs ? <div className="cm-sh__tabs">{tabs}</div> : null}
    </div>
  );
}

/* ---------------------------------------------- Collections ---------------------------------------------- */

export type GridKind = "gift" | "topup" | "category" | "package" | "compact";

/** Responsive grid with stable columns per product type (see commerce.css for the column map). */
export function CollectionGrid({ kind, children, label }: { kind: GridKind; children: ReactNode; label?: string }) {
  return (
    <div className="cm-cq">
      <ul className="cm-grid" data-kind={kind} aria-label={label}>
        {children}
      </ul>
    </div>
  );
}

/**
 * Horizontal carousel of cards: native scroll with snap, swipe on touch, arrows on wider screens.
 * `header` receives the arrows so they can sit in the section heading.
 */
export function Rail({ kind, children, label, header }: { kind: GridKind; children: ReactNode; label: string; header?: (arrows: ReactNode) => ReactNode }) {
  const { setRef, edges, prev, next } = useRail();
  const arrows = <RailArrows edges={edges} prev={prev} next={next} label={label} />;
  return (
    <>
      {header ? header(arrows) : null}
      <div className="cm-cq">
        <ul ref={setRef} className="cm-rail" data-kind={kind} aria-label={label}>
          {children}
        </ul>
      </div>
    </>
  );
}

/** A full section: heading with arrows + rail. */
export function RailSection({ title, subtitle, kind, children, viewAll, featured, kicker }: { title: string; subtitle?: string; kind: GridKind; children: ReactNode; viewAll?: { href: string }; featured?: boolean; kicker?: string }) {
  return (
    <section className="cm-section" aria-label={title}>
      <Rail kind={kind} label={title} header={(arrows) => <SectionHeader title={title} subtitle={subtitle} viewAll={viewAll} featured={featured} kicker={kicker} arrows={arrows} />}>
        {children}
      </Rail>
    </section>
  );
}
