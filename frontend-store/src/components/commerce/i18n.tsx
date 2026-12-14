"use client";

import { createContext, use, type ReactNode } from "react";

/**
 * Shared interface words for commerce components (not product content: that comes with the data).
 * One provider at the top of a page; components read it with `useCommerce()`.
 */
const TEXT = {
  ar: {
    currency: "ج.م",
    from: "من",
    was: "السعر قبل الخصم",
    now: "السعر الحالي",
    free: "مجانًا",
    off: (n: number) => `خصم ${n}%`,
    save: "توفير",
    unavailable: "غير متاح حاليًا",
    outOfStock: "نفدت الكمية",
    soon: "قريبًا",
    loadingPrice: "جارٍ تحميل السعر",
    addFav: (name: string) => `أضف ${name} إلى المفضلة`,
    removeFav: (name: string) => `أزل ${name} من المفضلة`,
    favAdded: "أُضيف إلى المفضلة",
    topUp: "اشحن الآن",
    choose: "اختر الفئة",
    view: "عرض",
    viewAll: "عرض الكل",
    products: (n: number) =>
      n === 1
        ? "منتج واحد"
        : n === 2
          ? "منتجان"
          : n <= 10
            ? `${n} منتجات`
            : `${n} منتجًا`,
    regions: (n: number) => (n <= 10 ? `${n} مناطق` : `${n} منطقة`),
    global: "عالمي",
    gift: "بطاقة هدايا",
    topup: "شحن مباشر",
    faceValue: "قيمة البطاقة",
    price: "السعر",
    youGet: "تحصل على",
    youPay: "تدفع",
    bonus: "هدية",
    bestValue: "أفضل قيمة",
    packages: "الباقات",
    packageGroups: "نوع الباقة",
    badge: {
      HOT: "رائج",
      POPULAR: "الأكثر طلبًا",
      NEW: "جديد",
      LIMITED: "لفترة محدودة",
    },
    promo: { new: "جديد", bestseller: "الأكثر مبيعًا" },
    selected: "محدد",
    prev: "السابق",
    next: "التالي",
    slide: (i: number, n: number) => `الشريحة ${i} من ${n}`,
    goToSlide: (i: number) => `اذهب إلى الشريحة ${i}`,
    missingArt: "لا توجد صورة",
    tempArt: "صورة مؤقتة",
    artPending: (ratio: string) => `قالب ${ratio} لم يُسلَّم بعد`,
    topupKind: "شحن مباشر",
    giftKind: "بطاقة رقمية",
    copy: "نسخ",
    copied: "تم النسخ",
    copyFailed: "تعذّر النسخ. حدّدنا الكود لتنسخه بنفسك.",
  },
  en: {
    currency: "EGP",
    from: "From",
    was: "Previous price",
    now: "Current price",
    free: "Free",
    off: (n: number) => `${n}% off`,
    save: "Save",
    unavailable: "Unavailable right now",
    outOfStock: "Out of stock",
    soon: "Coming soon",
    loadingPrice: "Loading price",
    addFav: (name: string) => `Add ${name} to favourites`,
    removeFav: (name: string) => `Remove ${name} from favourites`,
    favAdded: "Added to favourites",
    topUp: "Top up",
    choose: "Choose an amount",
    view: "View",
    viewAll: "View all",
    products: (n: number) => (n === 1 ? "1 product" : `${n} products`),
    regions: (n: number) => `${n} regions`,
    global: "Global",
    gift: "Gift card",
    topup: "Direct top-up",
    faceValue: "Card value",
    price: "Price",
    youGet: "You get",
    youPay: "You pay",
    bonus: "bonus",
    bestValue: "Best value",
    packages: "Packages",
    packageGroups: "Package type",
    badge: {
      HOT: "Hot",
      POPULAR: "Popular",
      NEW: "New",
      LIMITED: "Limited time",
    },
    promo: { new: "New", bestseller: "Bestseller" },
    selected: "Selected",
    prev: "Previous",
    next: "Next",
    slide: (i: number, n: number) => `Slide ${i} of ${n}`,
    goToSlide: (i: number) => `Go to slide ${i}`,
    missingArt: "No image",
    tempArt: "Temporary image",
    artPending: (ratio: string) => `${ratio} template not delivered yet`,
    topupKind: "Direct top-up",
    giftKind: "Digital card",
    copy: "Copy",
    copied: "Copied",
    copyFailed:
      "Couldn't copy. We selected the code so you can copy it yourself.",
  },
};

export type CommerceText = (typeof TEXT)["ar"];
type Ctx = { locale: "ar" | "en"; dir: "rtl" | "ltr"; t: CommerceText };

const CommerceContext = createContext<Ctx>({
  locale: "ar",
  dir: "rtl",
  t: TEXT.ar,
});

export function CommerceProvider({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const l = locale === "en" ? "en" : "ar";
  return (
    <CommerceContext
      value={{ locale: l, dir: l === "ar" ? "rtl" : "ltr", t: TEXT[l] }}
    >
      {children}
    </CommerceContext>
  );
}

export const useCommerce = () => use(CommerceContext);

/** Latin digits with Egyptian grouping, as on Egyptian receipts. Whole pounds show no decimals. */
export const formatNumber = (n: number, decimals?: number) =>
  new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: decimals ?? (n % 1 ? 2 : 0),
    maximumFractionDigits: decimals ?? 2,
  }).format(n);
