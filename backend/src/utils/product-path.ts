import type { ProductKind } from '@prisma/client';

const PAGE: Record<ProductKind, string> = {
  TOPUP: '/top-ups',
  GIFT_CARD: '/gift-cards',
  STEAM_GAME: '/gift-games',
};

/** A product's page on the store: each kind has its own */
export const productPath = (kind: ProductKind, slug: string) => `${PAGE[kind]}/${slug}`;
