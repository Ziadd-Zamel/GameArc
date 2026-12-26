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
