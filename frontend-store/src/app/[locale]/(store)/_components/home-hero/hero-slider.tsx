"use client";

import * as React from "react";
import { getImageProps } from "next/image";
import { useTranslations } from "next-intl";
import { preload } from "react-dom";
import { cn } from "cn";

import { Link } from "@/i18n/navigation";

/*
 * The home slides from the dashboard, on top of the card wall.
 *  - Each slide is its picture: the computer file (about 1600×600) and, below 640px, the phone file (about 800×800).
 *    Without a phone file, phones get the computer picture a little taller (12:5), trimming a thin strip (5%) off
 *    each side, where the banners keep only decoration.
 *  - A slide with a title, text or button shows them under the picture on a navy strip, never over the artwork.
 *  - The slider takes the height of the slide showing, so an image-only slide leaves no gap.
 *  - No dots or arrows: swipe or scroll (scroll-snap). It moves on its own every 6 seconds, stopping while hovered or
 *    focused, while the tab is hidden or the slider is off screen, and never under reduced motion. Moving scrolls the
 *    slider only, never the page.
 */
export type HeroSlide = {
  id: string;
  desktop: string;
  mobile: string | null;
  alt: string;
  title: string;
  text: string;
  button: string;
  href: string | null;
  /** For a picture wider than the frame: a 12:5 file behind it that continues its edges, so it is shown whole */
  back?: string | null;
};

const DESKTOP = { width: 1600, height: 600 };
const MOBILE = { width: 800, height: 800 };
const INTERVAL = 6000;
/** Up to here phones show their own file (Tailwind's sm is 640px) */
const PHONE = "(max-width: 639px)";
const WIDE = "(min-width: 640px)";

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const t = useTranslations("Store.home.hero");
  const track = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const many = slides.length > 1;

  const goTo = React.useCallback((index: number) => {
    const root = track.current;
    const el = root?.children[index] as HTMLElement | undefined;
    if (!root || !el) return;
    // Scroll the track by the distance to the slide (right for LTR and RTL alike); the page never moves
    root.scrollBy({
      left: el.getBoundingClientRect().left - root.getBoundingClientRect().left,
      behavior: "smooth",
    });
  }, []);

  // Which slide is showing: the one most inside the track
  React.useEffect(() => {
    const root = track.current;
    if (!root || !many) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
      },
      { root, threshold: 0.6 },
    );
    for (const child of Array.from(root.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [many]);

  // The track takes the height of the slide showing (a slide with text under its picture is taller)
  React.useEffect(() => {
    const root = track.current;
    if (!root || !many) return;
    const fit = () => {
      const slide = root.children[active] as HTMLElement | undefined;
      if (slide) root.style.height = `${slide.offsetHeight}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    for (const child of Array.from(root.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [many, active]);

  // Moves on its own, unless paused, hidden or reduced motion
  React.useEffect(() => {
    if (!many || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      const box = track.current?.getBoundingClientRect();
      const onScreen = box ? box.bottom > 0 && box.top < window.innerHeight : false;
      if (!document.hidden && onScreen) goTo((active + 1) % slides.length);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [many, paused, active, slides.length, goTo]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("label")}
      className="relative"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={track}
        className="flex items-start snap-x snap-mandatory overflow-x-auto motion-safe:transition-[height] motion-safe:duration-300 overscroll-x-contain rounded-[16px] shadow-[0_1px_1.5px_rgb(4_12_32/0.35),0_10px_14px_rgb(4_12_32/0.34),0_28px_60px_rgb(4_12_32/0.22)] sm:rounded-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={t("slide", { n: i + 1, total: slides.length })}
            className="w-full shrink-0 snap-center snap-always"
          >
            <Slide slide={slide} priority={i === 0} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Slide({ slide, priority }: { slide: HeroSlide; priority: boolean }) {
  const desktop = getImageProps({
    src: slide.desktop,
    alt: slide.alt,
    ...DESKTOP,
    sizes: "(min-width: 1240px) 1192px, 100vw",
    priority,
    // The other slides wait for the one showing
    fetchPriority: priority ? "high" : "low",
  });
  const mobile = slide.mobile
    ? getImageProps({
        src: slide.mobile,
        alt: slide.alt,
        ...MOBILE,
        sizes: "100vw",
        priority,
      })
    : null;
  const hasText = Boolean(slide.title || slide.text || slide.button);

  // The first slide is the largest thing on the page: the browser asks for it from the head, before the other pictures
  if (priority) {
    const early = (p: typeof desktop.props, media?: string) =>
      preload(p.src, {
        as: "image",
        imageSrcSet: p.srcSet,
        imageSizes: "100vw", // the <source> below has no sizes: the same file, never two
        media,
        fetchPriority: "high",
      });
    if (mobile) early(mobile.props, PHONE);
    early(desktop.props, mobile ? WIDE : undefined);
    if (slide.back) preload(slide.back, { as: "image", fetchPriority: "high" });
  }

  const picture = (
    <picture
      className={cn(
        "block w-full bg-navy bg-cover bg-center",
        mobile ? "aspect-square sm:aspect-[8/3]" : "aspect-[12/5] sm:aspect-[8/3]",
      )}
      style={slide.back ? { backgroundImage: `url(${slide.back})` } : undefined}
    >
      {mobile ? <source media={PHONE} srcSet={mobile.props.srcSet} /> : null}
      <source media={WIDE} srcSet={desktop.props.srcSet} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img
        {...desktop.props}
        // The other slides keep their box, which gives the slider its height: only their pictures wait for the page
        className={cn(
          "size-full",
          slide.back ? "object-contain" : "object-cover",
          !priority && "loading:hidden",
        )}
        draggable={false}
      />
    </picture>
  );

  const body = (
    <>
      {picture}
      {hasText ? (
        <div className="flex flex-col gap-1.5 bg-navy px-5 py-4 text-start sm:flex-row sm:items-center sm:gap-6 sm:px-7">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {slide.title ? (
              <p className="text-[17px] leading-snug font-bold text-white sm:text-[20px]">{slide.title}</p>
            ) : null}
            {slide.text ? <p className="text-[14px] leading-6 text-white/75">{slide.text}</p> : null}
          </div>
          {slide.button ? (
            <span className="mt-1 inline-flex h-10 shrink-0 items-center self-start rounded-full bg-lime px-5 text-[14px] font-bold text-navy sm:mt-0 sm:self-center">
              {slide.button}
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  );

  if (!slide.href) return <div className="block">{body}</div>;
  const external = /^https?:\/\//.test(slide.href);
  const className =
    "block outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-inset";
  return external ? (
    <a href={slide.href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={slide.href} className={className} draggable={false}>
      {body}
    </Link>
  );
}
