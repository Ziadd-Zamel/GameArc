import Image from "next/image";
import { useTranslations } from "next-intl";

import { Reflection } from "@/components/features/catalogue/game-card";
import { Rail } from "@/components/features/catalogue/rail";
import { Link } from "@/i18n/navigation";

/** Game series, each a card with its games' covers in the game card's look, that opens the page of its games */
export default function GameSeries({ series, title }: { series: StoreGameSeries[]; title?: string }) {
  const t = useTranslations("Store.giftGamesPage");
  if (!series.length) return null;
  return (
    <section aria-labelledby="series" className="w-full">
      <div className="container-page flex flex-col gap-4 py-8 lg:gap-6 lg:py-12">
        <Rail
          label={title ?? t("series.title")}
          heading={{
            id: "series",
            title: title ?? t("series.title"),
            subtitle: title ? undefined : t("series.text"),
          }}
          itemClassName="w-[68%] sm:w-[40%] lg:w-[calc((100%-3*1.25rem)/4)]"
        >
          {series.map((s) => (
            <Link
              key={s.slug}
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
                      sizes="80px"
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
          ))}
        </Rail>
      </div>
    </section>
  );
}
