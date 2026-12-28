import Image from "next/image";
import { ChevronLeftIcon, ZapIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { Reflection } from "@/components/features/catalogue/game-card";
import { Amount } from "@/components/features/catalogue/price";
import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/** The first two on their wide artwork, then a line of five cards (two lines of two on phones) */
const BIG = 2;
const SMALL = 5;

/** A top-up on its game's wide artwork, shown whole, over the artwork's own reflection */
async function BigTopup({ product, priority }: { product: StoreProductCard; priority: boolean }) {
  const t = await getTranslations("Store");
  const wide = product.wideImageUrl ?? product.imageUrl;
  return (
    <article className="dark group/big relative isolate flex flex-col overflow-hidden rounded-[18px] bg-navy text-fg-strong shadow-[0_14px_26px_-18px_rgb(11_31_61/0.7)] transition-[translate] duration-(--duration-base) ease-out focus-within:has-[a:focus-visible]:outline-2 focus-within:has-[a:focus-visible]:outline-offset-3 focus-within:has-[a:focus-visible]:outline-focus-ring focus-within:has-[a:focus-visible]:outline-solid hover:-translate-y-1 motion-reduce:transition-none">
      <span className="relative block aspect-[1920/620]">
        {wide ? (
          <Image
            src={wide}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1240px) 590px, (min-width: 768px) 48vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </span>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)]">
        <span className="relative isolate [grid-area:1/1]">{wide ? <Reflection src={wide} /> : null}</span>
        <div className="z-[1] flex items-center gap-3 px-3 py-3 [grid-area:1/1] lg:gap-4 lg:px-5 lg:py-4">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt=""
              width={96}
              height={96}
              className="size-16 flex-none rounded-[14px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_12px_24px_-8px_rgb(0_0_0/0.8)] lg:size-20 lg:rounded-[16px]"
            />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="line-clamp-1 font-heading text-[17px] leading-snug font-extrabold min-[390px]:text-[18px] lg:text-[24px]">
              <Link
                href={productPath(product.kind, product.slug)}
                className="text-inherit no-underline outline-none after:absolute after:inset-0"
              >
                <bdi>{product.name}</bdi>
              </Link>
            </h3>
            {product.fromPrice === null ? null : (
              <p className="flex items-baseline gap-1.5">
                <span className="text-[13px] font-semibold whitespace-nowrap text-white/75 lg:text-[15px]">
                  {t("from")}
                </span>
                <Amount
                  value={Number(product.fromPrice)}
                  size="lg"
                  className="font-heading font-extrabold lg:text-[24px]"
                />
              </p>
            )}
          </div>
          <span
            aria-hidden
            className={buttonVariants({
              className: "flex-none max-sm:px-4 max-[389px]:[&>svg]:hidden lg:px-7",
            })}
          >
            <ZapIcon />
            {t("topUp")}
          </span>
        </div>
      </div>
    </article>
  );
}

/* The chosen top-ups, all in view: the first two large, the next ones as the catalogue's cards */
export default async function HomeTopups({
  products,
  locale,
}: {
  products: StoreProductCard[];
  locale: string;
}) {
  // Translation
  const t = await getTranslations("Store");

  // Variables
  const sold = products.filter((p) => p.fromPrice !== null);
  if (!sold.length) return null;
  const big = sold.slice(0, BIG);
  const small = sold.slice(BIG, BIG + SMALL);

  return (
    <section aria-labelledby="home-topups" className="w-full">
      <div className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:gap-6 lg:py-12">
        <SectionHeading
          id="home-topups"
          title={t("home.topups.title")}
          subtitle={<span className="max-sm:hidden">{t("home.topups.subtitle")}</span>}
          action={
            <Link href="/top-ups" className={buttonVariants({ variant: "link" })}>
              {t("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          }
        />
        <ul className="grid gap-3 md:grid-cols-2 lg:gap-5">
          {big.map((p, i) => (
            <li key={p.id} className={cn("min-w-0", big.length === 1 && "md:col-span-2")}>
              <BigTopup product={p} priority={i === 0} />
            </li>
          ))}
        </ul>
        {small.length ? (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5">
            {small.map((p) => (
              <li key={p.id} className="lg:block max-lg:nth-[5]:hidden">
                <ProductCard
                  product={toCatalogueProduct(p, locale)}
                  sizes="(min-width: 1024px) 230px, (min-width: 640px) 23vw, 46vw"
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
