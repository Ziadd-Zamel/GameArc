import Image from "next/image";
import { cn } from "cn";

/*
 * The Gift cards banner's backdrop: whole gift cards standing in leaning columns from corner to corner, each column
 * moving slowly the other way to its neighbour, and now and then a card lighting up in lime (all still under reduced
 * motion). Only the page's own colour lies behind the words and under the last cards.
 *  - A column is the same cards twice, moved by half its height, so the loop has no seam. Sizes follow the screen's
 *    width and the wall is larger than the banner, so the lean never leaves a corner empty.
 * Decoration only: hidden from screen readers, empty alt.
 */
const COLUMNS = ["95s", "120s", "105s", "130s", "100s", "115s", "125s", "98s", "110s", "128s", "102s"];
const PER_COLUMN = 5;

export default function CardsWall({ images }: { images: string[] }) {
  if (!images.length) return null;
  return (
    <div
      aria-hidden
      dir="ltr"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    >
      <div className="absolute -top-[14vw] left-1/2 flex w-max origin-top -translate-x-1/2 rotate-[7deg] gap-[2.6vw] sm:gap-[1.6vw] lg:-top-[10vw] lg:gap-[1.05vw]">
        {COLUMNS.map((speed, c) => (
          <div
            key={speed}
            style={{ animationDuration: speed }}
            className="flex h-max animate-wall-climb flex-col even:[animation-direction:reverse] max-lg:nth-[n+9]:hidden max-sm:nth-[n+7]:hidden"
          >
            {Array.from({ length: PER_COLUMN * 2 }, (_, i) => {
              const at = i % PER_COLUMN;
              const lights = (c * 2 + at) % 5 === 0;
              return (
                <span
                  key={i}
                  style={lights ? { animationDelay: `${-((c * 5 + at * 3) % 16)}s` } : undefined}
                  className={cn(
                    "relative mb-[2.6vw] block aspect-[5/7] w-[25vw] flex-none overflow-hidden rounded-[12px] bg-sunken shadow-[0_10px_22px_-12px_rgb(11_31_61/0.55)] sm:mb-[1.6vw] sm:w-[16vw] sm:rounded-[14px] lg:mb-[1.05vw] lg:w-[10vw]",
                    lights && "animate-wall-light",
                  )}
                >
                  <Image
                    src={images[(c * PER_COLUMN + at) % images.length]!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 10vw, (min-width: 640px) 16vw, 25vw"
                    quality={60}
                    className="object-cover"
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {/* The page's colour: from the title down on phones, around the words on wider screens, and under the last cards */}
      <span className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_16%,color-mix(in_srgb,var(--bg-page)_90%,transparent)_34%,var(--bg-page)_78%)] md:bg-[radial-gradient(ellipse_max(38vw,650px)_68%_at_50%_54%,color-mix(in_srgb,var(--bg-page)_96%,transparent)_56%,transparent_100%),linear-gradient(to_bottom,transparent_70%,var(--bg-page)_99%)]" />
    </div>
  );
}
