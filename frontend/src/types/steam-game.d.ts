/* Steam games at GalaxyLink, searched live to add as products. */

declare type SteamGameEdition = {
  packageId: number;
  name: string;
  /** What it costs us, in the supplier's currency; null = not sold in our region */
  price: string | null;
  currency: string;
  inStock: boolean;
  discountPercent: number | null;
  discountEndsAt: string | null;
  costEgp: number | null;
  /** The price the profit rules give it */
  sellsFor: number | null;
};

declare type SteamGameResult = {
  appId: number;
  name: string;
  imageUrl: string | null;
  /** Its Arabic and English texts are already written */
  ready: boolean;
  /** Set once it is one of our products */
  product: { id: string; isActive: boolean } | null;
  editions: SteamGameEdition[];
};

/** A game's page filled in, to check and edit before adding it */
declare type SteamGameDraft = Pick<
  Product,
  | "nameEn"
  | "nameAr"
  | "descriptionEn"
  | "descriptionAr"
  | "contentEn"
  | "contentAr"
  | "slug"
  | "imagePath"
  | "imageUrl"
  | "bannerPath"
  | "bannerUrl"
  | "isActive"
  | "metaTitleEn"
  | "metaTitleAr"
  | "metaDescriptionEn"
  | "metaDescriptionAr"
  | "imageAltEn"
  | "imageAltAr"
  | "regionNoteEn"
  | "regionNoteAr"
  | "noteEn"
  | "noteAr"
  | "termsEn"
  | "termsAr"
  | "tags"
  | "faqs"
  | "steps"
  | "screenshots"
  | "gameInfo"
>;

/** An edition we sell, with today's cost in pounds */
declare type AddedSteamEdition = {
  /** The package id */
  id: string;
  nameEn: string;
  nameAr: string;
  isActive: boolean;
  inStock: boolean;
  /** When the supplier's sale price ends */
  saleEndsAt: string | null;
  cost: number | null;
  price: number | null;
  /** The price before our own discount */
  fullPrice: number | null;
  /** The crossed-out price customers see: before our discount or Steam's sale */
  compareAtPrice: number | null;
  profit: number | null;
  discount: { type: DiscountType; value: number } | null;
};

declare type AddedSteamGame = {
  /** The product id */
  id: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  steamAppId: number;
  imageUrl: string | null;
  isActive: boolean;
  editions: AddedSteamEdition[];
};

/** With the supplier's editions we don't sell yet */
declare type SteamGameEditions = AddedSteamGame & { more: SteamGameEdition[] };

declare type SteamRequirement = {
  part: "os" | "processor" | "memory" | "graphics" | "storage" | "directx" | "network" | "notes";
  value: string;
};

/** The game's facts from its Steam page */
declare type SteamGameInfo = {
  developers: string[];
  releasedOn: string | null;
  languages: { name: string; audio: boolean }[];
  pegi: number | null;
  metacritic: number | null;
  reviews: { percent: number; count: number } | null;
  minimum: SteamRequirement[];
  recommended: SteamRequirement[];
};
