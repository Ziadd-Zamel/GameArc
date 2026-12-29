import Image from "next/image";
import { useTranslations } from "next-intl";

import { ArtBackdrop } from "@/components/features/catalogue/product-art";
import { Amount } from "@/components/features/catalogue/price";
import { Link } from "@/i18n/navigation";
import { productPath } from "@/lib/utils/product-path";
import HomeSectionTop from "./home-section-top";

/** Two rows of three; three rows of two on small screens */
const SHOWN = 6;

/** The chosen gift cards: each card leaning out of a tile painted like the product card's */
export default function HomeGiftCards({ products }: { products: StoreProductCard[] }) {
  // Translation
  const t = useTranslations("Store");

  // Variables
  const cards = products.filter((p) => p.fromPrice !== null && p.imageUrl).slice(0, SHOWN);
  if (!cards.length) return null;

  return (
    <section aria-labelledby="home-gift-cards" className="w-full render-later max-sm:after-load">
      <div className="container-page flex flex-col gap-2 py-7 lg:gap-4 lg:py-10">
        <HomeSectionTop
          id="home-gift-cards"
          title={t("home.giftCards.title")}
          text={t("home.giftCards.subtitle")}
          href="/gift-cards"
        />
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-4">
          {cards.map((p) => (
            <li
              key={p.id}
              className="group/art group/pop relative isolate flex flex-col pt-7 text-navy lg:pt-10"
            >
              {/* The product card's own background: the whole card, turned and blurred, on the same light base in both themes */}
              <div className="absolute inset-x-0 top-14 bottom-0 -z-10 overflow-hidden rounded-[20px] bg-[#e9eef6] shadow-[0_0_0_1px_rgb(11_31_61/0.06)] lg:top-[72px] lg:rounded-[24px]">
                <ArtBackdrop
                  art={{ src: p.imageUrl!, alt: "", width: 500, height: 700 }}
                  className="rotate-20 opacity-50 blur-[14px] saturate-[1.6]"
                />
              </div>
              <div className="flex flex-1 flex-col items-center gap-3 px-3 pb-4 lg:flex-row lg:items-end lg:gap-4 lg:px-5 lg:pb-6">
                <Image
                  src={p.imageUrl!}
                  alt=""
                  width={400}
                  height={560}
                  sizes="150px"
                  className="aspect-[5/7] h-auto w-[108px] flex-none -rotate-6 rounded-[10px] object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.4),0_20px_30px_-8px_rgb(0_0_0/0.9)] transition-[rotate,translate] duration-300 group-hover/pop:-translate-y-2 group-hover/pop:rotate-0 motion-reduce:transition-none lg:w-[140px] lg:rounded-[12px]"
                />
                <div className="flex min-w-0 flex-col gap-1.5 max-lg:items-center max-lg:text-center lg:pb-2">
                  <h3 className="line-clamp-2 font-heading text-[15px] leading-tight font-extrabold lg:text-[19px]">
                    <Link
                      href={productPath(p.kind, p.slug)}
                      className="rounded-[20px] text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:after:outline-2 focus-visible:after:outline-focus-ring focus-visible:after:outline-solid"
                    >
                      <bdi>{p.name}</bdi>
                    </Link>
                  </h3>
                  <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                    <span className="text-[12px] font-semibold lg:text-[14px]">{t("from")}</span>
                    <Amount
                      value={Number(p.fromPrice)}
                      size="lg"
                      className="font-heading font-extrabold text-navy [&_*]:text-navy lg:text-[26px]"
                    />
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
