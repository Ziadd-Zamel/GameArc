/** Each kind of product lives under its own page: /top-ups/pubg-mobile, /gift-cards/xbox, /gift-games/elden-ring */
const PAGE: Record<ProductKind, string> = {
  TOPUP: "/top-ups",
  GIFT_CARD: "/gift-cards",
  STEAM_GAME: "/gift-games",
};

export const kindPath = (kind: ProductKind) => PAGE[kind];

/** Without a kind (an older saved copy), /products/:slug sends the visitor on to the right page */
export const productPath = (kind: ProductKind | null | undefined, slug: string) =>
  `${(kind && PAGE[kind]) ?? "/products"}/${slug}`;

/** The product a store path (without its language) shows, if it is a product page */
export const productSlugOf = (path: string) =>
  path.match(/^\/(?:top-ups|gift-cards|gift-games|products)\/([^/]+)$/)?.[1] ?? null;
