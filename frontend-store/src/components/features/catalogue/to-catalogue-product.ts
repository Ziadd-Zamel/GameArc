import type { CatalogueProduct } from "@/components/features/types";
import { productPath } from "@/lib/utils/product-path";

/*
 * Turns the API's bilingual product card (StoreProductCard) into the localised shape the catalogue components take.
 * The API gives no image size, so the artwork gets its template's ratio (gift cards 5:7, top-ups 3:4); ProductArt
 * shows it whole either way. Regions get their name in the page's language for the codes the store sells in (the API
 * sends codes only on cards); an unknown code keeps the code as its name.
 */
const REGION_NAMES: Record<string, { en: string; ar: string }> = {
  GLB: { en: "Global", ar: "عالمي" },
  GLOBAL: { en: "Global", ar: "عالمي" },
  WW: { en: "Global", ar: "عالمي" },
  MENA: { en: "Middle East", ar: "الشرق الأوسط" },
  EG: { en: "Egypt", ar: "مصر" },
  US: { en: "USA", ar: "أمريكا" },
  SA: { en: "Saudi Arabia", ar: "السعودية" },
  AE: { en: "UAE", ar: "الإمارات" },
  EU: { en: "Europe", ar: "أوروبا" },
  GB: { en: "UK", ar: "بريطانيا" },
  UK: { en: "UK", ar: "بريطانيا" },
  TR: { en: "Turkey", ar: "تركيا" },
};

const regionName = (code: string, ar: boolean) => {
  const n = REGION_NAMES[code.toUpperCase()];
  if (n) return ar ? n.ar : n.en;
  // Any other country: its name as the browser knows it
  if (!/^[A-Z]{2}$/i.test(code)) return code;
  return new Intl.DisplayNames(ar ? "ar" : "en", { type: "region" }).of(code.toUpperCase()) ?? code;
};

export function toCatalogueProduct(p: StoreProductCard, locale: string): CatalogueProduct {
  const ar = locale === "ar";
  const name = p.name;
  const gift = p.kind === "GIFT_CARD";
  // A Steam game has its one tall cover
  const [width, height] = gift ? [500, 700] : p.kind === "STEAM_GAME" ? [600, 900] : [1024, 1024];
  const from = p.fromPrice != null ? Number(p.fromPrice) : null;
  const was = p.compareAtPrice != null ? Number(p.compareAtPrice) : null;
  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind,
    name,
    href: productPath(p.kind, p.slug),
    art: p.imageUrl ? { src: p.imageUrl, alt: p.imageAlt ?? name, width, height } : null,
    category: { slug: p.category.slug, name: p.category.name },
    login: p.loginTopup,
    // A Steam game goes to the account country chosen on its page: the one it is sold from says nothing
    regions:
      p.kind === "STEAM_GAME" ? [] : p.regionCodes.map((code) => ({ code, name: regionName(code, ar) })),
    fromPrice: from,
    compareAtPrice: from != null && was != null && was > from ? was : null,
  };
}
