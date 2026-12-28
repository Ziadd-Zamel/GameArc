"use client";

import * as React from "react";
import Image, { getImageProps } from "next/image";
import { HeartIcon, ImageOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import type { Artwork } from "@/components/features/types";

/*
 * Artwork parts of the catalogue (from the old commerce kit, as approved).
 *  - ProductArt: the image area of the floating card. Behind the product image sits a blurred, rotated, oversized copy
 *    of the same image that tints the area in the product's own colours; the real image sits on top, whole, with a soft
 *    drop shadow. Hover (on the area, or on an ancestor marked `group/art`, the whole card) grows and turns the backdrop
 *    and grows the image slightly; off under reduced motion. `look`: "area" (the plain area), "gift" (gift card:
 *    4:5, the card top-aligned) or "topup" (top-up: 4:5, centred, every artwork in the same square frame). "gift" and "topup" follow the card's width
 *    (a `@container/card` ancestor).
 *  - ArtFrame: finished artwork in a fixed-ratio frame. When the file has the frame's ratio it fills it; otherwise it
 *    is shown whole (contain) on a quiet backdrop, so logos, denominations and faces are never cropped.
 *  - ArtPending: the stand-in for an artwork template that has not been delivered: the expected ratio and the name.
 *  - FavoriteToggle: its own button (aria-pressed), never inside the card's link. "plain" | "on-art" | "on-dark";
 *    sizes xs (the floating card), sm, md.
 */
type ArtRatio = "5/7" | "3/4" | "4/5" | "1/1" | "16/9" | "8/3";

const RATIO: Record<ArtRatio, string> = {
  "5/7": "aspect-[5/7]",
  "3/4": "aspect-[3/4]",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
  "16/9": "aspect-video",
  "8/3": "aspect-[8/3]",
};

const ratioValue = (r: ArtRatio) => {
  const [w, h] = r.split("/").map(Number);
  return w / h;
};

const LOOK = {
  area: {
    root: "aspect-[5/4] rounded-[16px] bg-[#eef2f8]",
    bg: "opacity-20 blur-[8px] rotate-20",
    fg: "items-center",
    frame:
      "h-[78%] max-w-[86%] drop-shadow-[0_25px_25px_rgb(0_0_0/0.15)] group-hover/pa:scale-110 group-hover/art:scale-110 group-data-[force=hover]/pa:scale-110",
    img: "",
  },
  gift: {
    root: "aspect-[4/5] rounded-[inherit] bg-[#e9eef6]",
    bg: "opacity-50 blur-[10px] saturate-[1.6] rotate-20",
    fg: "items-start pt-[15%] @max-[190.5px]/card:pt-[18%] @max-[150.5px]/card:pt-[19%] @max-[120.5px]/card:pt-[21%]",
    frame:
      "h-auto w-[74%] max-w-none origin-top drop-shadow-[0_1px_1.5px_rgb(4_12_32/0.35)] drop-shadow-[0_10px_14px_rgb(4_12_32/0.34)] group-hover/pa:scale-[1.04] group-hover/art:scale-[1.04] group-data-[force=hover]/pa:scale-[1.04] @max-[190.5px]/card:w-[70%]",
    img: "rounded-[5.5%/3.9%]",
  },
  topup: {
    root: "aspect-[4/5] rounded-[inherit] bg-[#e9eef6]",
    bg: "opacity-50 blur-[10px] saturate-[1.6] rotate-20",
    fg: "items-center",
    frame:
      "h-auto w-[86%] max-w-none drop-shadow-[0_1px_1.5px_rgb(4_12_32/0.35)] drop-shadow-[0_10px_14px_rgb(4_12_32/0.34)] group-hover/pa:scale-[1.04] group-hover/art:scale-[1.04] group-data-[force=hover]/pa:scale-[1.04] @max-[190.5px]/card:w-[84%] @max-[150.5px]/card:w-[82%] @max-[120.5px]/card:w-[76%]",
    img: "rounded-[10px]",
    /* Every top-up gets the same square frame, whatever its file's shape (square, 3:4, …): the artwork is fitted
       inside whole (a tall image keeps the full height and is a little narrower), so all top-up cards match. */
    box: "1 / 1",
    fit: "mx-auto h-full w-auto max-w-full object-contain",
  },
} as const;

/** How much of the card's width the artwork takes (`frame` above), with its hover growth: what the browser must fetch */
const ART_WIDTH = { area: 1, gift: 0.74 * 1.04, topup: 0.86 * 1.04 };

/** "(min-width: 640px) 31vw, 46vw" for the card → the same for its artwork. Only the widths change, never the conditions */
const artSizes = (sizes: string, share: number) =>
  sizes.replace(/([\d.]+)(px|vw)(?=\s*(?:,|$))/g, (_, n, unit) => `${Math.ceil(n * share * 10) / 10}${unit}`);

/** The blurred, turned, oversized copy of the artwork that paints a tile in it. The tile clips it (overflow-hidden) */
function ArtBackdrop({ art, className }: { art: Artwork; className?: string }) {
  // The backdrop is blurred, so a small file is enough: 128px wide on sharp screens. On 1x screens the 256px file, the
  // one the image on top uses there, so it is one download
  const backdrop = (width: number) => {
    const height = Math.round((width * art.height) / art.width);
    return `url("${getImageProps({ src: art.src, alt: "", width, height, quality: 75 }).props.src}")`;
  };
  return (
    <div
      aria-hidden
      style={{ "--art": backdrop(128), "--art-sharp": backdrop(64) } as React.CSSProperties}
      className={cn(
        "[background-image:var(--art)] [@media(min-resolution:1.01dppx)]:[background-image:var(--art-sharp)]",
        "absolute -top-1/2 -left-1/2 z-0 size-[200%] origin-center scale-100 bg-cover bg-center transition-[scale,rotate] duration-500 ease-out will-change-[scale,rotate]",
        "group-hover/pa:scale-125 group-hover/pa:rotate-45 group-hover/art:scale-125 group-hover/art:rotate-45 group-data-[force=hover]/pa:scale-125 group-data-[force=hover]/pa:rotate-45",
        "motion-reduce:transition-none motion-reduce:group-hover/pa:scale-100 motion-reduce:group-hover/pa:rotate-20 motion-reduce:group-hover/art:scale-100 motion-reduce:group-hover/art:rotate-20",
        className,
      )}
    />
  );
}

function ProductArt({
  art,
  look = "area",
  sizes = "(min-width: 1024px) 220px, 40vw",
  priority = false,
  force,
  overlay,
  className,
}: {
  art: Artwork;
  look?: keyof typeof LOOK;
  /** The card's width; the artwork inside asks for its own share of it */
  sizes?: string;
  /** Loads early; "high" also ahead of the page's other pictures (the largest one in view) */
  priority?: boolean | "high";
  /** Review pages only: shows the hover state without a pointer. */
  force?: "hover";
  /** Decorative layers placed over the image (percentages of the image). */
  overlay?: React.ReactNode;
  className?: string;
}) {
  const l: { root: string; bg: string; fg: string; frame: string; img: string; box?: string; fit?: string } =
    LOOK[look];
  return (
    <div
      data-force={force}
      className={cn("group/pa relative isolate w-full overflow-hidden", l.root, className)}
    >
      <ArtBackdrop art={art} className={l.bg} />
      <div className={cn("absolute inset-0 z-[1] flex justify-center", l.fg)}>
        <span
          style={{ aspectRatio: l.box ?? `${art.width} / ${art.height}` }}
          className={cn(
            l.box ? "relative flex justify-center" : "relative block",
            "transition-[scale] duration-300 ease-out motion-reduce:transition-none motion-reduce:scale-100!",
            l.frame,
          )}
        >
          <Image
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            sizes={artSizes(sizes, ART_WIDTH[look])}
            quality={75}
            className={cn(l.fit ?? "block size-full object-contain", l.img)}
            {...(priority
              ? { priority: true, fetchPriority: priority === "high" ? ("high" as const) : undefined }
              : { loading: "lazy" as const, fetchPriority: "low" as const })}
          />
          {overlay}
        </span>
      </div>
    </div>
  );
}

function ArtFrame({
  art,
  ratio,
  sizes,
  priority,
  className,
  showTemporary,
  fit,
}: {
  art: Artwork | null;
  ratio: ArtRatio;
  /** Real display width hints for responsive image loading. */
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Review pages: label stand-in artwork as temporary. */
  showTemporary?: boolean;
  /** Override the automatic cover/contain choice. */
  fit?: "cover" | "contain";
}) {
  const t = useTranslations("Store");
  const [failed, setFailed] = React.useState(false);
  const want = ratioValue(ratio);
  const mode = fit ?? (art && Math.abs(art.width / art.height - want) / want < 0.03 ? "cover" : "contain");
  const shown = art && !failed;
  return (
    <span
      data-slot="art"
      data-fit={shown ? mode : undefined}
      className={cn(
        "relative isolate block w-full overflow-hidden bg-[#e9edf3] dark:bg-raised",
        RATIO[ratio],
        shown &&
          mode === "contain" &&
          "bg-[radial-gradient(120%_90%_at_50%_40%,#f4f6f9_0%,#e9edf3_100%)] dark:bg-[radial-gradient(120%_90%_at_50%_40%,var(--bg-hover)_0%,var(--bg-raised)_100%)]",
        className,
      )}
    >
      {shown ? (
        <Image
          src={art.src}
          alt={art.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={mode === "contain" ? "object-contain" : "object-cover"}
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          role="img"
          aria-label={art?.alt || t("missingArt")}
          className="absolute inset-0 grid place-items-center text-[#9aa5b5] [&>svg]:size-7"
        >
          <ImageOffIcon aria-hidden />
        </span>
      )}
      {showTemporary && art?.temporary ? (
        <span className="absolute end-1.5 top-1.5 z-[1] rounded-full bg-white/92 px-[7px] py-0.5 text-[12px] leading-[1.5] font-bold text-warning-text">
          {t("tempArt")}
        </span>
      ) : null}
    </span>
  );
}

function ArtPending({ ratio, name, className }: { ratio: ArtRatio; name: string; className?: string }) {
  const t = useTranslations("Store");
  const r = ratio.replace("/", ":");
  return (
    <span
      data-slot="art"
      role="img"
      aria-label={`${name}: ${t("artPending", { ratio: r })}`}
      className={cn(
        "@container/pending relative isolate block w-full overflow-hidden bg-[repeating-linear-gradient(135deg,#eef1f5_0_10px,#e8ecf1_10px_20px)] dark:bg-[repeating-linear-gradient(135deg,var(--bg-hover)_0_10px,var(--bg-raised)_10px_20px)]",
        RATIO[ratio],
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-[8%] flex flex-col items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-dashed border-[#b8c1ce] p-2 text-center @max-[112.5px]/pending:inset-[10%] @max-[112.5px]/pending:rounded-[6px] dark:border-line-subtle"
      >
        <span
          dir="auto"
          className="text-[14px] leading-[1.35] font-bold text-fg-body @max-[112.5px]/pending:hidden"
        >
          {name}
        </span>
        <span className="text-[12px] font-semibold tracking-[0.04em] text-fg-muted">{r}</span>
      </span>
    </span>
  );
}

const FAV_SIZE = {
  xs: "-mt-px size-[26px] before:-inset-[9px] [&>svg]:size-3.5",
  sm: "size-8 before:-inset-1.5 [&>svg]:size-[17px]",
  md: "size-[34px] before:-inset-1.5 [&>svg]:size-[17px]",
};
const FAV_VARIANT = {
  plain:
    "bg-hover text-fg-body hover:bg-(--bg-pressed) hover:text-fg-strong aria-pressed:bg-accent-subtle aria-pressed:text-royal dark:aria-pressed:text-accent-text",
  "on-art":
    "bg-white/94 text-fg-body shadow-[0_1px_2px_rgb(11_31_61/0.05),0_2px_8px_-2px_rgb(11_31_61/0.06)] aria-pressed:bg-accent-subtle aria-pressed:text-royal",
  "on-dark": "bg-white/10 text-white hover:bg-white/20 aria-pressed:bg-white aria-pressed:text-royal",
};

function FavoriteToggle({
  name,
  pressed,
  defaultPressed = false,
  onPressedChange,
  variant = "plain",
  size = "md",
  className,
}: {
  name: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** on-art: a light disc over artwork; on-dark: on the navy panel. */
  variant?: keyof typeof FAV_VARIANT;
  size?: keyof typeof FAV_SIZE;
  className?: string;
}) {
  const t = useTranslations("Store");
  const [inner, setInner] = React.useState(defaultPressed);
  const on = pressed ?? inner;
  return (
    <button
      type="button"
      data-slot="favorite-toggle"
      aria-pressed={on}
      aria-label={on ? t("removeFav", { name }) : t("addFav", { name })}
      onClick={() => {
        setInner(!on);
        onPressedChange?.(!on);
      }}
      className={cn(
        "relative z-[2] inline-grid flex-none cursor-pointer place-items-center rounded-full border-0 transition-[background-color,color,scale] duration-(--duration-fast) outline-none before:absolute before:content-[''] active:scale-[0.94] focus-visible:shadow-[0_0_0_2px_var(--bg-surface),0_0_0_4px_var(--focus-ring)] [&>svg]:stroke-[2.1] aria-pressed:[&>svg]:fill-current",
        FAV_VARIANT[variant],
        size === "xs" && variant === "plain" && "bg-[#eef2f8] text-fg-muted dark:bg-hover",
        FAV_SIZE[size],
        className,
      )}
    >
      <HeartIcon aria-hidden />
    </button>
  );
}

export { ArtBackdrop, ArtFrame, ArtPending, FavoriteToggle, ProductArt };
export type { ArtRatio };
