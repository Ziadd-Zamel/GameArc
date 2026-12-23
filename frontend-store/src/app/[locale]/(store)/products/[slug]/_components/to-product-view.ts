import type { PackageGroup } from "@/components/features/product/package-options";
import type { Artwork, PackageOption } from "@/components/features/types";
import { toMoney } from "@/lib/utils/localize";

/*
 * Turns the API's product (StoreProduct, already in the page's language) into what the product page shows: the
 * artwork, and per region its packages in groups (UC packs, Prime…) as PackageOption, prices as numbers.
 * A package that can't be bought now stays in the list, marked out of stock. Artwork sizes follow the content
 * team's templates (gift cards 5:7, top-ups 3:4, banners 16:5); artwork is always shown whole.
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
  category: { name: string; href: string };
  steps: string[];
  faqs: { q: string; a: string }[];
  fields: StoreCheckoutField[];
  playerCheck: boolean;
  regions: ProductRegion[];
};

const toPackage = (p: StorePackage, art: Artwork | null): PackageOption => ({
  id: p.id,
  name: p.name,
  units: p.units === null ? null : Number(p.units),
  bonusUnits: p.bonusUnits === null ? null : Number(p.bonusUnits),
  bonusText: p.bonus,
  badge: p.badge,
  bestValue: p.bestValue,
  price: toMoney(p.price) ?? 0,
  compareAtPrice: toMoney(p.compareAtPrice),
  inStock: p.inStock,
  groupId: p.groupId,
  art: p.imageUrl ? { src: p.imageUrl, alt: p.name, width: 256, height: 256 } : art,
});

export function toProductView(p: StoreProduct): ProductView {
  const gift = p.kind === "GIFT_CARD";
  const art = p.cardImageUrl
    ? { src: p.cardImageUrl, alt: p.imageAlt ?? p.name, width: gift ? 500 : 600, height: gift ? 700 : 800 }
    : null;
  const groupName = new Map(p.groups.map((g) => [g.id, g.name]));

  const regions = p.regions.map((r) => {
    // Packages keep the API's order; each group gathers its own, ungrouped ones come first
    const byGroup = new Map<string, PackageOption[]>();
    for (const pack of r.packages) {
      const key = pack.groupId ?? "";
      byGroup.set(key, [...(byGroup.get(key) ?? []), toPackage(pack, null)]);
    }
    const groups: PackageGroup[] = [...byGroup.entries()].map(([id, options]) => ({
      id: id || "all",
      title: id ? groupName.get(id) : undefined,
      options,
    }));
    return { id: r.id, code: r.region.code, name: r.region.name, groups };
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
    category: { name: p.category.name, href: `/categories/${p.category.slug}` },
    steps: p.steps.map((s) => s.text),
    faqs: p.faqs.map((f) => ({ q: f.question, a: f.answer })),
    fields: p.checkoutFields,
    playerCheck: p.playerCheck,
    regions,
  };
}
