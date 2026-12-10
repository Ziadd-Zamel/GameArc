/** The hand-picked sections of the store home page, by the name used in URLs */
declare type HomeSectionKey =
  "categories" | "topups" | "popular" | "gift-cards";

/** A picked category or product, as the home page manager shows it */
declare type HomePick = {
  id: string;
  nameEn: string;
  nameAr: string;
  /** Hidden from the store: it doesn't show on the home page either */
  isActive: boolean;
  /** null for a category */
  kind: ProductKind | null;
  imageUrl: string | null;
};

declare type HomeSection = {
  key: HomeSectionKey;
  /** How many it may hold: 10, or 5 for popular */
  limit: number;
  isActive: boolean;
  items: HomePick[];
};

declare type HomeFaq = {
  id: string;
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
  isActive: boolean;
  sortOrder: number;
};

declare type HomeSeo = {
  homeMetaTitleEn: string | null;
  homeMetaTitleAr: string | null;
  homeMetaDescriptionEn: string | null;
  homeMetaDescriptionAr: string | null;
};

declare type HomePageData = {
  sections: HomeSection[];
  faqs: HomeFaq[];
  seo: HomeSeo;
};
