declare type ActivityArea =
  | "ORDER"
  | "PAYMENT"
  | "PROVIDER"
  | "CATALOG"
  | "CUSTOMER"
  | "STORE"
  | "SETTINGS"
  | "ACCOUNT";
declare type ActivityLevel = "INFO" | "WARNING" | "ERROR";

declare type ActivityLogItem = {
  id: string;
  createdAt: string;
  area: ActivityArea;
  action: string;
  level: ActivityLevel;
  message: string;
  /** null = done by the system (fulfilment, payments, syncs) */
  actorId: string | null;
  actorName: string | null;
  targetType: string | null;
  targetId: string | null;
  targetLabel: string | null;
  ip: string | null;
  details: unknown;
};

declare type ActivityPage = Paginated<ActivityLogItem> & {
  /** Problems logged in the last 24 hours */
  lastDay: { warnings: number; errors: number };
};
