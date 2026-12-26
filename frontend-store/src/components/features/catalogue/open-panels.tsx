"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import { Price } from "@/components/features/catalogue/price";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";

/*
 * A special row: games as tall panels of their wide artwork, straight on the page. One stands open with its name, price
 * and button; the others wait beside it and open when pointed at or reached with the keyboard. On phones they are a
 * row to swipe, every one of them open. Each panel is one link. Hidden when there are no products.
 */
const MOST = 6;

export default function OpenPanels({
  id,
  title,
  subtitle,
  products,
  viewAll,
}: {
  id: string;
  title: string;
  subtitle?: string;
  products: StoreProductCard[];
  viewAll?: string;
}) {
  // Translation
  const t = useTranslations("Store");

  // State
  const [open, setOpen] = React.useState(0);

  if (!products.length) return null;
  return (
    <section
      aria-labelledby={id}
      className="container-page flex w-full flex-col gap-4 py-7 sm:gap-5 sm:py-9 lg:py-11"
    >
      <SectionHeading
        id={id}
        title={title}
        // On phones the link needs the room beside the title
        subtitle={subtitle && viewAll ? <span className="max-sm:hidden">{subtitle}</span> : subtitle}
        action={
          viewAll ? (
            <Link href={viewAll} className={buttonVariants({ variant: "link" })}>
              {t("viewAll")}
              <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
            </Link>
          ) : undefined
        }
      />
      <ul
        aria-labelledby={id}
        className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto overscroll-x-contain px-gutter pt-1 pb-3 sm:-mx-gutter-sm sm:scroll-px-gutter-sm sm:px-gutter-sm md:mx-0 md:h-[380px] md:overflow-visible md:p-0 lg:h-[440px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.slice(0, MOST).map((p, i) => (
          <li
            key={p.id}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
            onFocus={() => setOpen(i)}
            className={cn(
              "h-[250px] w-[84%] flex-none snap-start transition-[flex-grow] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] motion-reduce:transition-none sm:w-[56%] md:h-full md:w-0 md:basis-0",
              open === i ? "md:grow-[5.5]" : "md:grow",
            )}
          >
            <Panel product={p} open={open === i} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Panel({ product, open }: { product: StoreProductCard; open: boolean }) {
  // Translation
  const t = useTranslations("Store");

  // Variables
  const art = product.wideImageUrl ?? product.imageUrl;
  const game = product.kind === "STEAM_GAME";

  return (
    <Link
      href={productPath(product.kind, product.slug)}
      className="dark relative block size-full overflow-hidden rounded-[22px] bg-navy text-white no-underline shadow-[0_18px_34px_-22px_rgb(11_31_61/0.7)] outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus-ring focus-visible:outline-solid lg:rounded-[26px]"
    >
      {art ? (
        <Image
          src={art}
          alt=""
          fill
          sizes="(min-width: 1024px) 800px, (min-width: 768px) 680px, 480px"
          className="object-cover"
        />
      ) : null}
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgb(4_12_32/0.92),rgb(4_12_32/0.45)_30%,transparent_58%)]"
      />
      <span className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-3 md:inset-x-2 md:bottom-3 lg:inset-x-3 lg:bottom-5 lg:gap-4 xl:inset-x-[22px]">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            width={64}
            height={game ? 96 : 64}
            sizes="64px"
            className={cn(
              "w-14 flex-none rounded-[14px] object-cover shadow-[0_0_0_2px_rgb(255_255_255/0.85),0_10px_20px_-8px_rgb(0_0_0/0.9)] md:w-12 lg:w-16",
              game ? "aspect-[2/3]" : "aspect-square",
            )}
          />
        ) : null}
        <span
          className={cn(
            "flex min-w-0 flex-1 items-center justify-between gap-3 transition-opacity duration-300",
            open ? "md:delay-150" : "md:opacity-0 md:duration-100",
          )}
        >
          <span className="flex min-w-0 flex-col items-start gap-0.5">
            <span
              dir="auto"
              className="line-clamp-2 text-start font-heading text-[18px] leading-[1.4] font-bold lg:text-[28px]"
            >
              {product.name}
            </span>
            {product.fromPrice === null ? null : (
              <Price
                amount={Number(product.fromPrice)}
                was={product.compareAtPrice ? Number(product.compareAtPrice) : null}
                from
                discount="percent"
              />
            )}
          </span>
          <span
            className={buttonVariants({
              className: "h-11! w-11 min-w-0 flex-none p-0 lg:h-[52px]! lg:w-auto lg:px-6 lg:text-[17px]",
            })}
          >
            <span className="max-lg:sr-only">{t(game ? "view" : "topUp")}</span>
            <ChevronLeftIcon aria-hidden className="size-5 lg:hidden ltr:rotate-180" />
          </span>
        </span>
      </span>
    </Link>
  );
}
