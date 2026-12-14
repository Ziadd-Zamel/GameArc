"use client"

import * as React from "react"
import Image, { getImageProps } from "next/image"
import { HeartIcon, ImageOffIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "cn"

import type { Artwork } from "@/components/features/types"

/*
 * Product artwork (from the old commerce kit). Artwork is always shown whole: never cropped, stretched, mirrored,
 * recoloured or covered.
 *  - ProductArt: the image area of a product card. Behind the product image sits a blurred, rotated, oversized copy
 *    of it that tints the area in the product's own colours; the real image sits on top, whole, with a soft shadow.
 *    Hovering the area, or any ancestor with `group/art` (a whole card), grows and turns the backdrop and grows the
 *    image slightly; off under reduced motion. `look`: "area" (5:4, image centred), "gift" (4:5 tile, the 5:7 card
 *    sitting low under a badge band) or "topup" (4:5 tile, wider art).
 *  - ArtFrame: finished artwork in a fixed-ratio frame. When the file has the frame's ratio it fills it; when not (a
 *    square logo in a 5:7 slot) it is shown whole on a quiet backdrop.
 *  - ArtPending: a plain stand-in for artwork that has not been delivered (the expected ratio and the name).
 *  - FavoriteToggle: its own button (aria-pressed), never inside a card's link; "on-art" is a light disc for corners.
 */
type ArtRatio = "5/7" | "3/4" | "4/5" | "1/1" | "16/9" | "8/3"

const RATIO: Record<ArtRatio, string> = {
  "5/7": "aspect-[5/7]",
  "3/4": "aspect-[3/4]",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
  "16/9": "aspect-video",
  "8/3": "aspect-[8/3]",
}
const ratioValue = (r: ArtRatio) => {
  const [w, h] = r.split("/").map(Number)
  return w / h
}

const LOOK = {
  area: {
    root: "aspect-[5/4] rounded-[16px] bg-[#eef2f8] dark:bg-sunken",
    bg: "opacity-20 blur-[8px] rotate-20",
    fg: "items-center",
    frame: "h-[78%] max-w-[86%] drop-shadow-[0_25px_25px_rgb(0_0_0/0.15)] group-hover/pa:scale-110 group-hover/art:scale-110 group-data-[force=hover]/pa:scale-110",
    img: "",
  },
  gift: {
    root: "aspect-[4/5] rounded-[inherit] bg-[#e9eef6] dark:bg-sunken",
    bg: "opacity-50 blur-[10px] saturate-[1.6] rotate-20",
    fg: "items-start pt-[15%] @max-[190px]/card:pt-[18%] @max-[150px]/card:pt-[19%] @max-[120px]/card:pt-[21%]",
    frame:
      "h-auto w-[74%] origin-top @max-[190px]/card:w-[70%] [filter:drop-shadow(0_1px_1.5px_rgb(4_12_32/0.35))_drop-shadow(0_10px_14px_rgb(4_12_32/0.34))] group-hover/art:scale-[1.04] group-data-[force=hover]/pa:scale-[1.04]",
    img: "rounded-[5.5%/3.9%]",
  },
  topup: {
    root: "aspect-[4/5] rounded-[inherit] bg-[#e9eef6] dark:bg-sunken",
    bg: "opacity-50 blur-[10px] saturate-[1.6] rotate-20",
    fg: "items-center",
    frame:
      "h-auto w-[86%] @max-[190px]/card:w-[84%] @max-[150px]/card:w-[82%] @max-[120px]/card:w-[76%] [filter:drop-shadow(0_1px_1.5px_rgb(4_12_32/0.35))_drop-shadow(0_10px_14px_rgb(4_12_32/0.34))] group-hover/art:scale-[1.04] group-data-[force=hover]/pa:scale-[1.04]",
    img: "rounded-[10px]",
  },
} as const

function ProductArt({
  art,
  look = "area",
  sizes = "(min-width: 1024px) 220px, 40vw",
  priority = false,
  force,
  overlay,
  className,
}: {
  art: Artwork
  look?: keyof typeof LOOK
  sizes?: string
  priority?: boolean
  /** Review pages only: shows the hover state without a pointer. */
  force?: "hover"
  /** Decorative layers placed over the image (percentages of the image). */
  overlay?: React.ReactNode
  className?: string
}) {
  // The backdrop is blurred, so a small file is enough.
  const { props: bg } = getImageProps({ src: art.src, alt: "", width: 128, height: Math.round((128 * art.height) / art.width), quality: 75 })
  const l = LOOK[look]
  return (
    <div data-slot="product-art" data-force={force} className={cn("group/pa relative isolate w-full overflow-hidden", l.root, className)}>
      <div
        aria-hidden
        style={{ backgroundImage: `url("${bg.src}")` }}
        className={cn(
          "absolute -top-1/2 -left-1/2 z-0 size-[200%] bg-cover bg-center transition-[scale,rotate] duration-500 ease-out will-change-[scale,rotate] motion-reduce:transition-none",
          "group-hover/pa:scale-125 group-hover/pa:rotate-45 group-hover/art:scale-125 group-hover/art:rotate-45 group-data-[force=hover]/pa:scale-125 group-data-[force=hover]/pa:rotate-45",
          "motion-reduce:group-hover/pa:scale-100 motion-reduce:group-hover/art:scale-100 motion-reduce:group-hover/pa:rotate-20 motion-reduce:group-hover/art:rotate-20",
          l.bg
        )}
      />
      <div className={cn("absolute inset-0 z-[1] flex justify-center", l.fg)}>
        <span
          style={{ aspectRatio: `${art.width} / ${art.height}` }}
          className={cn("relative block transition-[scale] duration-300 ease-out motion-reduce:scale-100! motion-reduce:transition-none", l.frame)}
        >
          <Image
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            sizes={sizes}
            quality={75}
            className={cn("block size-full object-contain", l.img)}
            {...(priority ? { priority: true } : { loading: "lazy" as const, fetchPriority: "low" as const })}
          />
          {overlay}
        </span>
      </div>
    </div>
  )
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
  art: Artwork | null
  ratio: ArtRatio
  /** Real display width hints for responsive image loading. */
  sizes: string
  priority?: boolean
  className?: string
  /** Review pages: label stand-in artwork as temporary. */
  showTemporary?: boolean
  /** Override the automatic cover/contain choice. */
  fit?: "cover" | "contain"
}) {
  const t = useTranslations("Store")
  const [failed, setFailed] = React.useState(false)
  const want = ratioValue(ratio)
  const mode = fit ?? (art && Math.abs(art.width / art.height - want) / want < 0.03 ? "cover" : "contain")
  const shown = art && !failed
  return (
    <span
      data-slot="art-frame"
      className={cn(
        "relative isolate block w-full overflow-hidden bg-[#e9edf3] dark:bg-sunken",
        RATIO[ratio],
        shown && mode === "contain" && "bg-[radial-gradient(120%_90%_at_50%_40%,#f4f6f9_0%,#e9edf3_100%)] dark:bg-[radial-gradient(120%_90%_at_50%_40%,var(--bg-hover)_0%,var(--bg-sunken)_100%)]",
        className
      )}
    >
      {shown ? (
        <Image src={art.src} alt={art.alt} fill sizes={sizes} priority={priority} onError={() => setFailed(true)} className={mode === "contain" ? "object-contain" : "object-cover"} />
      ) : (
        <span role="img" aria-label={art?.alt || t("missingArt")} className="absolute inset-0 grid place-items-center text-[#9aa5b5]">
          <ImageOffIcon aria-hidden className="size-7" />
        </span>
      )}
      {showTemporary && art?.temporary ? (
        <span className="absolute end-1.5 top-1.5 z-[1] rounded-full bg-white/92 px-[7px] py-0.5 text-[11px] leading-normal font-bold text-warning-text">{t("tempArt")}</span>
      ) : null}
    </span>
  )
}

