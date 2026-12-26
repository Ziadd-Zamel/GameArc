declare type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

declare type StoreReview = {
  id: string;
  rating: number;
  comment: string | null;
  /** The buyer's first name, as the store shows it */
  authorName: string | null;
  status: ReviewStatus;
  createdAt: string;
  order: {
    id: string;
    number: number;
    isTest: boolean;
    productNameEn: string;
    productNameAr: string;
    packageNameEn: string;
    packageNameAr: string;
  };
};

declare type ReviewsPage = Paginated<StoreReview> & {
  /** How many wait for approval */
  pending: number;
};
