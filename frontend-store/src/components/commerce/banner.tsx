"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image, { getImageProps } from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { IconButton } from "@/components/ds/button";
import { Countdown } from "@/components/ds/display";
import { Link } from "@/i18n/navigation";
import { useCommerce } from "./i18n";
import type { Artwork } from "./types";

/**
 * Banners. Desktop and mobile artwork are separate files (home slides: about 1600×600 and 800×800). The mobile
 * file is never cut out of the desktop one: when there is no mobile file, phones get the desktop image at its own
 * ratio. Image-only campaigns carry their words in the alt text and print no duplicate HTML heading.
 */

export type BannerArt = { desktop: Artwork; mobile?: Artwork | null };

/** Art-directed <picture>: the mobile source below 640px, each at its own aspect ratio. */
export function BannerPicture({
  art,
  priority,
  sizes = "(min-width: 1240px) 1200px, 100vw",
}: {
  art: BannerArt;
  priority?: boolean;
  sizes?: string;
}) {
  const d = getImageProps({
    src: art.desktop.src,
    width: art.desktop.width,
    height: art.desktop.height,
    alt: art.desktop.alt,
    sizes,
    priority,
  });
  const m = art.mobile
    ? getImageProps({
        src: art.mobile.src,
        width: art.mobile.width,
        height: art.mobile.height,
        alt: art.desktop.alt,
        sizes: "100vw",
        priority,
      })
    : null;
  const style = {
    ["--ar-d" as string]: `${art.desktop.width} / ${art.desktop.height}`,
    ["--ar-m" as string]: art.mobile
      ? `${art.mobile.width} / ${art.mobile.height}`
      : `${art.desktop.width} / ${art.desktop.height}`,
  } as CSSProperties;
  return (
    <picture className="cm-banner__pic" style={style}>
      {m ? <source media="(max-width: 639px)" srcSet={m.props.srcSet} /> : null}
      <source media="(min-width: 640px)" srcSet={d.props.srcSet} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...d.props} className="cm-banner__img" />
    </picture>
  );
}

/** Home hero, image only: the whole banner is one link; the alt text carries the campaign's words. */
export function HeroBanner({
  art,
  href,
  priority,
}: {
  art: BannerArt;
  href?: string;
  priority?: boolean;
}) {
  const pic = <BannerPicture art={art} priority={priority} />;
  return href ? (
    <Link href={href} className="cm-banner" data-kind="hero">
      {pic}
    </Link>
  ) : (
    <div className="cm-banner" data-kind="hero">
      {pic}
    </div>
  );
}

/**
 * Promotional banner with an HTML heading and action. The words sit on their own navy panel beside the artwork
 * (below it on phones), never over characters' faces or logos.
 */
