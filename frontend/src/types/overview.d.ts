declare type OverviewMoney = {
  currency: string;
  sales: number;
  orders: number;
  profit: number | null;
};

declare type OverviewPeriod = {
  money: OverviewMoney[];
  orders: number;
  paidOrders: number;
  completed: number;
  failed: number;
  newCustomers: number;
};

declare type OverviewAttention = {
  key: string;
  level: "warning" | "error";
  count?: number;
  values?: Record<string, string | number>;
  /** Dashboard path after the dashboard root, or "#price-watch" */
  href: string;
};

declare type OverviewProvider = {
  id: string;
  name: string;
  isActive: boolean;
  configured: boolean;
  balance: number | null;
  balanceCurrency: string | null;
  balanceCheckedAt: string | null;
  lowBalanceAlert: number | null;
  low: boolean;
  syncStatus: "IDLE" | "RUNNING" | "FAILED";
  lastSyncedAt: string | null;
  lastSyncError: string | null;
};

declare type OverviewPriceRow = {
  packageId: string;
  productId: string;
  productNameEn: string;
  productNameAr: string;
  packageNameEn: string;
  packageNameAr: string;
  region: string;
  zone: string;
  currency: string;
  price: number;
  cost: number;
  profit: number;
  marginPct: number;
  provider: string;
};

declare type OverviewNoStockRow = Pick<
  OverviewPriceRow,
  | "packageId"
  | "productId"
  | "productNameEn"
  | "productNameAr"
  | "packageNameEn"
  | "packageNameAr"
  | "region"
> & { linked: number };

declare type OverviewData = {
  stats: {
    today: OverviewPeriod;
    week: OverviewPeriod;
    month: OverviewPeriod;
    unpaid: number;
  };
  attention: OverviewAttention[];
  providers: OverviewProvider[];
  priceWatch: {
    watched: number;
    thinMarginPct: number;
    ratesUpdatedAt: string | null;
    atLoss: { total: number; rows: OverviewPriceRow[] };
    thin: { total: number; rows: OverviewPriceRow[] };
    noStock: { total: number; rows: OverviewNoStockRow[] };
  };
  recent: Pick<
    ActivityLogItem,
    | "id"
    | "createdAt"
    | "area"
    | "level"
    | "message"
    | "actorName"
    | "actorId"
    | "targetType"
    | "targetId"
  >[];
};
