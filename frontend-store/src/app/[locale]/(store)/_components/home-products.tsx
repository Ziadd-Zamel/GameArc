import type * as React from "react";
import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";

import { ProductCard } from "@/components/features/catalogue/product-card";
import { Rail } from "@/components/features/catalogue/rail";
import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * A home row of products (the approved ProductCard) that scrolls sideways: about two and a half cards in view on
 * phones (the next one peeking in), five on wide screens, with arrows beside the title when the row overflows.
 *  - "plain": on the page, like the categories row.
 *  - "special": a full-width dark band (always the dark look, the .dark class switches its tokens) with a lime
 *    kicker and icon over the title, and the brand mark large and faint in the corner, for the section the home page
 *    leads with (most popular).
 *  - `viewAll`: the "View all" link beside the title (the store page, filtered).
 *  - `ranked`: a chart: the first ten cards carry their place as a big outlined number at their start (most popular).
 * Hidden when there are no products.
 */
export default async function HomeProducts({
  id,
  title,
  subtitle,
  kicker,
  icon,
  products,
  locale,
  variant = "plain",
  priority = false,
  viewAll,
  ranked = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  kicker?: string;
  icon?: React.ReactNode;
  products: StoreProductCard[];
  locale: string;
  variant?: "plain" | "special";
  /** Loads the first cards' artwork early (a row near the top of the page). */
  priority?: boolean;
  viewAll?: string;
  ranked?: boolean;
}) {
  const t = await getTranslations("Store");
  if (!products.length) return null;
  const special = variant === "special";
  const items = products.map((p) => toCatalogueProduct(p, locale));

  const heading = {
    id,
    title: special ? (
      <span className="flex flex-col gap-1.5">
        {kicker ? (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-lime [&>svg]:size-4">
            {icon}
            {kicker}
          </span>
        ) : null}
        {title}
      </span>
    ) : (
      title
    ),
    subtitle: subtitle ? <span className="max-sm:hidden">{subtitle}</span> : undefined,
    action: viewAll ? (
      <Link href={viewAll} className={buttonVariants({ variant: "link" })}>
        {t("viewAll")}
        <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
      </Link>
    ) : undefined,
  };

  const sizes = "(min-width: 1024px) 230px, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 44vw";

  const row = (
    <Rail
      label={title}
      heading={heading}
      itemClassName={
        ranked
          ? "w-[56%] sm:w-[38%] md:w-[29%] lg:w-[calc((100%-3*1.25rem)/4)]"
          : "w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-4*1.25rem)/5)]"
      }
    >
      {items.map((product, i) =>
        ranked ? (
          <div key={product.id} className="flex h-full items-end">
            {/* The place in the chart: a big outlined number at the card's start, tucked under its edge */}
            <span
              aria-hidden
              className="relative z-0 -me-3 w-[0.62em] flex-none pb-16 text-center font-heading text-[92px] leading-none font-black text-transparent [-webkit-text-stroke:2.5px_var(--color-lime)] select-none sm:text-[108px]"
            >
              {i < 10 ? i + 1 : ""}
            </span>
            <div className="relative z-[1] min-w-0 flex-1">
              <span className="sr-only">{t("rank", { n: i + 1 })}</span>
              <ProductCard product={product} sizes={sizes} priority={priority && i < 3} />
            </div>
          </div>
        ) : (
          <ProductCard key={product.id} product={product} sizes={sizes} priority={priority && i < 3} />
        ),
      )}
    </Rail>
  );

  if (!special) {
    return (
      <section
        aria-labelledby={id}
        className="container-page flex flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:py-11"
      >
        {row}
      </section>
    );
  }

  return (
    <section aria-labelledby={id} className={cn("dark relative isolate w-full overflow-hidden bg-raised")}>
      {/* A soft navy depth from the top, and the brand mark faint in the corner */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_50%_0%,rgb(46_111_214/0.18),transparent_60%)]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- a decorative brand mark, no layout or loading needs */}
      <img
        src="/brand/icon-reversed.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute -end-16 -bottom-12 -z-10 w-72 opacity-[0.05] select-none sm:w-96"
      />
      <div className="container-page flex flex-col gap-4 py-9 text-fg-strong sm:gap-5 sm:py-11 lg:py-14">
        {row}
      </div>
    </section>
  );
}
