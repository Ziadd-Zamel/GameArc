/**
 * Commerce data shapes. They mirror what the store API returns (backend/src/modules/store/store.service.ts):
 * `ProductCard` for catalogue cards and a product's regions → packages for package selection. Components take
 * these shapes, already localised (one `name`, not nameEn/nameAr), so they never fetch or translate themselves.
 */

export type ProductKind = "TOPUP" | "GIFT_CARD";

/** Package badges set by hand in the dashboard. "Best value" is computed, not a badge. */
export type PackageBadge = "HOT" | "POPULAR" | "NEW" | "LIMITED";

/** Order statuses, exactly as the backend's OrderStatus enum. */
export type OrderStatusCode = "PENDING_PAYMENT" | "PAID" | "PROCESSING" | "COMPLETED" | "FAILED" | "REFUNDED" | "CANCELED";

/** Prices are decimal strings in the API ("55", "1389.50"); components take numbers. */
export type Money = number;

export type Region = { code: string; name: string };

/** A finished artwork image supplied by the content team. Never decorated, mirrored or stretched by the UI. */
export type Artwork = {
  src: string;
  alt: string;
  /** Intrinsic size of the source file, for correct aspect handling. */
  width: number;
  height: number;
  /** Marks a stand-in until the real template is delivered (review pages only). */
  temporary?: boolean;
};

/** One catalogue product, as `ProductCard` from the store API, localised. */
export type CatalogueProduct = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  href: string;
  art: Artwork | null;
  category?: { slug: string; name: string };
  regions: Region[];
  /** Lowest price that can be bought now; null = nothing can be bought right now. */
  fromPrice: Money | null;
  /** Only when a real compare-at price is higher than fromPrice. */
  compareAtPrice?: Money | null;
  /** Number of buyable packages: one package = an exact price, not "from". */
  packageCount?: number;
  /** Gift cards: the face values on offer (e.g. 10–100 USD). Not yet in ProductCard: needs an API field. */
  faceValue?: { min: number; max: number; currency: string };
  /** Hand-picked promo for this listing (never more than one is shown). */
  promo?: "new" | "bestseller";
  /** Top-up type line, e.g. "UC", "Diamonds". */
  unitLabel?: string;
};

export type CatalogueCategory = {
  slug: string;
  name: string;
  href: string;
  art: Artwork | null;
  description?: string;
  productCount?: number;
};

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
  badge?: PackageBadge | null;
  bestValue?: boolean;
  price: Money;
  compareAtPrice?: Money | null;
  inStock: boolean;
  /** Not sold right now (inactive), as opposed to temporarily out of stock. */
  unavailable?: boolean;
  art?: Artwork | null;
  /** Subscriptions: the duration line ("1 month"). */
  duration?: string;
};

export type PaymentMethodId = "vodafone-cash" | "etisalat-cash" | "orange-cash" | "we-pay" | "instapay";

export type PaymentMethod = {
  id: PaymentMethodId;
  name: string;
  /** Short description, e.g. "Mobile wallet". */
  kind: string;
  /** Official logo, when supplied. Without one, the name is shown as text: never a drawn imitation. */
  logo?: Artwork;
  disabled?: boolean;
  disabledReason?: string;
};
