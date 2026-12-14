"use client";

import { Heart, ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Artwork } from "./types";
import { useCommerce } from "./i18n";

export type ArtRatio = "5/7" | "3/4" | "4/5" | "1/1" | "16/9" | "8/3";

const ratioValue = (r: ArtRatio) => {
  const [w, h] = r.split("/").map(Number);
  return w / h;
};

/**
 * Shows finished artwork in a fixed-ratio frame. The image is never stretched, mirrored or decorated.
 * When the file has the frame's ratio it fills the frame; when it doesn't (a square logo in a 5:7 slot), it is
 * shown whole (contain) on a quiet backdrop, so logos, denominations and faces are never cropped.
 */
export function ArtFrame({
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
  const { t } = useCommerce();
  const [failed, setFailed] = useState(false);
  const want = ratioValue(ratio);
  const mode = fit ?? (art && Math.abs(art.width / art.height - want) / want < 0.03 ? "cover" : "contain");
  return (
    <span className={["cm-art", className].filter(Boolean).join(" ")} data-ratio={ratio} data-fit={art && !failed ? mode : undefined}>
      {art && !failed ? (
        <Image src={art.src} alt={art.alt} fill sizes={sizes} priority={priority} className="cm-art__img" onError={() => setFailed(true)} />
      ) : (
        <span className="cm-art__missing" role="img" aria-label={art?.alt || t.missingArt}>
          <ImageOff aria-hidden="true" />
        </span>
      )}
      {showTemporary && art?.temporary ? <span className="cm-art__temp">{t.tempArt}</span> : null}
    </span>
  );
}

/**
 * Stand-in for an artwork template that has not been delivered. Deliberately plain: a neutral frame with the
 * expected ratio and the product name. It is not a substitute design.
 */
export function ArtPending({ ratio, name, className }: { ratio: ArtRatio; name: string; className?: string }) {
  const { t } = useCommerce();
  return (
    <span className={["cm-art cm-art--pending", className].filter(Boolean).join(" ")} data-ratio={ratio} role="img" aria-label={`${name}: ${t.artPending(ratio.replace("/", ":"))}`}>
      <span className="cm-art__pending" aria-hidden="true">
        <span className="cm-art__pending-name" dir="auto">
          {name}
        </span>
        <span className="cm-art__pending-ratio">{ratio.replace("/", ":")}</span>
      </span>
    </span>
  );
}

/**
 * Favourite toggle: its own button (aria-pressed), never nested inside the card's link. Sits above the card's
 * stretched link so both stay independently clickable.
 */
export function FavoriteToggle({
  name,
  defaultPressed = false,
  variant = "plain",
  size = "md",
}: {
  name: string;
  defaultPressed?: boolean;
  /** on-art: a light disc that stays legible over any artwork corner. */
  variant?: "plain" | "on-art";
  size?: "sm" | "md";
}) {
  const { t } = useCommerce();
  const [on, setOn] = useState(defaultPressed);
  return (
    <button
      type="button"
      className="cm-fav"
      data-variant={variant}
      data-size={size}
      aria-pressed={on}
      aria-label={on ? t.removeFav(name) : t.addFav(name)}
      onClick={() => setOn((v) => !v)}
    >
      <Heart aria-hidden="true" />
    </button>
  );
}
