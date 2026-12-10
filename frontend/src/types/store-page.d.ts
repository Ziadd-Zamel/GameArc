/** The store's text pages, by the name used in URLs */
declare type StorePageKey =
  "about" | "terms" | "privacy" | "refund" | "delivery" | "contact";

/** A store text page: HTML (cleaned by the API) and its search-engine title and description */
declare type StorePage = {
  key: StorePageKey;
  contentEn: string | null;
  contentAr: string | null;
  metaTitleEn: string | null;
  metaTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  updatedAt: string | null;
};
