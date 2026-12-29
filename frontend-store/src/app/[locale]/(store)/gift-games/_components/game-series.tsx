import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Reflection } from "@/components/features/catalogue/game-card";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

const SHOWN = 4;
/** Games a series has at least to be one of those */
const BIG = 5;

/** Game series, each a card with its games' covers that opens the page of its games */
export function SeriesGrid({ series, label }: { series: StoreGameSeries[]; label: string }) {
  const t = useTranslations("Store.giftGamesPage");
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {series.map((s) => (
        // Room around the card for its shadow, which render-later would cut
        <li
          key={s.slug}
          className="-mx-2 -mb-6 render-later px-2 max-sm:nth-[n+5]:after-load pb-6 [contain-intrinsic-block-size:auto_260px]"
        >
          <Link
            href={`/gift-games/series/${s.slug}`}
            className="dark group/series relative isolate flex h-full flex-col overflow-hidden rounded-[18px] bg-navy text-fg-strong no-underline shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)] outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus-ring focus-visible:outline-solid"
          >
            <span className="relative block aspect-[2/1]">
              {s.wideImageUrl ? (
                <Image
                  src={s.wideImageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 420px, (min-width: 640px) 60vw, 100vw"
                  className="object-cover"
                />
              ) : null}
            </span>
            <span className="relative isolate flex flex-1 flex-col items-center px-3 pb-4 text-center">
              {s.wideImageUrl ? <Reflection src={s.wideImageUrl} /> : null}
              <span aria-hidden className="-mt-12 flex w-full justify-center gap-2">
                {s.coverUrls.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    width={80}
                    height={120}
                    className="aspect-[2/3] h-auto w-[30%] max-w-20 rounded-[10px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_12px_22px_-8px_rgb(0_0_0/0.8)] transition-[translate] duration-300 group-hover/series:-translate-y-1 motion-reduce:transition-none"
                  />
                ))}
              </span>
              <span className="mt-3 font-heading text-[18px] leading-tight font-bold">{s.name}</span>
              <span className="mt-1 text-[14px] font-semibold text-white/75">
                {t("games", { n: s.count })}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The four best selling of the big series (smaller ones only when there are too few), and the way to all of them */
export default function GameSeries({ series, title }: { series: StoreGameSeries[]; title?: string }) {
  const t = useTranslations("Store.giftGamesPage.series");
  if (!series.length) return null;
  const best = [...series.filter((s) => s.count >= BIG), ...series.filter((s) => s.count < BIG)].slice(
    0,
    SHOWN,
  );
  return (
    <section aria-labelledby="series" className="w-full render-later max-sm:after-load">
      <div className="container-page flex flex-col gap-4 py-8 lg:gap-6 lg:py-12">
        <SectionHeading
          id="series"
          title={title ?? t("title")}
          subtitle={title ? undefined : <span className="max-sm:hidden">{t("text")}</span>}
          action={
            <Link href="/gift-games/series" className={buttonVariants({ variant: "link" })}>
              {t("all")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          }
        />
        <SeriesGrid series={best} label={title ?? t("title")} />
      </div>
    </section>
  );
}
