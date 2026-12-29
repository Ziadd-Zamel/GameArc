/**
 * The store API's public reads (backend/src/modules/store/store.service.ts, settings.getPublic). Every text comes
 * in the page's language (the API client sends Accept-Language): one `name`, not nameEn/nameAr.
 */

declare type ProductKind = "TOPUP" | "GIFT_CARD" | "STEAM_GAME";

declare type PackageBadge = "HOT" | "POPULAR" | "NEW" | "LIMITED";

declare type CheckoutFieldKind =
  "PLAYER_ID" | "SERVER_ID" | "USERNAME" | "EMAIL" | "PHONE" | "PASSWORD" | "STEAM_INVITE" | "STEAM_COUNTRY";

declare type StorePageKey = "about" | "terms" | "privacy" | "refund" | "delivery" | "contact";

declare type StoreZone = {
  id: string;
  code: string;
  name: string;
  dialCode: string;
  currencyCode: string;
  currency: string;
};

declare type SeoTexts = {
  metaTitle: string | null;
  metaDescription: string | null;
};

/** A product in any list (home rows, category, search, related) */
declare type StoreProductCard = {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  imageUrl: string | null;
  imageAlt: string | null;
  /** The wide artwork (about 3:1, no title on it), when there is one. Missing from an older API */
  wideImageUrl?: string | null;
  category: { slug: string; name: string };
  tags: { label: string }[];
  /** Delivered by signing in to the game account (asks for a password) */
  loginTopup: boolean;
  regionCodes: string[];
  /** null = nothing can be bought in this country right now */
  fromPrice: DecimalString | null;
  /** Only when really higher than fromPrice */
  compareAtPrice: DecimalString | null;
  /** When the Steam sale behind compareAtPrice ends. Missing from an older API */
  saleEndsAt?: string | null;
  currency: string;
  onSale: boolean;
};

/** A few games of one series (Resident Evil) */
declare type StoreGameSeries = {
  slug: string;
  name: string;
  count: number;
  wideImageUrl: string | null;
  /** Up to three */
  coverUrls: string[];
};

/** What the Steam games page shows above its list */
declare type StoreGames = {
  /** The biggest discount first */
  deals: StoreProductCard[];
  /** The best selling on Steam first */
  best: StoreProductCard[];
  series: StoreGameSeries[];
  /** What the list can be filtered by, the most used first */
  tags: { key: string; label: string }[];
};

declare type StoreCategory = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  productCount: number;
};

declare type StoreSlide = {
  id: string;
  imageUrl: string | null;
  mobileImageUrl: string | null;
  title: string | null;
  subtitle: string | null;
  button: string | null;
  linkUrl: string | null;
};

declare type StoreFaq = { id: string; question: string; answer: string };

declare type StoreHome = {
  zone: StoreZone;
  slides: StoreSlide[];
  categories: StoreCategory[];
  topups: StoreProductCard[];
  popular: StoreProductCard[];
  giftCards: StoreProductCard[];
  faqs: StoreFaq[];
  seo: SeoTexts;
};

declare type StoreShop = {
  zone: StoreZone;
  offers: StoreProductCard[];
  bestSellers: StoreProductCard[];
  latest: StoreProductCard[];
  seo: SeoTexts;
};

/** An old slug: send the visitor to the new one (permanent redirect) */
declare type StoreRedirect = { redirect: string };

declare type StoreProductsPage = Paginated<StoreProductCard> & { zone: StoreZone };

declare type StorePackage = {
  id: string;
  name: string;
  groupId: string | null;
  imageUrl: string | null;
  /** Total units received; null for memberships and passes */
  units: DecimalString | null;
  bonusUnits: DecimalString | null;
  bonus: string | null;
  /** 2 = a double: the account is topped up twice, `units` each time */
  deliverTimes: number;
  badge: PackageBadge | null;
  bestValue: boolean;
  price: DecimalString;
  compareAtPrice: DecimalString | null;
  /** How the discount was set: shown as a percentage or as an amount. null = an old price with no rule */
  discountType: "FIXED" | "PERCENT" | null;
  inStock: boolean;
};

