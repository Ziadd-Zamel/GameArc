import Image from "next/image";

/*
 * The hero's backdrop: the store's game images as a wall of floating cards laid back in 3D, in the product card's art
 * style (each image sharp and whole, rounded, with the card's soft double shadow), on the dark backdrop the hero
 * always uses.
 *  - Columns, every other one set half a card lower, rise and fall slowly in opposite directions (never under
 *    reduced motion).
 *  - A navy shade at the edges leads the eye to the banner.
 *  - The wall fades out at the top and bottom so the banner stays the focus.
 * Decoration only: hidden from screen readers, empty alt. The images repeat until the wall is full.
 */
const COLUMNS = 11;
const PER_COLUMN = 5;

export default function HeroWall({ images }: { images: string[] }) {
  if (!images.length)
    return <div aria-hidden className="absolute inset-0 bg-raised" />;

  // Fill every column, starting each further along the list so the same image never sits side by side
  const columns = Array.from({ length: COLUMNS }, (_, c) =>
    Array.from(
      { length: PER_COLUMN },
      (_, r) => images[(c * 2 + r) % images.length],
    ),
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden bg-raised select-none"
    >
      {/* The wall, laid back in 3D */}
      <div className="absolute inset-0 [perspective:1400px] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
        <div className="absolute top-1/2 left-1/2 flex w-[260%] gap-3 [transform:translate(-50%,-50%)_rotateX(32deg)_rotateZ(-16deg)] sm:w-[170%] sm:gap-4 lg:w-[125%] lg:gap-5">
          {columns.map((column, c) => (
            <div
              key={c}
              className="flex min-w-0 flex-1 flex-col gap-3 odd:mt-[6%] motion-safe:animate-wall-rise even:[animation-direction:alternate-reverse] sm:gap-4 lg:gap-5"
            >
              {column.map((src, r) => (
                <div
                  key={r}
                  className="relative aspect-[3/4] overflow-hidden rounded-[12px] bg-white/5 shadow-[0_1px_1.5px_rgb(4_12_32/0.35),0_10px_14px_rgb(4_12_32/0.34)]"
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 130px, 24vw"
                    quality={60}
                    className="object-contain"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* A light wash so the wall sits back, and a navy shade at the edges that leads the eye to the banner */}
      <div className="absolute inset-0 bg-raised/45" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(4_12_32/0.75)_100%)]" />
    </div>
  );
}
