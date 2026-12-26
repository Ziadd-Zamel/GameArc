import type { PackageGroup } from "@/components/features/product/package-options";
import type { Artwork, PackageOption } from "@/components/features/types";
import { toMoney } from "@/lib/utils/localize";

/*
 * Turns the API's product (StoreProduct, already in the page's language) into what the product page shows: the
 * artwork, and per region its packages in groups (UC packs, Prime…) as PackageOption, prices as numbers.
 * A package that can't be bought now stays in the list, marked out of stock. Artwork sizes follow the content
 * team's templates (gift cards 5:7, top-ups mostly 2:3, banners 16:5); artwork is always shown whole.
 */
export type ProductRegion = { id: string; code: string; name: string; groups: PackageGroup[] };

export type ProductView = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  description: string;
  content: string;
  regionNote: string;
  note: string;
  terms: string;
  /** The tall cover: the product page only */
  art: Artwork | null;
  /** The square picture: every small thumbnail elsewhere (checkout) */
  thumb: Artwork | null;
  banner: Artwork | null;
  category: string;
  steps: string[];
  faqs: { q: string; a: string }[];
  fields: StoreCheckoutField[];
  playerCheck: boolean;
  reviews: ProductReviews;
  regions: ProductRegion[];
  /** Steam games only */
  screenshots: string[];
  gameInfo: StoreGameInfo | null;
};

/** The region a product opens on: the first with something to buy */
export const openingRegion = (regions: ProductRegion[]) =>
  regions.find((r) => r.groups.some((g) => g.options.some((o) => o.inStock))) ?? regions[0];

/** What can be bought in a region's opening group (the first with anything), cheapest first */
export const openingPackages = (groups: PackageGroup[] = []) =>
  (groups.find((g) => g.options.some((o) => o.inStock))?.options ?? [])
    .filter((o) => o.inStock)
    .sort((a, b) => a.price - b.price);

/**
 * The package the page opens on, already chosen, with its price in the summary. Null when nothing can be bought.
 */
export function openingChoice(regions: ProductRegion[]) {
  const region = openingRegion(regions);
  const pack = openingPackages(region?.groups)[0];
  return region && pack ? { region, pack } : null;
}

const toPackage = (p: StorePackage, art: Artwork | null): PackageOption => ({
  id: p.id,
  name: p.name,
  units: p.units === null ? null : Number(p.units),
  bonusUnits: p.bonusUnits === null ? null : Number(p.bonusUnits),
  bonusText: p.bonus,
  deliverTimes: p.deliverTimes,
  badge: p.badge,
  bestValue: p.bestValue,
  price: toMoney(p.price) ?? 0,
  compareAtPrice: toMoney(p.compareAtPrice),
  discountAs: p.discountType === "FIXED" ? "amount" : "percent",
  inStock: p.inStock,
  groupId: p.groupId,
  art: p.imageUrl ? { src: p.imageUrl, alt: p.name, width: 256, height: 256 } : art,
});

/** A double with no picture of its own shows the one of the same amount sold once, not the game's cover */
function withPicture(pack: StorePackage, all: StorePackage[], cover: string | null) {
  if (pack.deliverTimes < 2 || pack.imageUrl !== cover) return pack;
  const single = all.find((o) => o.deliverTimes === 1 && o.units === pack.units && o.imageUrl !== cover);
  return single && pack.units !== null ? { ...pack, imageUrl: single.imageUrl } : pack;
}

/** A gift card's value, "50 درهم" or "€50", as its number and its unit; null when the name says more than that */
function valueOf(name: string) {
  const m = /^(\D{0,4})\d[\d.,]*\s*([^\d·]*)$/.exec(name.trim());
  return (m && (m[1] + m[2]).trim()) || null;
}