declare type StoreProductRegion = {
  id: string;
  region: { code: string; name: string };
  packages: StorePackage[];
};

declare type StoreCheckoutField = {
  kind: CheckoutFieldKind;
  label: string | null;
  placeholder: string | null;
  required: boolean;
};

declare type StoreProduct = SeoTexts & {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  description: string | null;
  content: string | null;
  imageAlt: string | null;
  regionNote: string | null;
  /** Hidden by the API once noteEndsAt has passed */
  note: string | null;
  terms: string | null;
  updatedAt: IsoDate;
  category: { slug: string; name: string };
  tags: { label: string }[];
  faqs: { question: string; answer: string }[];
  steps: { text: string }[];
  checkoutFields: StoreCheckoutField[];
  /** Approved reviews by real buyers, the newest first */
  reviews: ProductReviews;
  /** false: this game's Player ID can't be checked, so the page offers no check */
  playerCheck: boolean;
  imageUrl: string | null;
  cardImageUrl: string | null;
  bannerUrl: string | null;
  /** Steam games: pictures of the game being played */
  screenshots: string[];
  gameInfo: StoreGameInfo | null;
  groups: { id: string; name: string }[];
  regions: StoreProductRegion[];
};

declare type GameRequirement = {
  part: "os" | "processor" | "memory" | "graphics" | "storage" | "directx" | "network" | "notes";
  /** Steam's English words */
  value: string;
};

/** A Steam game's facts from its Steam page */
declare type StoreGameInfo = {
  developers: string[];
  publishers: string[];
  /** YYYY-MM-DD */
  releasedOn: string | null;
  modes: ("SINGLE" | "ONLINE_COOP" | "ONLINE_PVP" | "LOCAL" | "MMO" | "CROSS_PLATFORM" | "MULTI")[];
  controller: "FULL" | "PARTIAL" | null;
  /** Steam's English names; audio = spoken too */
  languages: { name: string; audio: boolean }[];
  platforms: { windows: boolean; mac: boolean; linux: boolean };
  pegi: number | null;
  metacritic: number | null;
  reviews: { percent: number; count: number } | null;
  minimum: GameRequirement[];
  recommended: GameRequirement[];
};

declare type ProductReview = {
  id: string;
  rating: number;
  comment: string | null;
  /** The buyer's first name */
  authorName: string | null;
  createdAt: IsoDate;
};

declare type ProductReviews = Paginated<ProductReview> & { count: number; average: number | null };

declare type StoreProductPage = { zone: StoreZone; product: StoreProduct; related: StoreProductCard[] };

declare type StoreTextPage = SeoTexts & {
  key: StorePageKey;
  /** Sanitised HTML from the dashboard */
  content: string | null;
  updatedAt: IsoDate | null;
};

declare type StoreSitemap = {
  products: { slug: string; kind?: ProductKind; updatedAt: IsoDate }[];
  pages: { key: StorePageKey; updatedAt: IsoDate }[];
};

declare type StoreAvatar = { id: string; imageUrl: string };

declare type PublicSettings = {
  storeName: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsapp: string | null;
  social: Record<
    "facebook" | "instagram" | "tiktok" | "x" | "youtube" | "telegram" | "discord",
    string | null
  >;
  /** The first-purchase discount; null while it is off */
  firstPurchase: {
    /** By the order's size: from `from` to just under `to` (null = no end) */
    levels: {
      from: number;
      to: number | null;
      type: "FIXED" | "PERCENT";
      value: number;
      maxDiscount: number | null;
    }[];
    topupsOnly: boolean;
  } | null;
  /** False while orders are switched off or the store is in maintenance */
  ordersEnabled: boolean;
  maxOrderQuantity: number;
  /** The ways to pay that work now */
  paymentMethods: PaymentMethod[];
  /** Sign-up and new-customer checkout need the SMS code first (sendRegisterOtp) */
  requirePhoneOtp: boolean;
  maintenance: { enabled: boolean; message: string | null };
  announcement: { text: string | null; url: string | null } | null;
  /** Text pages that have content, for the footer */
  pages: StorePageKey[];
};
