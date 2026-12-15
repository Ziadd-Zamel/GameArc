import { getTranslations } from "next-intl/server";

import { pick } from "@/lib/utils/localize";

import HeroSlider, { type HeroSlide } from "./hero-slider";
import HeroWall from "./hero-wall";

/*
 * Home hero: the dashboard slides on top of a wall of the store's own game cards.
 *  - The wall uses the artwork of the products on the home page (top-ups, popular, gift cards), each card once.
 *  - Until the dashboard has slides, the store's own three banners show (public/home, 1280×480).
 *  - The page's h1 is here, for screen readers and search engines (the banners carry the words visually).
 */
const FALLBACK = [
  { id: "gacha", src: "/home/slide-gacha.jpg" },
  { id: "topup", src: "/home/slide-topup.jpg" },
  { id: "giftCards", src: "/home/slide-gift-cards.jpg" },
] as const;

export default async function HomeHero({
  home,
  locale,
}: {
  home: StoreHome;
  locale: string;
}) {
  // Translation
  const t = await getTranslations("Metadata");
  const th = await getTranslations("Store.home.hero");

  // Wall: each product's artwork once
  const images = [
    ...new Set(
      [...home.topups, ...home.popular, ...home.giftCards]
        .map((p) => p.imageUrl)
        .filter((u): u is string => Boolean(u)),
    ),
  ];

  // Slides with a picture, in the page's language
  const fromDashboard: HeroSlide[] = home.slides
    .filter((s) => s.imageUrl)
    .map((s) => {
      const title = pick(locale, s.titleEn, s.titleAr);
      return {
        id: s.id,
        desktop: s.imageUrl as string,
        mobile: s.mobileImageUrl,
        alt: title || pick(locale, s.subtitleEn, s.subtitleAr) || t("title"),
        title,
        text: pick(locale, s.subtitleEn, s.subtitleAr),
        button: pick(locale, s.buttonEn, s.buttonAr),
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
        href: null,
      }));

  return (
    // The hero always uses the dark look (the .dark class switches the colour tokens inside it), in both themes
    <section className="dark relative isolate w-full overflow-hidden">
      <HeroWall images={images} />
      <div className="container-page relative py-10 sm:py-14 lg:py-16">
        <h1 className="sr-only">{t("description")}</h1>
        <div className="-mx-2 sm:mx-0">
          <HeroSlider slides={slides} />
        </div>
      </div>
    </section>
  );
}
