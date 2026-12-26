/* Store products (PUBG, Steam wallet…). Regions and packages are added to a product later. */

declare type ProductKind = "TOPUP" | "GIFT_CARD" | "STEAM_GAME";

/** A row of the products list */
declare type ProductListItem = {
  id: string;
  kind: ProductKind;
  nameEn: string;
  nameAr: string;
  /** /products/{slug} on the store */
  slug: string;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  category: { id: string; nameEn: string; nameAr: string };
  createdAt: string;
};

/** The list's view of a product's packages, from today's provider stock and exchange rates */
declare type ProductHealth = {
  /** Packages customers can see: on, in a region that is on */
  packages: number;
  /** Shown packages with no provider item in stock */
  noStock: number;
  /** Shown packages priced below the provider's cost in a zone */
  atLoss: number;
};

declare type ProductListRow = ProductListItem & { health: ProductHealth };

declare type ContentTemplateKind = "FAQ" | "STEPS";

/** A FAQ or step list saved to copy into products */
declare type ContentTemplate =
  | {
      id: string;
      kind: "FAQ";
      name: string;
      items: ProductFaq[];
      updatedAt: string;
    }
  | {
      id: string;
      kind: "STEPS";
      name: string;
      items: ProductStep[];
      updatedAt: string;
    };

declare type Product = ProductListItem & {
  categoryId: string;
  descriptionEn: string;
  descriptionAr: string;
  /** Longer text under the packages; null = none */
  contentEn: string | null;
  contentAr: string | null;
  /** Stored paths (/uploads/products/…), sent back when saving */
  imagePath: string;
  bannerPath: string | null;
  cardImagePath: string | null;
  bannerUrl: string | null;
  cardImageUrl: string | null;
  /** Steam games: pictures of the game being played, in order */
  screenshots: { path: string; url: string }[];
  /** What Steam says about the game, read once when it is added */
  gameInfo: SteamGameInfo | null;
  // SEO: null means "use the name / description"
  metaTitleEn: string | null;
  metaTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  imageAltEn: string | null;
  imageAltAr: string | null;
  // Page sections: null = not shown
  regionNoteEn: string | null;
  regionNoteAr: string | null;
  noteEn: string | null;
  noteAr: string | null;
  /** ISO time the note hides itself; null = always shown */
  noteEndsAt: string | null;
  termsEn: string | null;
  termsAr: string | null;
  tags: ProductTag[];
  faqs: ProductFaq[];
  steps: ProductStep[];
  // Checkout
  checkoutFields: ProductCheckoutField[];
  /** What the linked provider packages need from the customer */
  offerNeeds: { playerId: boolean; serverId: boolean };
  /** Earlier links that now redirect here */
  oldSlugs: string[];
  updatedAt: string;
};

declare type ProductTag = { labelEn: string; labelAr: string };

declare type ProductFaq = {
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
};

declare type ProductStep = { textEn: string; textAr: string };

declare type CheckoutFieldKind =
  "PLAYER_ID" | "SERVER_ID" | "USERNAME" | "EMAIL" | "PHONE" | "PASSWORD" | "STEAM_INVITE";

declare type ProductCheckoutField = {
  kind: CheckoutFieldKind;
  /** null = the store's default label for the kind */
  labelEn: string | null;
  labelAr: string | null;
  placeholder: string | null;
  required: boolean;
};

declare type ProductStatus = "active" | "inactive";
