/** Decimal strings from the API as numbers for display ("1389.50" → 1389.5); null stays null */
export const toMoney = (value: DecimalString | null | undefined) => (value == null ? null : Number(value));
