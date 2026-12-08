/* A region products are sold for (US, EG, EU, MENA, Global…). Products pick their regions from this list. */
declare type Region = {
  id: string;
  /** A country's ISO code (US, EG) or an area code (EU, MENA). Upper case */
  code: string;
  nameEn: string;
  nameAr: string;
  /** false = can't be picked for new products; products that have it keep it */
  isActive: boolean;
};

/** A region with its flag, added on the server (see lib/utils/region-flag) */
declare type RegionWithFlag = Region & { flag: string | null };

declare type RegionStatus = "active" | "inactive";
