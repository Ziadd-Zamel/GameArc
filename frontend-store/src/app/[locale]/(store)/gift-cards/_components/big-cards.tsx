import Image from "next/image";
import { cn } from "cn";
import { getTranslations } from "next-intl/server";

import type { CatalogueProduct } from "@/components/features/types";
import { Link } from "@/i18n/navigation";

/*
 * The top of /gift-cards: the page's title on a lime panel and the five biggest cards, whole and all in view, standing
 * out of its lower edge. A tap opens a card; nothing depends on a mouse. Phones: two large cards over three; from sm:
 * one row.
 */
export default async function BigCards({ cards }: { cards: CatalogueProduct[] }) {
  // Translation
  const t = await getTranslations("Store.giftCardsPage");

  return (
    <section className="container-page pt-4 lg:pt-6">
      <div className="relative isolate px-3.5 pt-5 sm:px-6 lg:px-9 lg:pt-7">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 bottom-[74px] -z-10 rounded-[26px] bg-lime sm:bottom-[76px] lg:bottom-[104px] lg:rounded-[40px]"
        />
        <h1 className="text-center font-heading text-[44px] leading-[1.25] font-extrabold text-navy sm:text-[56px] lg:text-[76px]">
          {t("title")}
        </h1>
        <ul
          aria-label={t("title")}
          className="mt-4 grid grid-cols-6 gap-2.5 sm:mt-5 sm:grid-cols-5 sm:gap-3 lg:mt-6 lg:gap-5"
        >
          {cards.map((c, i) => (
            <li key={c.id} className={cn(i < 2 ? "col-span-3" : "col-span-2", "sm:col-span-1")}>
              <Link
                href={c.href}
                className="relative block aspect-[5/7] overflow-hidden rounded-[14px] bg-navy shadow-[0_18px_28px_-14px_rgb(11_31_61/0.6)] outline-none transition-transform duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus-ring focus-visible:outline-solid active:scale-[0.97] motion-reduce:transition-none lg:rounded-[20px] dark:ring-1 dark:ring-white/20"
              >
                <Image
                  src={c.art!.src}
                  alt={c.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 210px, (min-width: 640px) 18vw, 45vw"
                  className="object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
