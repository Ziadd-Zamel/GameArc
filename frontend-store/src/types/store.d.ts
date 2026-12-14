/**
 * The store API's public reads (backend/src/modules/store/store.service.ts, settings.getPublic). Bilingual: every
 * text comes as En/Ar; pick one with `pick(locale, en, ar)` (lib/utils/localize.ts).
 */

declare type ProductKind = "TOPUP" | "GIFT_CARD";

declare type PackageBadge = "HOT" | "POPULAR" | "NEW" | "LIMITED";

declare type CheckoutFieldKind = "PLAYER_ID" | "SERVER_ID" | "USERNAME" | "EMAIL" | "PHONE";

declare type StorePageKey = "about" | "terms" | "privacy" | "refund" | "delivery" | "contact";

declare type StoreZone = {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  dialCode: string;
  currencyCode: string;
  currencyEn: string;
  currencyAr: string;
};

declare type SeoTexts = {
  metaTitleEn: string | null;
  metaTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
};

/** A product in any list (home rows, category, search, related) */
declare type StoreProductCard = {
  id: string;
  slug: string;
  kind: ProductKind;
  nameEn: string;
  nameAr: string;
  imageUrl: string | null;
  imageAltEn: string | null;
  imageAltAr: string | null;
  category: { slug: string; nameEn: string; nameAr: string };
  tags: { labelEn: string; labelAr: string }[];
  regionCodes: string[];
  /** null = nothing can be bought in this country right now */
  fromPrice: DecimalString | null;
  /** Only when really higher than fromPrice */
  compareAtPrice: DecimalString | null;
  currency: string;
  onSale: boolean;
};

declare type StoreCategory = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  imageUrl: string | null;
  imageAltEn: string | null;
  imageAltAr: string | null;
  productCount: number;
};

declare type StoreSlide = {
  id: string;
  imageUrl: string | null;
  mobileImageUrl: string | null;
  titleEn: string | null;
  titleAr: string | null;
  subtitleEn: string | null;
  subtitleAr: string | null;
  buttonEn: string | null;
  buttonAr: string | null;
  linkUrl: string | null;
};

declare type StoreFaq = { id: string; questionEn: string; questionAr: string; answerEn: string; answerAr: string };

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

declare type StoreCategoryPage = Paginated<StoreProductCard> & {
  zone: StoreZone;
  category: StoreCategory & SeoTexts;
};

declare type StoreProductsPage = Paginated<StoreProductCard> & { zone: StoreZone };

declare type StorePackage = {
  id: string;
  nameEn: string;
  nameAr: string;
  groupId: string | null;
  imageUrl: string | null;
  /** Total units received; null for memberships and passes */
  units: DecimalString | null;
  bonusUnits: DecimalString | null;
  bonusEn: string | null;
  bonusAr: string | null;
  badge: PackageBadge | null;
  bestValue: boolean;
  price: DecimalString;
  compareAtPrice: DecimalString | null;
  inStock: boolean;
};

declare type StoreProductRegion = {
  id: string;
  region: { code: string; nameEn: string; nameAr: string };
  packages: StorePackage[];
};

declare type StoreCheckoutField = {
  kind: CheckoutFieldKind;
  labelEn: string | null;
  labelAr: string | null;
  placeholder: string | null;
  required: boolean;
};

declare type StoreProduct = SeoTexts & {
  id: string;
  slug: string;
  kind: ProductKind;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  contentEn: string | null;
  contentAr: string | null;
  imageAltEn: string | null;
  imageAltAr: string | null;
  regionNoteEn: string | null;
  regionNoteAr: string | null;
  /** Hidden by the API once noteEndsAt has passed */
  noteEn: string | null;
  noteAr: string | null;
  termsEn: string | null;
  termsAr: string | null;
  updatedAt: IsoDate;
  category: { slug: string; nameEn: string; nameAr: string };
  tags: { labelEn: string; labelAr: string }[];
  faqs: { questionEn: string; questionAr: string; answerEn: string; answerAr: string }[];
  steps: { textEn: string; textAr: string }[];
  checkoutFields: StoreCheckoutField[];
  imageUrl: string | null;
  cardImageUrl: string | null;
  bannerUrl: string | null;
  groups: { id: string; nameEn: string; nameAr: string }[];
  regions: StoreProductRegion[];
};

declare type StoreProductPage = { zone: StoreZone; product: StoreProduct; related: StoreProductCard[] };

declare type StoreTextPage = SeoTexts & {
  key: StorePageKey;
  /** Sanitised HTML from the dashboard */
  contentEn: string | null;
  contentAr: string | null;
  updatedAt: IsoDate | null;
};

declare type StoreSitemap = {
  products: { slug: string; updatedAt: IsoDate }[];
  categories: { slug: string; updatedAt: IsoDate }[];
  pages: { key: StorePageKey; updatedAt: IsoDate }[];
};

declare type StoreAvatar = { id: string; imageUrl: string };

declare type PublicSettings = {
  storeNameEn: string | null;
  storeNameAr: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsapp: string | null;
  social: Record<"facebook" | "instagram" | "tiktok" | "x" | "youtube" | "telegram" | "discord", string | null>;
  /** False while orders are switched off or the store is in maintenance */
  ordersEnabled: boolean;
  maxOrderQuantity: number;
  /** Sign-up and new-customer checkout need the SMS code first (sendRegisterOtp) */
  requirePhoneOtp: boolean;
  maintenance: { enabled: boolean; messageEn: string | null; messageAr: string | null };
  announcement: { textEn: string | null; textAr: string | null; url: string | null } | null;
  /** Text pages that have content, for the footer */
  pages: StorePageKey[];
};
