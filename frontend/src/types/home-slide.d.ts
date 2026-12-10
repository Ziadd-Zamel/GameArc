/** A slide in the store's home page banner, as the dashboard API returns it */
declare type HomeSlide = {
  id: string;
  imagePath: string;
  imageUrl: string;
  mobileImagePath: string | null;
  mobileImageUrl: string | null;
  titleEn: string | null;
  titleAr: string | null;
  subtitleEn: string | null;
  subtitleAr: string | null;
  buttonEn: string | null;
  buttonAr: string | null;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
