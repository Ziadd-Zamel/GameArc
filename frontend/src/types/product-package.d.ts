/* Phase two of a product: its regions and, under each, the packages customers buy. */

/** A provider item that can fulfil a package (a top-up package or a gift card) */
declare type PackageOffer = {
  id: string;
  kind: ProductKind;
  provider: { id: string; name: string; slug: string; isActive: boolean };
  name: string;
  /** The game or brand the provider files it under */
  family: string | null;
  imageUrl: string | null;
  sku: string;
  price: string | null;
  currency: string | null;
  priceUsd: number | null;
  inStock: boolean | null;
  stockQuantity: number | null;
  /** Where it works: GLB, US, MY/SG… */
  region: string;
  regionName: string | null;
  lastSyncedAt: string | null;
};

/** A search result: inRegion = it works in the region the package is in */
declare type PackageOfferResult = PackageOffer & { inRegion: boolean };

declare type PackageZonePrice = {
  zoneId: string;
  price: string;
  /** The price before the discount */
  compareAtPrice: string | null;
  /** How the discount was set; null without one, or with an old price typed by hand */
  discountType: DiscountType | null;
  discountValue: string | null;
  /** Steam games: the price follows the supplier's cost and keeps this margin (% of the price); null = a typed price */
  autoMarginPct: string | null;
  /** In the zone's currency; null without a provider in stock or an exchange rate */
  cost: number | null;
  profit: number | null;
  marginPct: number | null;
};

/** A label set by hand; "Best value" is worked out instead */
declare type PackageBadge = "HOT" | "POPULAR" | "NEW" | "LIMITED";

declare type ProductPackage = {
  id: string;
  nameEn: string;
  nameAr: string;
  isActive: boolean;
  /** One of the product's groups; null = no group */
  groupId: string | null;
  /** Its own picture; null = the product picture */
  imagePath: string | null;
  imageUrl: string | null;
  /** How many units it gives in all (325 UC, 10 USD); null = not set */
  units: string | null;
  /** The free part of units (already counted in units), e.g. 200 in 5549 + 200 */
  bonusUnits: string | null;
  bonusEn: string | null;
  bonusAr: string | null;
  /** 2 = a double: the same account is topped up twice for the price. units are what each time gives */
  deliverTimes: number;
  badge: PackageBadge | null;
  /** Zones where it is the cheapest per unit in its region */
  bestValueZoneIds: string[];
  offers: PackageOffer[];
  /** The item an order goes to now; null = nothing in stock */
  bestOfferId: string | null;
  /** Of everything it delivers (both times of a double) */
  costUsd: number | null;
  prices: PackageZonePrice[];
};

declare type ProductRegionItem = {
  id: string;
  isActive: boolean;
  /** The picture of its packages that have none of their own (and no group picture) */
  imagePath: string | null;
  imageUrl: string | null;
  region: RegionWithFlag;
  packages: ProductPackage[];
};

/** A customer zone, with its exchange rate (units per 1 USD) */
declare type PackageZone = Pick<Zone, "id" | "code" | "nameEn" | "nameAr" | "currencyCode" | "isActive"> & {
  rate: number | null;
};

/** A heading packages are grouped under on the store (UC, Royal Pass…) */
declare type PackageGroup = {
  id: string;
  nameEn: string;
  nameAr: string;
  /** The picture of its packages that have none of their own */
  imagePath: string | null;
  imageUrl: string | null;
  packageCount: number;
};

declare type ProductPackagesTree = {
  kind: ProductKind;
  groups: PackageGroup[];
  ratesUpdatedAt: string | null;
  zones: PackageZone[];
  /** Our region list, to add a region from */
  regions: RegionWithFlag[];
  productRegions: ProductRegionItem[];
};
