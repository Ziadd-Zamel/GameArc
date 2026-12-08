/** Market rates from the API: units of each currency per 1 USD */
declare type ExchangeRates = {
  base: "USD";
  rates: Record<string, number>;
  /** When the source published them */
  updatedAt: string;
};

/** A zone's currency and the rates to reach it, for showing provider prices in it */
declare type ZonePricing = {
  currency: string;
  rates: ExchangeRates;
};
