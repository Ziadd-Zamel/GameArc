import Image from "next/image";
import { cn } from "cn";
import { getLocale, getTranslations } from "next-intl/server";

import { toCatalogueProduct } from "@/components/features/catalogue/to-catalogue-product";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import MouseDepth from "./mouse-depth";

/**
 * Where each card floats: the first in the middle over the title, two on each side of it. Phones: the first in the
 * middle, the others at its corners. `depth` is how far it follows the mouse, in px (the nearer, the farther).
 */
const PLACES = [
  {
    at: "z-10 left-1/2 top-[46px] w-[158px] -translate-x-1/2 lg:top-7 lg:w-(--middle)",
    tilt: "-rotate-3",
    depth: 10,
    float: "[animation-duration:7s]",
  },
  {
    at: "start-[3%] top-0 w-[108px] lg:start-[3%] lg:top-[5%] lg:w-[16vw] lg:max-w-[312px]",
    tilt: "-rotate-9",
    depth: 26,
    float: "[animation-duration:8s] [animation-delay:-2s]",
  },
  {
    at: "end-[3%] bottom-0 w-[112px] lg:end-[3%] lg:bottom-[5%] lg:w-[16vw] lg:max-w-[312px]",
    tilt: "rotate-8",
    depth: 26,
    float: "[animation-duration:9s] [animation-delay:-5s]",
  },
  {
    at: "end-[5%] top-[6px] w-[92px] lg:end-[17.5%] lg:top-[4%] lg:w-[12vw] lg:max-w-[232px]",
    tilt: "rotate-6 lg:-rotate-6",
    depth: 16,
    float: "[animation-duration:7.5s] [animation-delay:-4s]",
  },
  {
    at: "start-[5%] bottom-[4px] w-[96px] lg:start-[17.5%] lg:bottom-[4%] lg:w-[12vw] lg:max-w-[232px]",
    tilt: "-rotate-6 lg:rotate-7",
    depth: 16,
    float: "[animation-duration:8.5s] [animation-delay:-1s]",
  },
];

/*
 * The top of /gift-cards, on the page's own colour: the title with the five biggest cards floating around it (the first
 * ones picked in the dashboard, then the other cards for a store or platform). A card opens its own page.
 */
export default async function CardsHero({
  products,
  picks,
  stores,
}: {
  products: StoreProductCard[];
  picks: StoreProductCard[];
  /** The category of the cards for a store or platform */
  stores: string;
}) {
  // Translation
  const t = await getTranslations("Store.giftCardsPage");
  const locale = await getLocale();

  // Page data
  const sold = products.filter((p) => p.fromPrice !== null && p.imageUrl);
  const cards = [
    ...new Set([
      ...picks.flatMap((pick) => sold.filter((p) => p.id === pick.id)),
      ...sold.filter((p) => p.category.slug === stores),
      ...sold,
    ]),
  ]
    .slice(0, PLACES.length)
    .map((p) => toCatalogueProduct(p, locale));

  return (
    <MouseDepth className="relative w-full overflow-x-clip pt-5 pb-8 [--middle:clamp(120px,(100svh-590px)/1.4,220px)] lg:min-h-[560px] lg:pt-0 lg:pb-12">
      <ul
        aria-label={t("title")}
        className="relative mx-auto h-[318px] max-w-[440px] lg:absolute lg:inset-0 lg:h-auto lg:max-w-none"
      >
        {cards.map((c, i) => {
          const place = PLACES[i];
          return (
            <li key={c.id} className={cn("absolute", place.at)}>
              <div
                className="transition-transform duration-500 ease-out motion-reduce:transform-none"
                style={{
                  transform: `translate3d(calc(var(--mx, 0) * ${place.depth}px), calc(var(--my, 0) * ${place.depth}px), 0)`,
                }}
              >
                <div className={cn("animate-card-float motion-reduce:animate-none", place.float)}>
                  <Link
                    href={c.href}
                    className={cn(
                      "relative block aspect-[5/7] overflow-hidden rounded-[9%/6.4%] bg-sunken shadow-[0_26px_44px_-18px_rgb(6_18_40/0.55),0_6px_14px_-6px_rgb(6_18_40/0.35)] outline-none transition-[rotate,scale] duration-300 hover:rotate-0 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid dark:ring-1 dark:ring-white/15",
                      place.tilt,
                    )}
                  >
                    <Image
                      src={c.art!.src}
                      alt={c.name}
                      fill
                      priority
                      sizes="(min-width: 1024px) 312px, 160px"
                      className="object-cover"
                    />
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="container-page pointer-events-none relative flex flex-col items-center pt-5 text-center lg:pt-[calc(var(--middle)*1.4+52px)]">
        <h1 className="font-heading text-[46px] leading-[1.25] font-extrabold text-fg-strong sm:text-[60px] lg:text-[clamp(54px,5.6vw,104px)]">
          {t("title")}
        </h1>
        <p className="mt-1 max-w-[520px] text-[15px] leading-7 text-fg-body lg:mt-2 text-balance lg:max-w-[36vw] lg:text-[18px] lg:leading-8 2xl:text-[20px]">
          {t("subtitle")}
        </p>
        <a
          href="#all"
          className={buttonVariants({ size: "lg", className: "pointer-events-auto mt-4 px-9 lg:mt-5" })}
        >
          {t("browse")}
        </a>
      </div>
    </MouseDepth>
  );
}
