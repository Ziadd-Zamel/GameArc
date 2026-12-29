/**
 * The country of the customer's Steam account → the region GalaxyLink sends the gift in. A country with its own Steam
 * currency is its own region; the others share one, grouped as Valve does (partner.steamgames.com/doc/store/pricing/
 * currencies): Egypt is in the Middle East and North Africa group, which GalaxyLink calls TR ("Turkey and MENA").
 */
const OWN_REGION = [
  'SA AE KW QA IL US GB CA AU NZ JP KR CN HK TW SG MY TH ID PH VN IN',
  'BR MX CL CO PE UY CR ZA NO CH PL UA KZ RU',
].flatMap((row) => row.split(' '));

const SHARED: Record<string, string> = {
  TR: 'EG TR IQ JO LB OM BH PS YE DZ MA TN LY SD',
  GE: 'GE AM AZ BY KG MD TJ TM UZ',
  PK: 'PK BD BT NP LK',
  AR: 'AR BZ SV GT HN NI PA BO EC GY PY SR VE',
  // European countries without a Steam currency of their own pay in euros
  FR: 'FR DE IT ES PT NL BE LU IE AT GR FI EE LV LT SK SI HR MT CY SE DK CZ HU RO BG',
};

const REGION_OF = new Map<string, string>([
  ...OWN_REGION.map((c): [string, string] => [c, c]),
  ...Object.entries(SHARED).flatMap(([region, list]) =>
    list.split(' ').map((c): [string, string] => [c, region]),
  ),
]);

export const STEAM_COUNTRIES = [...REGION_OF.keys()];
/** Orders that name no country (an older store page) */
export const DEFAULT_STEAM_COUNTRY = 'EG';

export const isSteamCountry = (code: string) => REGION_OF.has(code);
export const steamRegionOf = (country: string) => REGION_OF.get(country);
/** The countries served by these regions */
export const countriesIn = (regions: ReadonlySet<string>) =>
  STEAM_COUNTRIES.filter((c) => regions.has(REGION_OF.get(c)!));
