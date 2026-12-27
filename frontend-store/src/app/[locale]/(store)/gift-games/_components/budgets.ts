/** Prices are whole pounds, and maxPrice is not included */
export const BUDGETS = {
  low: { maxPrice: 200 },
  mid: { minPrice: 200, maxPrice: 501 },
  high: { minPrice: 501 },
} as const;
export type Budget = keyof typeof BUDGETS;
export const BUDGET_KEYS = ["low", "mid", "high"] as const satisfies Budget[];

/** Fills whole rows of two, three and four */
export const GAMES_LIMIT = 12;
/** As many as the API filters by at once */
export const MAX_TAGS = 5;
