import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Amount } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/** One shelf of seven; on phones and tablets the first six, three on a shelf */
const SHOWN = 7;

/*
 * The chosen gift cards standing on a shelf like in a shop: the cards themselves, whole, each lighting the wall behind
 * it in its own colours and mirrored in the shelf, with its name and price on the shelf's edge.
 */
export default async function HomeGiftCards({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = await getTranslations("Store");

  // Variables
  const cards = products.filter((p) => p.fromPrice !== null && p.imageUrl).slice(0, SHOWN);
  if (!cards.length) return null;

  return (
    <section
      aria-labelledby="home-gift-cards"
      className="w-full overflow-hidden border-y border-line-subtle bg-surface"
    >
      <div className="container-page flex flex-col gap-6 py-7 sm:py-9 lg:gap-9 lg:py-12">
        <SectionHeading
          id="home-gift-cards"
          title={t("home.giftCards.title")}
          subtitle={<span className="max-sm:hidden">{t("home.giftCards.subtitle")}</span>}
          action={
            <Link href="/gift-cards" className={buttonVariants({ variant: "link" })}>
              {t("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          }
        />
        <ul className="relative isolate flex flex-wrap justify-center gap-y-7">
          {cards.map((p) => (
            <li
              key={p.id}
              className="group/gift relative flex w-1/3 flex-col max-lg:nth-[7]:hidden lg:w-[14.28%]"
            >
              <div className="relative px-1.5 sm:px-5 lg:px-2.5">
                {/* The card's own light on the wall */}
                <Image
                  src={p.imageUrl!}
                  alt=""
                  width={64}
                  height={90}
                  loading="eager"
                  className="absolute inset-x-0 -top-2 -z-10 h-[108%] w-full object-cover opacity-45 blur-[28px] saturate-150 transition-opacity duration-300 group-hover/gift:opacity-75 motion-reduce:transition-none dark:opacity-35"
                />
                <Image
                  src={p.imageUrl!}
                  alt=""
                  width={500}
                  height={700}
                  sizes="(min-width: 1024px) 155px, (min-width: 640px) 28vw, 30vw"
                  className="aspect-[5/7] h-auto w-full rounded-[10px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.25),0_10px_18px_-8px_rgb(6_18_40/0.6)] transition-[translate] duration-300 ease-out group-hover/gift:-translate-y-2 motion-reduce:transition-none lg:rounded-[12px]"
                />
              </div>
              {/* The shelf: one line under the whole row, with the card mirrored in it */}
              <div className="relative h-7 overflow-hidden border-t-2 border-card-edge bg-[linear-gradient(to_bottom,var(--bg-sunken),transparent)] lg:h-9">
                <div
                  aria-hidden
                  className="px-1.5 opacity-35 [mask-image:linear-gradient(to_bottom,#000,transparent_28px)] sm:px-5 lg:px-2.5"
                >
                  <Image
                    src={p.imageUrl!}
                    alt=""
                    width={500}
                    height={700}
                    sizes="(min-width: 1024px) 155px, (min-width: 640px) 28vw, 30vw"
                    className="aspect-[5/7] h-auto w-full -scale-y-100 rounded-[10px] object-cover"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col items-center justify-between gap-1 px-1 text-center">
                <h3 className="line-clamp-2 text-[13px] leading-[1.35] font-extrabold text-fg-strong sm:text-[15px]">
                  <Link
                    href={productPath(p.kind, p.slug)}
                    className="rounded-[12px] text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-[12px] focus-visible:after:outline-2 focus-visible:after:outline-focus-ring focus-visible:after:outline-solid"
                  >
                    <bdi>{p.name}</bdi>
                  </Link>
                </h3>
                <p className="flex flex-wrap items-baseline justify-center gap-x-1">
                  <span className="text-[12px] font-semibold text-fg-muted">{t("from")}</span>
                  <Amount
                    value={Number(p.fromPrice)}
                    className="font-heading text-[16px] font-extrabold lg:text-[20px]"
                  />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
