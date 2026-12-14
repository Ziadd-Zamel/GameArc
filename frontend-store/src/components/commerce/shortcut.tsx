"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { Artwork } from "./types";

export type ShortcutTreatment = "clean" | "outline" | "accent";
export type ShortcutSize = 64 | 80 | 96 | 112;

export type ShortcutItem = {
  id: string;
  name: string;
  href: string;
  art: Artwork | null;
  /** Shown in the circle when there is no artwork (categories): a kit icon instead of initials. */
  icon?: ReactNode;
};

/** Two letters for the missing-image fallback: the first letters of the first two words. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * Circular product or brand shortcut: square source art in a circle, the name underneath, the whole thing one
 * link. `selected` is for filter-style use (aria-current), shown by a royal ring and a check, not colour alone.
 */
export function Shortcut({
  item,
  size = 80,
  treatment = "outline",
  selected,
  force,
}: {
  item: ShortcutItem;
  size?: ShortcutSize;
  treatment?: ShortcutTreatment;
  selected?: boolean;
  force?: "hover" | "focus";
}) {
  const [failed, setFailed] = useState(false);
  return (
    <Link
      href={item.href}
      className="cm-sc"
      data-size={size}
      data-treatment={treatment}
      data-force={force}
      aria-current={selected ? "true" : undefined}
      style={{ ["--sc" as string]: `${size}px` }}
    >
      <span className="cm-sc__disc">
        {item.art && !failed ? (
          <Image
            src={item.art.src}
            alt=""
            fill
            sizes={`${size}px`}
            className="cm-sc__img"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="cm-sc__fallback" aria-hidden="true" dir="auto">
            {item.icon ?? initials(item.name)}
          </span>
        )}
        {selected ? (
          <span className="cm-sc__check" aria-hidden="true">
            <Check />
          </span>
        ) : null}
      </span>
      <span className="cm-sc__name" dir="auto">
        {item.name}
      </span>
    </Link>
  );
}

/** Horizontal scrolling collection. Native scrolling (swipe, wheel, keyboard) in the reading direction. */
export function ShortcutRail({
  items,
  label,
  size = 80,
  treatment = "outline",
  selectedId,
}: {
  items: ShortcutItem[];
  label: string;
  size?: ShortcutSize;
  treatment?: ShortcutTreatment;
  selectedId?: string;
}) {
  return (
    <nav aria-label={label} className="cm-sc-rail-wrap">
      <ul className="cm-sc-rail" style={{ ["--sc" as string]: `${size}px` }}>
        {items.map((it) => (
          <li key={it.id}>
            <Shortcut
              item={it}
              size={size}
              treatment={treatment}
              selected={it.id === selectedId}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Multi-row collection that wraps onto as many rows as it needs. */
export function ShortcutGrid({
  items,
  label,
  size = 80,
  treatment = "outline",
}: {
  items: ShortcutItem[];
  label: string;
  size?: ShortcutSize;
  treatment?: ShortcutTreatment;
}) {
  return (
    <nav aria-label={label}>
      <ul className="cm-sc-grid" style={{ ["--sc" as string]: `${size}px` }}>
        {items.map((it) => (
          <li key={it.id}>
            <Shortcut item={it} size={size} treatment={treatment} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Loading rail: discs and name lines at the final size, so nothing moves when the items arrive. */
export function ShortcutRailSkeleton({
  count = 8,
  size = 80,
  label,
}: {
  count?: number;
  size?: ShortcutSize;
  label: string;
}) {
  return (
    <div className="cm-sc-rail-wrap" role="status" aria-label={label}>
      <ul
        className="cm-sc-rail"
        style={{ ["--sc" as string]: `${size}px` }}
        aria-hidden="true"
      >
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <span className="cm-sc" data-size={size} data-skeleton="">
              <span className="cm-sc__disc ds-skel" />
              <span className="cm-sc__line">
                <span className="ds-skel" />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
