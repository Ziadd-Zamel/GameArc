/*
 * The shapes the store's feature components take. Pages turn the API's bilingual data (src/types/store.d.ts) into
 * these, already localised (one `name`, not nameEn/nameAr) and with prices as numbers, so components never fetch or
 * translate product content themselves. Interface words come from the "Store" messages (next-intl).
 */

export type Region = { code: string; name: string };

/** A finished artwork image from the content team. Never decorated, mirrored, cropped or stretched by the UI. */
export type Artwork = {
  src: string;
  alt: string;
  /** Intrinsic size of the source file, for correct aspect handling. */
  width: number;
  height: number;
  /** Marks a stand-in until the real template is delivered (review pages only). */
  temporary?: boolean;
};

/** One catalogue product (the API's StoreProductCard), localised. */
export type CatalogueProduct = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  href: string;
  art: Artwork | null;
  category?: { slug: string; name: string };
  regions: Region[];
  /** Top-up delivered by signing in to the game account. */
  login?: boolean;
  /** Lowest price that can be bought now; null = nothing can be bought right now. */
  fromPrice: number | null;
  /** Only when a real compare-at price is higher than fromPrice. */
  compareAtPrice?: number | null;
  /** Number of buyable packages: one package means an exact price, not "from". */
  packageCount?: number;
  /** Gift cards: the face values on offer (e.g. 10–100 USD). Needs an API field before real use. */
  faceValue?: { min: number; max: number; currency: string };
  /** Hand-picked promo for this listing (never more than one is shown). */
  promo?: "new" | "bestseller";
  /** Top-up unit line, e.g. "UC", "Diamonds". */
  unitLabel?: string;
};

/** A category (the API's StoreCategory), localised. */
export type CatalogueCategory = {
  slug: string;
  name: string;
  href: string;
  art: Artwork | null;
  description?: string;
  productCount?: number;
};

/** One package of a product (the API's StorePackage), localised. */
export type PackageOption = {
  id: string;
  /** Full package name from the catalogue ("660 UC", "Prime · 1 month"). */
  name: string;
  /** Total units received; null for memberships and passes. */
  units?: number | null;
  /** Short unit label shown under the number ("UC", "VP", "USD"). */
  unit?: string;
  /** Free part of units, e.g. 60 in "660 UC (600 + 60)". */
  bonusUnits?: number | null;
  /** The catalogue's own bonus line ("+60 UC bonus"). */
  bonusText?: string | null;
  /** 2 = a double: the account is topped up twice, `units` each time */
  deliverTimes?: number;
  badge?: PackageBadge | null;
  bestValue?: boolean;
  price: number;
  compareAtPrice?: number | null;
  /** The discount reads as a percentage or as an amount off, as the owner set it */
  discountAs?: "percent" | "amount";
  inStock: boolean;
  /** Not sold right now (inactive), as opposed to temporarily out of stock. */
  unavailable?: boolean;
  art?: Artwork | null;
  /** Subscriptions: the duration line ("1 month"). */
  duration?: string;
  /** Packages can be grouped (UC / Prime / Pass): the group's id. */
  groupId?: string | null;
};