export function PromoBanner({
  art,
  kicker,
  title,
  text,
  cta,
  href,
  side = "end",
}: {
  art: BannerArt;
  kicker?: string;
  title: string;
  text?: string;
  cta: string;
  href: string;
  side?: "start" | "end";
}) {
  return (
    // The wrapper is the size container: the banner lays out by its own width, not the window's.
    <div className="cm-promo-cq">
      <article className="cm-promo" data-side={side}>
        <div className="cm-promo__art">
          <BannerPicture
            art={{ ...art, desktop: { ...art.desktop, alt: "" } }}
            sizes="(min-width: 1024px) 760px, 100vw"
          />
        </div>
        <div className="cm-promo__panel">
          {kicker ? <span className="cm-promo__kicker">{kicker}</span> : null}
          <h3 className="cm-promo__title" dir="auto">
            {title}
          </h3>
          {text ? <p className="cm-promo__text">{text}</p> : null}
          <Link
            href={href}
            className="ds-btn"
            data-variant="primary"
            data-size="md"
          >
            <span className="ds-btn__label">{cta}</span>
            <ChevronRight className="ds-dir" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}

/** Hero carousel: swipeable scroll-snap track, arrows and indicators. No autoplay, so nothing moves on its own. */
export function HeroCarousel({
  slides,
  label,
}: {
  slides: { id: string; art: BannerArt; href?: string }[];
  label: string;
}) {
  const { t } = useCommerce();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting && e.intersectionRatio > 0.6)
            setIndex(Number((e.target as HTMLElement).dataset.index));
      },
      { root: el, threshold: [0.6] },
    );
    el.querySelectorAll<HTMLElement>("[data-index]").forEach((s) =>
      io.observe(s),
    );
    return () => io.disconnect();
  }, [slides.length]);

  const goTo = (i: number) => {
    const el = track.current;
    const slide = el?.querySelector<HTMLElement>(`[data-index="${i}"]`);
    if (!el || !slide) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Physical distance between the slide and the track: correct in RTL too, where scrollLeft is negative.
    // Slides are full width, so aligning left edges also aligns the reading-start edges.
    el.scrollBy({
      left:
        slide.getBoundingClientRect().left - el.getBoundingClientRect().left,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <section
      className="cm-carousel"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="cm-carousel__track" ref={track}>
        {slides.map((s, i) => (
          <div
            key={s.id}
            className="cm-carousel__slide"
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={t.slide(i + 1, slides.length)}
          >
            <HeroBanner art={s.art} href={s.href} priority={i === 0} />
          </div>
        ))}
      </div>
      {slides.length > 1 ? (
        <div className="cm-carousel__controls">
          <IconButton
            label={t.prev}
            size="sm"
            variant="outline"
            onClick={() => goTo(Math.max(0, index - 1))}
            disabled={index === 0}
          >
            <ChevronLeft className="ds-dir" aria-hidden="true" />
          </IconButton>
          <div className="cm-carousel__dots">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="cm-dot"
                aria-label={t.goToSlide(i + 1)}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <IconButton
            label={t.next}
            size="sm"
            variant="outline"
            onClick={() => goTo(Math.min(slides.length - 1, index + 1))}
            disabled={index === slides.length - 1}
          >
            <ChevronRight className="ds-dir" aria-hidden="true" />
          </IconButton>
        </div>
      ) : null}
    </section>
  );
}

/** Secondary campaign: two image-only banners side by side (stacked on phones). */
export function CampaignPair({
  items,
}: {
  items: { id: string; art: BannerArt; href: string }[];
}) {
  return (
    <div className="cm-campaigns">
      {items.map((it) => (
        <Link
          key={it.id}
          href={it.href}
          className="cm-banner"
          data-kind="campaign"
        >
          <BannerPicture art={it.art} sizes="(min-width: 768px) 600px, 100vw" />
        </Link>
      ))}
    </div>
  );
}

/** Compact promotion strip: small artwork, one line of text, a text action. Fits inside a product list. */
export function CompactPromo({
  art,
  title,
  text,
  cta,
  href,
}: {
  art: Artwork;
  title: string;
  text?: string;
  cta: string;
  href: string;
}) {
  return (
    <article className="cm-cpromo">
      <span className="cm-cpromo__art">
        <Image
          src={art.src}
          width={art.width}
          height={art.height}
          alt=""
          sizes="72px"
        />
      </span>
      <span className="cm-cpromo__text">
        <strong dir="auto">{title}</strong>
        {text ? <span>{text}</span> : null}
      </span>
      <Link
        href={href}
        className="ds-btn cm-cpromo__cta"
        data-variant="secondary"
        data-size="sm"
      >
        <span className="ds-btn__label">{cta}</span>
      </Link>
    </article>
  );
}

/** Category banner: the category's 4:5 artwork beside its title and intro, on a tinted band. */
export function CategoryBanner({
  art,
  title,
  text,
  meta,
}: {
  art: Artwork;
  title: string;
  text?: string;
  meta?: ReactNode;
}) {
  return (
    <header className="cm-catbanner">
      <span className="cm-catbanner__art">
        <Image
          src={art.src}
          width={art.width}
          height={art.height}
          alt={art.alt}
          sizes="(min-width: 768px) 220px, 120px"
        />
      </span>
      <div className="cm-catbanner__text">
        <h2 className="cm-catbanner__title" dir="auto">
          {title}
        </h2>
        {text ? <p className="cm-catbanner__intro">{text}</p> : null}
        {meta}
      </div>
    </header>
  );
}

/** Promotional tile: a single artwork with a caption beneath, for promo grids. */
export function PromoTile({
  art,
  title,
  href,
  tag,
}: {
  art: Artwork;
  title: string;
  href: string;
  tag?: ReactNode;
}) {
  return (
    <Link href={href} className="cm-ptile">
      <span className="cm-ptile__art">
        <Image
          src={art.src}
          width={art.width}
          height={art.height}
          alt=""
          sizes="(min-width: 1024px) 280px, 45vw"
        />
      </span>
      <span className="cm-ptile__cap">
        <span dir="auto">{title}</span>
        {tag}
      </span>
    </Link>
  );
}

/**
 * Announcement strip: the store's announcement (StoreSetting.announcement) in the approved header's lime bar
 * language, with a white "learn more" pill when it links somewhere.
 */
export function AnnouncementStrip({
  text,
  href,
  more,
}: {
  text: string;
  href?: string;
  more: string;
}) {
  return (
    <div className="cm-announce" role="region" aria-label={text}>
      <p dir="auto">{text}</p>
      {href ? (
        <Link href={href} className="cm-announce__more">
          {more}
        </Link>
      ) : null}
    </div>
  );
}

/** A campaign with a real end time (e.g. a product note's noteEndsAt). Uses the approved countdown. */
export function CountdownPanel({
  title,
  endsAt,
  label,
  units,
  endedLabel,
  action,
}: {
  title: string;
  endsAt: number;
  label: string;
  units: { h: string; m: string; s: string };
  endedLabel: string;
  action?: ReactNode;
}) {
  return (
    <div className="cm-countdown">
      <p className="cm-countdown__title" dir="auto">
        {title}
      </p>
      <Countdown
        endsAt={endsAt}
        label={label}
        units={units}
        endedLabel={endedLabel}
      />
      {action}
    </div>
  );
}
