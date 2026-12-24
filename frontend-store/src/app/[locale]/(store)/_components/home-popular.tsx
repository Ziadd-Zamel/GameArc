import { ChevronLeftIcon, FlameIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

/*
 * Home: most popular, the first five of the dashboard's picks that can be bought, on a full-width dark band (always
 * the dark look, the .dark class switches its tokens). A chart: each place is a clean number on its own line over the
 * card, never behind the name. Phones scroll it sideways. Hidden when there is nothing to show.
 */
const PLACES = 5;

export default async function HomePopular({
  products,
  locale,
}: {
  products: StoreProductCard[];
  locale: string;
}) {
  const t = await getTranslations("Store.home.popular");
  const ts = await getTranslations("Store");
  const top = products.filter((p) => p.fromPrice !== null).slice(0, PLACES);
  if (!top.length) return null;
  return (
    <section
      aria-labelledby="home-popular"
      className="dark relative isolate w-full overflow-hidden bg-raised [--card-ring:var(--bg-raised)]"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_50%_0%,rgb(46_111_214/0.18),transparent_60%)]"
      />
      <div className="container-page flex flex-col gap-4 py-9 text-fg-strong sm:gap-5 sm:py-11 lg:py-14">
        <SectionHeading
          id="home-popular"
          title={
            <span className="flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-lime [&>svg]:size-4">
                <FlameIcon aria-hidden />
                {t("kicker")}
              </span>
              {t("title")}
            </span>
          }
          subtitle={<span className="max-sm:hidden">{t("subtitle")}</span>}
          action={
            <Link href="/shop" className={buttonVariants({ variant: "link" })}>
              {ts("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          }
        />
        <ol className="-mx-gutter grid snap-x snap-mandatory scroll-px-gutter auto-cols-[46%] grid-flow-col gap-3 overflow-x-auto px-gutter pb-2 [scrollbar-width:none] sm:-mx-gutter-sm sm:scroll-px-gutter-sm sm:auto-cols-[30%] sm:px-gutter-sm lg:mx-0 lg:auto-cols-[calc((100%-4*1.25rem)/5)] lg:gap-5 lg:px-0 [&::-webkit-scrollbar]:hidden">
          {top.map((p, i) => (
            <li key={p.id} className="flex min-w-0 snap-start flex-col gap-2.5">
              <span aria-hidden className="flex items-center gap-2.5">
                <span className="font-heading text-[32px] leading-none font-extrabold text-lime">
                  {i + 1}
                </span>
                <span className="h-px flex-1 bg-[linear-gradient(90deg,var(--color-lime),transparent)] opacity-50 rtl:bg-[linear-gradient(270deg,var(--color-lime),transparent)]" />
              </span>
              <span className="sr-only">{ts("rank", { n: i + 1 })}</span>
              <ProductCard
                product={toCatalogueProduct(p, locale)}
                sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 46vw"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
