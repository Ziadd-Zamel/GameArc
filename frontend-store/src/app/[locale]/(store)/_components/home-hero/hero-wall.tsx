import Image from "next/image";
import { cn } from "cn";

/*
 * The hero's backdrop: the store's game images as a wall of floating cards laid back in 3D, in the product card's art
 * style (each image sharp, rounded, with the card's soft double shadow; it fills its card, so a square one loses its sides), on the dark backdrop the hero
 * always uses.
 *  - Columns, every other one set half a card lower, rise and fall slowly in opposite directions (never under
 *    reduced motion).
 *  - A navy shade at the edges leads the eye to the banner.
 *  - The wall fades into the backdrop at the top and bottom so the banner stays the focus. The fade is the backdrop's
 *    colour laid over it, not a mask: a mask would be worked out again on every frame.
 *  - Phones load only the pictures their narrow part of the wall shows (ON_PHONES), after the page itself.
 *  - Its size never depends on how many cards have arrived: the columns have a set width and the wall a set height
 *    (6% + 5 cards of 3:4 + 4 gaps, in terms of its width and gap; a hair less, so the cards decide the last pixel), so nothing moves while the page is still loading.
 * Decoration only: hidden from screen readers, empty alt. The images repeat until the wall is full.
 */
/** Which five images each of the 11 columns shows. The columns behind the banner take the left ones again, so the two
    sides of the banner show different images */
const COLUMNS = [0, 1, 2, 3, 0, 1, 2, 4, 5, 6, 3];
const PER_COLUMN = 5;
/** The cards a phone shows ("#"), a row of the wall per line, in both directions of writing; the taller banner (a square phone picture, words) shows more */
const ON_PHONES = ["...##.##...", "..#######..", "..#######..", "...#####...", "...#.#.#..."];
const ON_PHONES_TALL = [".#########.", "..#######..", "..#######..", "..#######..", "...#####..."];

export default function HeroWall({ images, tall }: { images: string[]; tall: boolean }) {
  if (!images.length) return <div aria-hidden className="absolute inset-0 -z-10 bg-raised" />;

  const columns = COLUMNS.map((c) =>
    Array.from({ length: PER_COLUMN }, (_, r) => images[(c * PER_COLUMN + r) % images.length]),
  );

  const onPhones = tall ? ON_PHONES_TALL : ON_PHONES;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-raised select-none"
    >
      {/* The wall, laid back in 3D */}
      <div className="@container absolute inset-0 [perspective:1400px]">
        <div className="absolute top-1/2 left-1/2 flex min-h-[calc(var(--w)*0.666061-var(--g)*2.060606-0.3px)] w-(--w) gap-(--g) [--g:--spacing(3)] [--w:260cqw] [transform:translate(-50%,-50%)_rotateX(32deg)_rotateZ(-16deg)] sm:[--g:--spacing(4)] sm:[--w:170cqw] lg:[--g:--spacing(5)] lg:[--w:125cqw]">
          {columns.map((column, c) => (
            <div
              key={c}
              className="flex w-[calc((100%-var(--g)*10)/11)] flex-none flex-col gap-(--g) odd:mt-[6%] motion-safe:animate-wall-rise even:[animation-direction:alternate-reverse]"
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
                    sizes="(min-width: 1024px) 130px, (min-width: 640px) 24vw, 32vw"
                    quality={60}
                    fetchPriority="low"
                    className={cn(
                      "object-cover max-sm:loading:hidden",
                      onPhones[r]![c] !== "#" && "max-sm:hidden",
                    )}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* A light wash so the wall sits back, and a navy shade at the edges that leads the eye to the banner */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--bg-raised),transparent_18%,transparent_82%,var(--bg-raised))]" />
      <div className="absolute inset-0 bg-raised/45" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(4_12_32/0.75)_100%)]" />
    </div>
  );
}
