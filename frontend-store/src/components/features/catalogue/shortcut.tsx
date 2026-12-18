"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "cn";

import type { Artwork } from "@/components/features/types";
import { Link } from "@/i18n/navigation";

/*
 * Shortcut (ported from the approved `shortcut.tsx`, "outline" treatment): a product or brand as a circle with its
 * art and the name underneath (up to two lines), the whole thing one link. The circle has a thin edge and a
 * separated outer ring that darkens on hover; it lifts 2px on hover (not under reduced motion). Without art, or when
 * the image fails, the circle shows the name's first letters. Artwork is never mirrored.
 *  - `size`: the circle in px (base); `sizeSm` the circle from sm.
 */
export type ShortcutItem = { id: string; name: string; href: string; art: Artwork | null };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function Shortcut({ item, priority }: { item: ShortcutItem; priority?: boolean }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <Link
      href={item.href}
      className="group/sc flex w-[76px] flex-col items-center gap-2 rounded-[14px] text-fg-strong no-underline outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:w-[96px]"
    >
      <span
        className={cn(
          "relative block size-[60px] overflow-hidden rounded-full bg-[#e9eef6] transition-[translate,box-shadow] duration-(--duration-base) ease-out sm:size-[76px] dark:bg-hover",
          "shadow-[0_0_0_1px_var(--border-subtle),0_0_0_4px_var(--bg-page),0_0_0_5px_#d5dce6] dark:shadow-[0_0_0_1px_var(--border-subtle),0_0_0_4px_var(--bg-page),0_0_0_5px_rgb(255_255_255/0.14)]",
          "group-hover/sc:-translate-y-0.5 group-hover/sc:shadow-[0_0_0_1px_var(--border-subtle),0_0_0_4px_var(--bg-page),0_0_0_5px_var(--border-control-hover)] motion-reduce:transition-none motion-reduce:group-hover/sc:translate-y-0",
        )}
      >
        {item.art && !failed ? (
          <Image
            src={item.art.src}
            alt=""
            fill
            sizes="76px"
            priority={priority}
            className="object-cover"
            onError={() => setFailed(true)}
          />
        ) : (
          <span
            aria-hidden
            dir="auto"
            className="absolute inset-0 grid place-items-center bg-accent-subtle font-heading text-[18px] font-bold text-accent-text"
          >
            {initials(item.name)}
          </span>
        )}
      </span>
      <span
        dir="auto"
        className="line-clamp-2 min-h-[2lh] max-w-full text-center text-[12px] leading-[1.35] font-semibold sm:text-[13px]"
      >
        {item.name}
      </span>
    </Link>
  );
}

export { Shortcut };
