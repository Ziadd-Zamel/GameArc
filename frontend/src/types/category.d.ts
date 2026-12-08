/* Store categories (one level), with their SEO. */

/** A row of the categories list */
declare type CategoryListItem = {
  id: string;
  nameEn: string;
  nameAr: string;
  /** /categories/{slug} on the store */
  slug: string;
  imageUrl: string | null;
  isActive: boolean;
  showOnHome: boolean;
  sortOrder: number;
};

declare type Category = CategoryListItem & {
  descriptionEn: string;
  descriptionAr: string;
  /** Stored path (/uploads/categories/…), sent back when saving */
  imagePath: string | null;
  // SEO: null means "use the name / description"
  metaTitleEn: string | null;
  metaTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  imageAltEn: string | null;
  imageAltAr: string | null;
  /** Earlier links that now redirect here */
  oldSlugs: string[];
  createdAt: string;
  updatedAt: string;
};

declare type CategoryStatus = "active" | "inactive";

declare type UploadedImage = { path: string; url: string };
