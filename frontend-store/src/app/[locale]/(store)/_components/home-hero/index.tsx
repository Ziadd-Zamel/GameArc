import { getTranslations } from "next-intl/server";

import HeroSlider, { type HeroSlide } from "./hero-slider";
import HeroWall from "./hero-wall";

/*
 * Home hero: the dashboard slides on top of a wall of the store's own game cards.
 *  - The wall uses the artwork of the products on the home page (top-ups, popular, gift cards) and of Steam games, each
 *    once, the kinds in turn.
 *  - Until the dashboard has slides, the store's own three banners show (public/home). The Silver Palace one
 *    is wider than the frame (2000×646), so it is shown whole, its edges continued above and below (`back`).
 *  - The page's h1 is here, for screen readers and search engines (the banners carry the words visually).
 */
/** Steam games on the wall, in two turns of each round: enough pictures that the two sides of the banner differ */
const WALL_GAMES = 16;

const FALLBACK = [
  {
    id: "silverPalace",
    src: "/home/slide-silver-palace.webp",
    back: "/home/slide-silver-palace-back.webp",
    href: "/top-ups/silver-palace",
  },
  { id: "topup", src: "/home/slide-topup.jpg", back: null, href: null },
  { id: "giftCards", src: "/home/slide-gift-cards.jpg", back: null, href: null },
] as const;

export default async function HomeHero({ home, games }: { home: StoreHome; games: StoreProductCard[] }) {
  // Translation
  const t = await getTranslations("Metadata");
  const th = await getTranslations("Store.home.hero");

  // Wall: each product's artwork once
  const store = [...home.topups, ...home.popular, ...home.giftCards];
  const kinds = [
    store.filter((p) => p.kind === "TOPUP"),
    games.slice(0, WALL_GAMES / 2),
    store.filter((p) => p.kind === "GIFT_CARD"),
    games.slice(WALL_GAMES / 2, WALL_GAMES),
  ];
  const images = [
    ...new Set(
      Array.from({ length: Math.max(...kinds.map((k) => k.length)) }, (_, i) =>
        kinds.map((k) => k[i]?.imageUrl),
      )
        .flat()
        .filter((u): u is string => Boolean(u)),
    ),
  ];

  // Slides with a picture, in the page's language
  const fromDashboard: HeroSlide[] = home.slides
    .filter((s) => s.imageUrl)
    .map((s) => {
      const title = s.title ?? "";
      return {
        id: s.id,
        desktop: s.imageUrl as string,
        mobile: s.mobileImageUrl,
        alt: title || s.subtitle || t("title"),
        title,
        text: s.subtitle ?? "",
        button: s.button ?? "",
        href: s.linkUrl,
      };
    });
  const slides: HeroSlide[] = fromDashboard.length
    ? fromDashboard
    : FALLBACK.map((b) => ({
        id: b.id,
        desktop: b.src,
        mobile: null,
        alt: th(`fallback.${b.id}`),
        title: "",
        text: "",
        button: "",
        href: b.href,
        back: b.back,
      }));

  return (
    // The hero always uses the dark look (the .dark class switches the colour tokens inside it), in both themes
    <section className="dark relative isolate w-full overflow-hidden bg-raised">
      <div className="container-page relative py-5 sm:py-12 lg:py-16">
        <h1 className="sr-only">{t("description")}</h1>
        <div className="-mx-2 sm:mx-0">
          <HeroSlider slides={slides} />
        </div>
      </div>
      {/* Behind the slides but after them in the HTML: they give the section its height, which the wall centres in */}
      <HeroWall images={images} tall={slides.some((s) => s.mobile || s.title || s.text || s.button)} />
    </section>
  );
}
