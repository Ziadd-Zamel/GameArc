import type { Artwork, CatalogueProduct } from "@/components/commerce/types";
import { getData } from "../commerce-review/_showcase/data";
import { getOptionsData } from "../options-review/_data";
import { getPdpData } from "../product-review/_data";

/**
 * Data for the storefront components preview. ISOLATED: nothing here is sent anywhere.
 * - Real (copied from the live catalogue on 2026-12-13): product names, slugs, categories and their counts, regions,
 *   top-up starting prices, artwork files, the PUBG Mobile packages, content, steps and FAQs.
 * - Real artwork, simulated price: the finished PlayStation $20 and Apple $25 cards (the user's own cards) and
 *   Wuthering Waves; their EGP prices are not in the catalogue yet.
 * - Simulated and labelled on the page: every state example (discounts, out of stock, long names).
 * The catalogue's placeholder pictures (Free Fire, Delta Force, Marvel Rivals) are never used.
 */
export function getStorefrontData(locale: string) {
  const base = getData(locale);
  const pdp = getPdpData(locale);
  const options = getOptionsData(locale);
  const { L, R, p } = base;

  const img = (
    src: string,
    width: number,
    height: number,
    alt: string,
  ): Artwork => ({ src, width, height, alt });

  /* ---------- Products (catalogue shapes) ---------- */
  const wuthering: CatalogueProduct = {
    id: "wuthering-waves",
    slug: "wuthering-waves",
    kind: "TOPUP",
    name: L("ويذرينغ ويفز", "Wuthering Waves"),
    href: "/products/wuthering-waves",
    art: img(
      "/review/topup/wuthering-waves.webp",
      1221,
      1288,
      L("ويذرينغ ويفز", "Wuthering Waves"),
    ),
    category: {
      slug: "gacha-anime",
      name: L("الجاتشا والأنمي", "Gacha & Anime"),
    },
    regions: [R("GLB")],
    fromPrice: 50,
    packageCount: 6,
  };
  const ps20: CatalogueProduct = {
    id: "ps-20-us",
    slug: "playstation-20-usd-us",
    kind: "GIFT_CARD",
    name: L("بطاقة بلايستيشن 20 دولار (أمريكي)", "PlayStation Store $20 (US)"),
    href: "/products/playstation-20-usd-us",
    art: img(
      "/review/gift/amounts/playstation-20-usd-us.webp",
      1000,
      1400,
      L("بطاقة بلايستيشن 20 دولار", "PlayStation Store $20 card"),
    ),
    category: { slug: "gift-cards", name: L("بطاقات الهدايا", "Gift Cards") },
    regions: [R("US")],
    fromPrice: 1030,
    packageCount: 1,
    promo: "bestseller",
  };
  const apple25: CatalogueProduct = {
    id: "apple-25-us",
    slug: "apple-25-usd-us",
    kind: "GIFT_CARD",
    name: L("بطاقة آبل 25 دولار (أمريكي)", "Apple Gift Card $25 (US)"),
    href: "/products/apple-25-usd-us",
    art: img(
      "/review/gift/amounts/apple-25-usd-us.webp",
      1000,
      1400,
      L("بطاقة آبل 25 دولار", "Apple Gift Card $25"),
    ),
    category: { slug: "gift-cards", name: L("بطاقات الهدايا", "Gift Cards") },
    regions: [R("US")],
    fromPrice: 1290,
    packageCount: 1,
  };
  const valorant = { ...p.valorant };
  // Only real artwork: the catalogue's Free Fire, Delta Force and Marvel Rivals pictures are placeholders and are
  // never shown (the user's rule).
  const topups = [p.pubg, wuthering, p.aoe];
  const gifts = [ps20, apple25, valorant];
  const all = [p.pubg, ps20, wuthering, valorant, apple25, p.aoe];

  /* ---------- Categories (real covers and counts) ---------- */
  const genres = base.categories.filter((c) => c.art);

  /* ---------- Shortcuts: games with their square icons; categories with kit icons ---------- */
  // Free Fire's square picture is a catalogue placeholder too: it shows initials until the real icon arrives.
  const games = base.shortcuts.map((g) =>
    g.id === "free-fire" ? { ...g, art: null } : g,
  );
  const longGame = base.longShortcut;

  /* ---------- Banners ---------- */
  const banners = {
    pubg: base.banners.pubg,
  };

  /* ---------- Search ---------- */
  const popular = [
    L("ببجي", "PUBG"),
    L("فالورانت", "Valorant"),
    L("بلايستيشن", "PlayStation"),
  ];

  return {
    ar: base.ar,
    L,
    p,
    topups,
    gifts,
    all,
    genres,
    games,
    longGame,
    categories: base.categories,
    banners,
    popular,
    pdp,
    options,
    content: base.content,
    ucPackages: options.pubg.ucPackages,
    primePackages: options.pubg.primePackages,
    currencyArt: options.pubg.currencyArt,
  };
}

export type StorefrontData = ReturnType<typeof getStorefrontData>;
