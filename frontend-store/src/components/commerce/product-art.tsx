import Image, { getImageProps } from "next/image";
import type { CSSProperties, ReactNode } from "react";

/**
 * Product image area (the image part of a product card only). Behind the product image sits a blurred, rotated,
 * oversized copy of the same image, which tints the area in the product's own colours; the real image sits on top,
 * whole (object-fit contain), with a soft drop shadow.
 *
 * Hover (on the area itself, or on any ancestor with the class "pa-group", such as the whole card): the backdrop
 * grows and turns, the image grows slightly. Off under reduced motion. Styles: src/styles/product-art.css.
 *
 * The backdrop is decoration (aria-hidden, a CSS background); only the foreground image carries the alt text.
 * The image sits in a frame at the file's own ratio, so anything passed as "overlay" lines up with the image exactly.
 */
export function ProductArt({
  src,
  alt,
  width,
  height,
  ratio,
  rotation,
  blur,
  opacity,
  imageSize,
  sizes = "(min-width: 1024px) 220px, 40vw",
  priority = false,
  force,
  overlay,
}: {
  src: string;
  alt: string;
  /** Intrinsic size of the source file. */
  width: number;
  height: number;
  /** Shape of the area (CSS aspect-ratio). */
  ratio?: string;
  /** Resting turn of the backdrop, in degrees. */
  rotation?: number;
  /** Backdrop blur, in px. */
  blur?: number;
  /** Backdrop opacity, 0–100. */
  opacity?: number;
  /** Foreground image height as a percentage of the area's height. */
  imageSize?: number;
  sizes?: string;
  priority?: boolean;
  /** Review pages only: shows the hover state without a pointer. */
  force?: "hover";
  /** Decorative layers positioned over the image (percentages of the image), e.g. to cover placeholders. */
  overlay?: ReactNode;
}) {
  // The backdrop is blurred, so a small file is enough (about 256px wide). Quality stays 75: this Next version only
  // serves the qualities listed in next.config (default [75]).
  const { props: bg } = getImageProps({
    src,
    alt: "",
    width: 128,
    height: Math.round((128 * height) / width),
    quality: 75,
  });

  // Only the values passed are set inline; the rest come from the stylesheet (defaults: 5 / 4, 20deg, 8px, 20%, 78%),
  // so a card family can restyle the area in CSS.
  const vars = {
    "--pa-ar": `${width} / ${height}`,
    ...(ratio !== undefined && { "--pa-ratio": ratio }),
    ...(rotation !== undefined && { "--pa-rot": rotation + "deg" }),
    ...(blur !== undefined && { "--pa-blur": blur + "px" }),
    ...(opacity !== undefined && { "--pa-opacity": opacity / 100 }),
    ...(imageSize !== undefined && { "--pa-size": imageSize + "%" }),
  } as CSSProperties;

  return (
    <div className="pa" style={vars} data-force={force}>
      <div
        className="pa__bg"
        aria-hidden="true"
        style={{ backgroundImage: `url("${bg.src}")` }}
      />
      <div className="pa__fg">
        <span className="pa__frame">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            quality={75}
            className="pa__img"
            {...(priority
              ? { priority: true }
              : { loading: "lazy" as const, fetchPriority: "low" as const })}
          />
          {overlay}
        </span>
      </div>
    </div>
  );
}
