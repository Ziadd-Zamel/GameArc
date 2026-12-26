declare type DiscountType = "FIXED" | "PERCENT";

/** The first-purchase discount of orders from `from` to just under `to` (null = no end) */
declare type FirstPurchaseLevel = {
  from: number;
  to: number | null;
  type: DiscountType;
  value: number;
  maxDiscount: number | null;
};

/** A category, product or package a coupon can be limited to */
declare type CouponTarget = {
  id: string;
  type: "CATEGORY" | "PRODUCT" | "PACKAGE";
  nameEn: string;
  nameAr: string;
};

declare type Coupon = {
  id: string;
  code: string;
  type: DiscountType;
  /** EGP, or a percentage */
  value: number;
  maxDiscount: number | null;
  minOrder: number | null;
  startsAt: string | null;
  endsAt: string | null;
  maxUses: number | null;
  maxUsesPerUser: number | null;
  isActive: boolean;
  /** Orders holding or using it (unpaid ones included, test ones apart) */
  uses: number;
  testUses: number;
  discountGiven: number;
  /** Empty = works on everything */
  targets: CouponTarget[];
};