/** A currency's code in the page's words (AUD → دولار أسترالي); anything else as it is */
function currencyWord(unit: string, locale: string) {
  if (!/^[A-Z]{3}$/.test(unit)) return unit;
  return new Intl.DisplayNames(locale, { type: "currency", fallback: "none" }).of(unit) ?? unit;
}

const cheapest = (options: PackageOption[]) =>
  Math.min(...options.filter((o) => o.inStock).map((o) => o.price), Infinity);

/**
 * One region's cards can mix units (Robux beside dollars and euros): each unit becomes its own group. The group with
 * the lowest price comes first, so the page still opens on the price its card shows.
 */
function byUnit(group: PackageGroup, locale: string): PackageGroup[] {
  const units = new Map<string, PackageOption[]>();
  for (const o of group.options) {
    const unit = valueOf(o.name);
    if (!unit) return [group];
    const word = currencyWord(unit, locale);
    const name = locale === "ar" && word !== unit ? o.name.replace(unit, word) : o.name;
    units.set(word, [...(units.get(word) ?? []), { ...o, name }]);
  }
  if (units.size < 2) return [{ ...group, options: [...units.values()].flat() }];
  return [...units.entries()]
    .map(([title, options]) => ({ id: title, title, options }))
    .sort((a, b) => cheapest(a.options) - cheapest(b.options));
}

export function toProductView(p: StoreProduct, locale: string): ProductView {
  const gift = p.kind === "GIFT_CARD";
  const steam = p.kind === "STEAM_GAME";
  // A Steam game has one cover, already tall
  const cover = p.cardImageUrl ?? (steam ? p.imageUrl : null);
  const art = cover
    ? { src: cover, alt: p.imageAlt ?? p.name, width: gift ? 500 : 600, height: gift ? 700 : 900 }
    : null;
  // A gift card's values always carry a picture: their own, or the product's master card
  const master = gift
    ? (art ?? (p.imageUrl ? { src: p.imageUrl, alt: p.imageAlt ?? p.name, width: 1024, height: 1024 } : null))
    : null;
  const groupName = new Map(p.groups.map((g) => [g.id, g.name]));

  const regions = p.regions.map((r) => {
    // Packages keep the API's order; each group gathers its own, ungrouped ones come first
    const byGroup = new Map<string, PackageOption[]>();
    for (const pack of r.packages) {
      const key = pack.groupId ?? "";
      byGroup.set(key, [
        ...(byGroup.get(key) ?? []),
        // The same cover on every edition says nothing
        toPackage(
          steam && pack.imageUrl === p.imageUrl
            ? { ...pack, imageUrl: null }
            : withPicture(pack, r.packages, p.imageUrl),
          master,
        ),
      ]);
    }
    const groups: PackageGroup[] = [...byGroup.entries()].map(([id, options]) => ({
      id: id || "all",
      title: id ? groupName.get(id) : undefined,
      options,
    }));
    const split = gift && groups.length === 1 && groups[0].id === "all";
    return {
      id: r.id,
      code: r.region.code,
      name: r.region.name,
      groups: split ? byUnit(groups[0], locale) : groups,
    };
  });

  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind,
    name: p.name,
    description: p.description ?? "",
    content: p.content ?? "",
    regionNote: p.regionNote ?? "",
    note: p.note ?? "",
    terms: p.terms ?? "",
    art,
    thumb: p.imageUrl ? { src: p.imageUrl, alt: p.imageAlt ?? p.name, width: 1024, height: 1024 } : null,
    banner: p.bannerUrl ? { src: p.bannerUrl, alt: "", width: 1600, height: 500 } : null,
    category: p.category.name,
    steps: p.steps.map((s) => s.text),
    faqs: p.faqs.map((f) => ({ q: f.question, a: f.answer })),
    fields: p.checkoutFields,
    playerCheck: p.playerCheck,
    reviews: p.reviews,
    regions,
    // Missing from an older server, while a new version goes live
    screenshots: p.screenshots ?? [],
    gameInfo: p.gameInfo ?? null,
  };
}
