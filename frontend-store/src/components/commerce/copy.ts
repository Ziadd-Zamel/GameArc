"use client";

import { useCommerce } from "./i18n";

/**
 * Interface words for the storefront components (catalogue browser, search results, product header, quantity,
 * product information). Product content is never here: it comes localised with the data.
 */
export const STORE_TEXT = {
  ar: {
    topup: "شحن مباشر",
    gift: "بطاقة هدايا",
    unavailable: "غير متاح حاليًا",
    global: "عالمي",
    regions: (n: number) => (n <= 10 ? `${n} مناطق` : `${n} منطقة`),
    all: "الكل",
    type: "النوع",
    region: "المنطقة",
    sort: "الترتيب",
    sorts: {
      featured: "المميزة أولًا",
      low: "السعر: من الأقل",
      high: "السعر: من الأعلى",
      name: "الاسم",
    },
    filters: "تصفية",
    activeFilters: (n: number) =>
      n === 1
        ? "عامل تصفية واحد نشط"
        : n === 2
          ? "عاملا تصفية نشطان"
          : `${n} عوامل تصفية نشطة`,
    show: (n: number) =>
      n === 0
        ? "لا نتائج"
        : `عرض ${n} ${n === 1 ? "منتج" : n <= 10 ? "منتجات" : "منتجًا"}`,
    clear: "مسح الكل",
    remove: (v: string) => `إزالة ${v}`,
    count: (n: number) =>
      n === 0
        ? "لا منتجات"
        : n === 1
          ? "منتج واحد"
          : n === 2
            ? "منتجان"
            : n <= 10
              ? `${n} منتجات`
              : `${n} منتجًا`,
    emptyTitle: "لا توجد منتجات بهذه الاختيارات",
    emptyText: "غيّر التصنيف أو أزل بعض عوامل التصفية.",
    categories: "التصنيفات",
    more: { start: "تصنيفات سابقة", end: "تصنيفات أخرى" },
    close: "إغلاق",
    noResults: (q: string) => `لا نتائج لـ «${q}»`,
    noResultsText: "تأكد من الإملاء أو جرّب اسم اللعبة بالإنجليزية.",
    results: (n: number, q: string) =>
      `${n === 1 ? "نتيجة واحدة" : n === 2 ? "نتيجتان" : `${n} نتائج`} لـ «${q}»`,
    qtyLabel: "عدد الباقات",
    qty: {
      decrease: "إنقاص",
      increase: "زيادة",
      limit: "الحد الأقصى 10 في الطلب الواحد.",
    },
    each: "للباقة",
    choosePkg: "اختر باقة أولًا لتحديد الكمية.",
    info: "معلومات المنتج",
    about: "عن اللعبة",
    howTo: "طريقة الشحن",
    faq: "الأسئلة الشائعة",
    readMore: "اقرأ المزيد",
    readLess: "عرض أقل",
    infoMore: { start: "تبويبات سابقة", end: "تبويبات تالية" },
  },
  en: {
    topup: "Direct top-up",
    gift: "Gift card",
    unavailable: "Unavailable",
    global: "Global",
    regions: (n: number) => `${n} regions`,
    all: "All",
    type: "Type",
    region: "Region",
    sort: "Sort",
    sorts: {
      featured: "Featured first",
      low: "Price: low to high",
      high: "Price: high to low",
      name: "Name",
    },
    filters: "Filters",
    activeFilters: (n: number) => `${n} active filters`,
    show: (n: number) =>
      n === 0 ? "No results" : `Show ${n} ${n === 1 ? "product" : "products"}`,
    clear: "Clear all",
    remove: (v: string) => `Remove ${v}`,
    count: (n: number) =>
      n === 0 ? "No products" : n === 1 ? "1 product" : `${n} products`,
    emptyTitle: "No products match these choices",
    emptyText: "Change the category or remove some filters.",
    categories: "Categories",
    more: { start: "Previous categories", end: "More categories" },
    close: "Close",
    noResults: (q: string) => `No results for “${q}”`,
    noResultsText: "Check the spelling or try the game's English name.",
    results: (n: number, q: string) =>
      `${n === 1 ? "1 result" : `${n} results`} for “${q}”`,
    qtyLabel: "Number of packages",
    qty: {
      decrease: "Decrease",
      increase: "Increase",
      limit: "Up to 10 per order.",
    },
    each: "each",
    choosePkg: "Choose a package first to set the quantity.",
    info: "Product information",
    about: "About the game",
    howTo: "How to top up",
    faq: "FAQ",
    readMore: "Read more",
    readLess: "Show less",
    infoMore: { start: "Previous tabs", end: "More tabs" },
  },
};

export const useStoreText = () => STORE_TEXT[useCommerce().locale];
