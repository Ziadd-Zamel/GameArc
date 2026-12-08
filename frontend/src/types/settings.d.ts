/** The store settings (one row on the API) */
declare type StoreSettings = {
  storeNameEn: string;
  storeNameAr: string;
  supportEmail: string | null;
  supportPhone: string | null;
  whatsapp: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  xUrl: string | null;
  youtubeUrl: string | null;
  telegramUrl: string | null;
  discordUrl: string | null;
  ordersEnabled: boolean;
  autoFulfill: boolean;
  tryNextProvider: boolean;
  maxCostIncreasePct: number;
  maxOrderQuantity: number;
  defaultMarginPct: number;
  testMode: boolean;
  maintenanceMode: boolean;
  maintenanceMessageEn: string | null;
  maintenanceMessageAr: string | null;
  updatedAt: string;
};
