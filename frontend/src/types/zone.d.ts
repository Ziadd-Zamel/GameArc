/* A country customers belong to. Flags live in public/flags/<code>.svg (see components/shared/zone-with-flag). */
declare type Zone = {
  id: string;
  /** ISO 3166-1 alpha-2, e.g. "EG" */
  code: string;
  nameEn: string;
  nameAr: string;
  /** e.g. "+20" */
  dialCode: string;
  /** ISO 4217, e.g. "EGP" */
  currencyCode: string;
  currencyEn: string;
  currencyAr: string;
  /** false = hidden from the apps; its customers keep it */
  isActive: boolean;
};

declare type ZoneStatus = "active" | "inactive";
