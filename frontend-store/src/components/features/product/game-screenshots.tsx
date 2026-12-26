"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SectionHeading } from "@/components/ui/section-heading";

/**
 * Pictures of the game being played: a row phones swipe, and from 861px one big picture beside four small ones.
 * A tap opens them large, where the arrows (and the arrow keys) go through all of them.
 */
export function GameScreenshots({ name, shots }: { name: string; shots: string[] }) {
  const t = useTranslations("Store.product.game");
  const [open, setOpen] = React.useState<number | null>(null);
  // Fewer than five would leave a hole beside the big one: then all are the same size
  const mosaic = shots.length >= 5;
  const move = (by: number) => setOpen((i) => (i === null ? null : (i + by + shots.length) % shots.length));

  return (
    <section aria-labelledby="shots-h" className="mx-auto w-full max-w-[900px]">
      <SectionHeading id="shots-h" title={t("screenshots")} className="mb-3.5" />
      <ul className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 min-[861px]:mx-0 min-[861px]:grid min-[861px]:grid-cols-4 min-[861px]:overflow-visible min-[861px]:px-0">
        {shots.map((src, i) => (
          <li
            key={src}
            className={cn(
              "w-[84%] flex-none snap-center min-[861px]:w-auto",
              mosaic
                ? "min-[861px]:first:col-span-2 min-[861px]:first:row-span-2 min-[861px]:nth-[n+6]:hidden"
                : "min-[861px]:col-span-2",
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={t("open", { n: i + 1, total: shots.length })}
              className="relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-[14px] bg-sunken outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--focus-ring)] min-[861px]:h-full"
            >
              <Image
                src={src}
                alt={t("shotAlt", { name, n: i + 1 })}
                fill
                sizes={
                  i === 0 || !mosaic ? "(min-width: 861px) 445px, 84vw" : "(min-width: 861px) 218px, 84vw"
                }
                className="object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent
          size="xl"
          closeLabel={t("close")}
          aria-describedby={undefined}
          className="data-[size=xl]:[--dlg-w:1200px]"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
        >
          <DialogTitle className="flex min-h-[68px] items-center px-5 pe-16 text-[15px] tabular-nums">
            {t("shotOf", { n: (open ?? 0) + 1, total: shots.length })}
          </DialogTitle>
          {open !== null ? (
            <div className="relative aspect-video w-full bg-navy">
              <Image
                src={shots[open]}
                alt={t("shotAlt", { name, n: open + 1 })}
                fill
                sizes="(min-width: 1232px) 1200px, 100vw"
                className="object-contain"
              />
            </div>
          ) : null}
          {/* Pictures go left to right in both languages, like the arrow keys */}
          <div dir="ltr" className="flex justify-center gap-3 p-3">
            <Button variant="outline" size="icon" aria-label={t("previous")} onClick={() => move(-1)}>
              <ChevronLeftIcon aria-hidden />
            </Button>
            <Button variant="outline" size="icon" aria-label={t("next")} onClick={() => move(1)}>
              <ChevronRightIcon aria-hidden />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
