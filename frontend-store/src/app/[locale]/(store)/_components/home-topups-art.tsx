"use client";

import { cn } from "cn";

import { ArtBackdrop } from "@/components/features/catalogue/product-art";
import { useTurn } from "./use-turn";

/** The top-ups panel's background: the games' own art, blurred like on their cards, one game after the other */
export default function HomeTopupsArt({ images }: { images: string[] }) {
  const { root, shown, near } = useTurn<HTMLDivElement>(images.length);

  return (
    <div
      ref={root}
      aria-hidden
      className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[#eef2f9] dark:bg-[#0b1526]"
    >
      {images.map((src, i) =>
        near(i) ? (
          <div
            key={src}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none",
              i === shown ? "opacity-100" : "opacity-0",
            )}
          >
            <ArtBackdrop
              art={{ src, alt: "", width: 1024, height: 1024 }}
              className="rotate-20 opacity-35 blur-[30px] saturate-[1.6]"
            />
          </div>
        ) : null,
      )}
    </div>
  );
}
