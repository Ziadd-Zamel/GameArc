import * as React from "react";
import Image from "next/image";
import { cn } from "cn";

/*
 * The Top-ups banner's backdrop: a tilted wall of the store's game pictures from corner to corner, each row sliding
 * slowly the other way to the one above, and now and then a game lighting up in lime (all still under reduced motion).
 * The pictures keep their full colour; only the page's own colour lies behind the words and under the last row, so in
 * both themes the banner belongs to the page.
 *  - Phones leave out the last two rows: the page's colour hides them there.
 *  - It starts to move and to light up once the page has loaded (6s, --animate-wall-slide).
 *  - A row is the same pictures twice, moved by half its width, so the loop has no seam. Phones draw half of them (six
 *    already fill the screen) at half the time, so the speed is the same. Sizes follow the screen's
 *    width and the wall starts above and before the banner, so the tilt never leaves a corner empty.
 * Decoration only: hidden from screen readers, empty alt.
 */
const ROWS = ["120s", "150s", "135s", "160s", "140s"];
const PER_ROW = 12;

export default function GamesWall({ images }: { images: string[] }) {
  if (!images.length) return null;
  return (
    <div
      aria-hidden
      dir="ltr"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    >
      <div className="absolute -top-[17vw] -left-[10vw] flex w-max origin-[60vw_0] -rotate-[7deg] flex-col gap-[2.6vw] sm:-top-[12vw] sm:gap-[1.6vw] lg:-top-[8.5vw] lg:gap-[1.05vw]">
        {ROWS.map((speed, r) => (
          <div
            key={speed}
            style={{ "--slide": speed } as React.CSSProperties}
            className={cn(
              "flex w-max animate-wall-slide [animation-duration:calc(var(--slide)/2)] sm:[animation-duration:var(--slide)] even:[animation-direction:reverse]",
              r > 2 && "max-sm:hidden",
            )}
          >
            {Array.from({ length: PER_ROW * 2 }, (_, i) => {
              const at = i % PER_ROW;
              const lights = (r * 2 + at) % 5 === 0;
              const delay = lights ? { animationDelay: `${6 + ((r * 5 + at * 3) % 16)}s` } : undefined;
              return (
                <span
                  key={i}
                  style={delay}
                  className={cn(
                    "relative me-[2.6vw] block size-[27vw] flex-none rounded-[16px] bg-sunken shadow-[0_10px_22px_-12px_rgb(11_31_61/0.55)] sm:me-[1.6vw] sm:size-[17vw] lg:me-[1.05vw] lg:size-[10.4vw]",
                    lights && "animate-wall-light",
                    at >= PER_ROW / 2 && "max-sm:hidden",
                  )}
                >
                  <Image
                    src={images[(r * 6 + at) % images.length]!}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 11vw, (min-width: 640px) 17vw, 27vw"
                    quality={60}
                    className="rounded-[inherit] object-cover max-sm:loading:hidden"
                  />
                  {lights ? (
                    <span
                      style={delay}
                      className="absolute -inset-1 animate-wall-frame rounded-[20px] border-4 border-lime opacity-0"
                    />
                  ) : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {/* The page's colour: from the title down on phones, around the words on wider screens, and under the last row */}
      <span className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_16%,color-mix(in_srgb,var(--bg-page)_90%,transparent)_34%,var(--bg-page)_78%)] md:bg-[radial-gradient(ellipse_max(37vw,620px)_62%_at_50%_52%,color-mix(in_srgb,var(--bg-page)_95%,transparent)_46%,transparent_100%),linear-gradient(to_bottom,transparent_70%,var(--bg-page)_99%)]" />
    </div>
  );
}
