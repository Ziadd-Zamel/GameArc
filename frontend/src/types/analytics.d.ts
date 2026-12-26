/* First-party visitor analytics and ad/analytics pixels (docs/ANALYTICS_AND_TRACKING.md). Money is EGP. */

/** A date range sent to every analytics read: YYYY-MM-DD, inclusive, Cairo time */
declare type AnalyticsRange = { from: string; to: string };

declare type AnalyticsRangePreset = "today" | "7d" | "30d" | "90d" | "custom";

declare type AnalyticsDailyPoint = {
  date: string;
  visitors: number;
  pageViews: number;
  productViews: number;
  checkouts: number;
  purchases: number;
  revenue: number;
};

declare type AnalyticsSourceRow = {
  /** "direct" when the visit had no referrer or UTM source */
  source: string;
  visitors: number;
  purchases: number;
  revenue: number;
};

declare type AnalyticsFunnel = {
  visitors: number;
  productViewers: number;
  packageSelectors: number;
  checkoutStarters: number;
  buyers: number;
};

declare type AnalyticsOverview = {
  totals: {
    visitors: number;
    sessions: number;
    pageViews: number;
    productViews: number;
    checkouts: number;
    purchases: number;
    revenue: number;
    /** Percent, one decimal (2.5 = 2.5%): buying sessions / sessions */
    conversionRate: number;
  };
  daily: AnalyticsDailyPoint[];
  sources: AnalyticsSourceRow[];
  /** device is mobile | tablet | desktop | unknown */
  devices: { device: string; visitors: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  funnel: AnalyticsFunnel;
};

declare type AnalyticsProductSort = "views" | "purchases" | "revenue" | "conversion";

declare type AnalyticsProductRef = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  imageUrl: string | null;
  kind: ProductKind;
};

declare type AnalyticsProductTotals = {
  views: number;
  visitors: number;
  selects: number;
  checkouts: number;
  purchases: number;
  revenue: number;
  conversionRate: number;
};

declare type AnalyticsProductStat = Omit<AnalyticsProductRef, "id"> &
  AnalyticsProductTotals & {
    productId: string;
  };

declare type AnalyticsProductDetails = {
  product: AnalyticsProductRef;
  totals: AnalyticsProductTotals;
  daily: AnalyticsDailyPoint[];
  packages: {
    packageId: string;
    nameEn: string;
    nameAr: string;
    selects: number;
    checkouts: number;
    purchases: number;
    revenue: number;
  }[];
  sources: AnalyticsSourceRow[];
};

declare type AnalyticsSessionOutcome = "all" | "checkout" | "purchase" | "bounce";

declare type AnalyticsSessionRow = {
  sessionId: string;
  visitorId: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  /** Number of events in the visit */
  events: number;
  /** Number of pages opened */
  pages: number;
  /** null when the store did not send one */
  device: string | null;
  /** "direct" when none */
  source: string | null;
  landingPath: string;
  products: { id: string; nameEn: string; nameAr: string }[];
  checkout: boolean;
  purchased: boolean;
  revenue: number;
  returning: boolean;
};

declare type AnalyticsSessionsPage = {
  items: AnalyticsSessionRow[];
  total: number;
  page: number;
  pageSize: number;
};

declare type VisitorEventType = "PAGE_VIEW" | "VIEW_ITEM" | "SELECT_PACKAGE" | "BEGIN_CHECKOUT" | "PURCHASE";

declare type AnalyticsSessionEvent = {
  id: string;
  type: VisitorEventType;
  path: string;
  at: string;
  product?: { id: string; nameEn: string; nameAr: string; slug: string } | null;
  package?: { id: string; nameEn: string; nameAr: string } | null;
  orderId?: string | null;
  orderNumber?: number | null;
  value?: number | null;
};

declare type AnalyticsSessionDetails = {
  session: AnalyticsSessionRow;
  /** How many visits this visitor has made in all */
  visitorSessions: number;
  events: AnalyticsSessionEvent[];
};

// ── Pixels ──────────────────────────────────────────────────────────────

declare type PixelPlatform = "GTM" | "GA4" | "META" | "TIKTOK" | "GOOGLE_ADS" | "SNAP";
declare type PixelScope = "ALL" | "PAGES";

declare type TrackingPixelBody = {
  platform: PixelPlatform;
  name: string;
  pixelId: string;
  conversionLabel?: string | null;
  /** A string sets it, null clears it, left out keeps it */
  serverToken?: string | null;
  testEventCode?: string | null;
  scope: PixelScope;
  paths: string[];
  isActive: boolean;
};

declare type TrackingPixel = Omit<TrackingPixelBody, "serverToken"> & {
  id: string;
  hasServerToken: boolean;
  createdAt: string;
  updatedAt: string;
};

/** A product the pixel scope picker can add as a path */
declare type PixelPathOption = {
  id: string;
  path: string;
  nameEn: string;
  nameAr: string;
  imageUrl: string | null;
  /** Its address before each kind had its own page */
  oldPath: string;
};
