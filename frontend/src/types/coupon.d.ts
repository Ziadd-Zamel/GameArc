declare type DiscountType = "FIXED" | "PERCENT";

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