function ArtPending({ ratio, name, className }: { ratio: ArtRatio; name: string; className?: string }) {
  const t = useTranslations("Store")
  const r = ratio.replace("/", ":")
  return (
    <span
      data-slot="art-pending"
      role="img"
      aria-label={`${name}: ${t("artPending", { ratio: r })}`}
      className={cn(
        "@container relative block w-full overflow-hidden bg-[repeating-linear-gradient(135deg,#eef1f5_0_10px,#e8ecf1_10px_20px)] dark:bg-[repeating-linear-gradient(135deg,var(--bg-sunken)_0_10px,var(--bg-hover)_10px_20px)]",
        RATIO[ratio],
        className
      )}
    >
      <span aria-hidden className="absolute inset-[8%] flex flex-col items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] border-dashed border-[#b8c1ce] p-2 text-center @max-[112px]:inset-[10%] @max-[112px]:rounded-[6px] dark:border-line-control">
        <span dir="auto" className="text-[14px] leading-[1.35] font-bold text-fg-body @max-[112px]:hidden">
          {name}
        </span>
        <span className="text-[11px] font-semibold tracking-[0.04em] text-fg-muted">{r}</span>
      </span>
    </span>
  )
}

function FavoriteToggle({
  name,
  pressed: controlled,
  defaultPressed = false,
  onPressedChange,
  variant = "plain",
  size = "md",
  className,
}: {
  name: string
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  /** on-art: a light disc that stays legible over any artwork corner. */
  variant?: "plain" | "on-art" | "on-dark"
  /** sm 32px, md 34px, xs 26px (product cards: the touch target stays 44px). */
  size?: "xs" | "sm" | "md"
  className?: string
}) {
  const t = useTranslations("Store")
  const [inner, setInner] = React.useState(defaultPressed)
  const on = controlled ?? inner
  return (
    <button
      type="button"
      data-slot="favorite-toggle"
      aria-pressed={on}
      aria-label={on ? t("removeFav", { name }) : t("addFav", { name })}
      onClick={() => {
        setInner(!on)
        onPressedChange?.(!on)
      }}
      className={cn(
        "relative z-[2] inline-grid flex-none cursor-pointer place-items-center rounded-full bg-hover text-fg-body outline-none transition-[background-color,color,scale] duration-(--duration-fast) before:absolute before:-inset-1.5 hover:bg-pressed hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring active:scale-94 motion-reduce:transition-none",
        "[&>svg]:size-[17px] [&>svg]:stroke-[2.1] aria-pressed:bg-accent-subtle aria-pressed:text-accent-solid aria-pressed:[&>svg]:fill-current",
        size === "md" && "size-[34px]",
        size === "sm" && "size-8",
        size === "xs" && "-mt-px size-[26px] bg-[#eef2f8] text-fg-muted before:-inset-[9px] dark:bg-hover [&>svg]:size-3.5",
        variant === "on-art" && "bg-white/94 shadow-sm dark:bg-raised/94",
        variant === "on-dark" && "bg-white/10 text-white hover:bg-white/20 hover:text-white aria-pressed:bg-white aria-pressed:text-royal",
        className
      )}
    >
      <HeartIcon aria-hidden />
    </button>
  )
}

export { ArtFrame, ArtPending, FavoriteToggle, ProductArt }
export type { ArtRatio }
