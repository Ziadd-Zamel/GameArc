/**
 * Finds the same pack across providers, though each one names and files it differently:
 * - "60 UC" (GalaxyLink), "PUBG Mobile 60 UC" (GamesDrop) and "60 UC (Manual)" (FoxReload) are one pack,
 *   and "300 + 25 UC" is "325 UC";
 * - the region is rarely where it should be: GalaxyLink puts it in the game ("Free Fire - Direct Topup
 *   Bangladesh", "PlayStation (HKD)") and stores "Global"; GamesDrop writes it in the name
 *   ("… HK - PlayStation - Asia") and stores a broad area; FoxReload stores the country.
 *
 * So an item's region is read from everything it says (name, game/brand, currency, stored region),
 * and packs are matched within one region, one kind and the same numbers, by their words.
 * Pure functions: no database here.
 */

/** Words that say how or where an item is delivered, not what it is */
const NOISE = new Set([
  'manual',
  'auto',
  'code',
  'codes',
  'key',
  'cd',
  'pin',
  'activation',
  'digital',
  'voucher',
  'card',
  'cards',
  'gift',
  'ecard',
  'topup',
  'top',
  'up',
  'recharge',
  'direct',
  'instant',
  'prepaid',
  'the',
  'of',
  'and',
  'for',
  'via',
  'login',
  'locked',
  'v2',
  'v3',
  'pc',
  'mobile',
  'account',
  'region',
  'free',
  'other',
  'store',
  'network',
  'giftcard',
  'giftcards',
]);

const CURRENCY_SIGNS: Record<string, string> = { $: 'usd', '€': 'eur', '£': 'gbp', '¥': 'jpy', '₺': 'try' };

/**
 * Currencies spent in one country: a "Global" card in TRY only works in Türkiye.
 * USD and EUR are left out; they say nothing about the country.
 */
const CURRENCY_COUNTRY: Record<string, string> = {
  try: 'TR',
  brl: 'BR',
  inr: 'IN',
  myr: 'MY',
  idr: 'ID',
  php: 'PH',
  sar: 'SA',
  aed: 'AE',
  qar: 'QA',
  kwd: 'KW',
  bhd: 'BH',
  omr: 'OM',
  egp: 'EG',
  jpy: 'JP',
  krw: 'KR',
  mxn: 'MX',
  cop: 'CO',
  clp: 'CL',
  pen: 'PE',
  ars: 'AR',
  zar: 'ZA',
  pln: 'PL',
  gbp: 'GB',
  cad: 'CA',
  aud: 'AU',
  nzd: 'NZ',
  thb: 'TH',
  vnd: 'VN',
  sgd: 'SG',
  hkd: 'HK',
  twd: 'TW',
  chf: 'CH',
  nok: 'NO',
  sek: 'SE',
  dkk: 'DK',
  czk: 'CZ',
  huf: 'HU',
  ron: 'RO',
  uah: 'UA',
  kzt: 'KZ',
  pkr: 'PK',
  bdt: 'BD',
  ngn: 'NG',
  cny: 'CN',
  rub: 'RU',
};
const CURRENCIES = new Set([...Object.keys(CURRENCY_COUNTRY), 'usd', 'eur']);

/** What a pack is counted in: 60 UC is not 60 NC, 60 Genesis Crystals is not 60 Chronal Nexus */
const UNITS = new Set([
  'uc',
  'nc',
  'diamonds',
  'crystals',
  'nexus',
  'coins',
  'gems',
  'robux',
  'vp',
  'cp',
  'points',
  'tokens',
  'shells',
  'credits',
  'cash',
  'gb',
  'tickets',
  'stars',
]);

/** Words that make a different edition: "Prime" is not "Prime Plus", a pack is not its weekly pack */
const VARIANTS = new Set([
  'plus',
  'premium',
  'elite',
  'deluxe',
  'ultimate',
  'super',
  'mega',
  'mini',
  'lite',
  'pro',
  'max',
  'double',
  'weekly',
  'monthly',
  'daily',
  'yearly',
  'annual',
  'season',
  'battle',
  'pass',
  'bundle',
  'upgrade',
  'silver',
  'bronze',
  'platinum',
  'vip',
]);

/** A word's entry in one of the lists below. Never an inherited one: "constructor" is a word in some names */
const lookup = (list: Record<string, string>, word: string) =>
  Object.hasOwn(list, word) ? list[word] : undefined;

/** Other ways providers write a currency, a brand or a region */
const ALIASES: Record<string, string> = {
  tl: 'try',
  rs: 'inr',
  rm: 'myr',
  itunes: 'apple',
  primeplus: 'prime plus',
  freefire: 'free fire',
  euro: 'eur',
  euros: 'eur',
  dollar: 'usd',
  dollars: 'usd',
};

// ── Regions ──────────────────────────────────────────────────────────────

/** Areas, as the dashboard names them (Providers.areas) */
const AREA_WORDS: Record<string, string> = {
  global: 'GLB',
  worldwide: 'GLB',
  ww: 'GLB',
  glb: 'GLB',
  international: 'GLB',
  row: 'ROW',
  europe: 'EU',
  eu: 'EU',
  cis: 'CIS',
  latam: 'LATAM',
  mena: 'MENA',
  sea: 'SEA',
  apac: 'APAC',
  asia: 'AS',
};

/** Country names in English, from the runtime's own list, plus the ways providers write some of them */
const COUNTRY_BY_NAME = (() => {
  const map = new Map<string, string>();
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // Retired codes the runtime still names: "DD" is "Germany", "FX" is "France", "UK" is "United Kingdom"
  const retired = new Set(['AN', 'BU', 'CS', 'DD', 'FX', 'NT', 'QU', 'SU', 'TP', 'UK', 'YD', 'YU', 'ZR']);
  for (const a of letters) {
    for (const b of letters) {
      const code = a + b;
      let name: string | undefined;
      try {
        name = names.of(code);
      } catch {
        continue;
      }
      if (!name || name === code || retired.has(code)) continue;
      if (!map.has(clean(name))) map.set(clean(name), code);
    }
  }
  const aliases: Record<string, string> = {
    usa: 'US',
    'united states': 'US',
    america: 'US',
    uk: 'GB',
    'united kingdom': 'GB',
    'great britain': 'GB',
    england: 'GB',
    uae: 'AE',
    emirates: 'AE',
    ksa: 'SA',
    saudi: 'SA',
    'saudi arabia': 'SA',
    turkey: 'TR',
    türkiye: 'TR',
    turkiye: 'TR',
    'hong kong': 'HK',
    hongkong: 'HK',
    korea: 'KR',
    'south korea': 'KR',
    russia: 'RU',
    vietnam: 'VN',
    'viet nam': 'VN',
    taiwan: 'TW',
    'czech republic': 'CZ',
    czechia: 'CZ',
    macau: 'MO',
    // Free Fire's Singapore + Malaysia server
    sgmy: 'MY/SG',
  };
  for (const [name, code] of Object.entries(aliases)) map.set(name, code);
  // Names that are also ordinary words in product names
  for (const word of ['jersey', 'chad', 'guernsey', 'man', 'island', 'georgia', 'jordan']) map.delete(word);
  return map;
})();

/**
 * Two-letter codes written in names ("Gift Card BE - Steam - Europe", "SG Direct Topup").
 * Left out: codes that are also common words or units in names (ID for "Player ID", NC for New State coins…).
 */
const CODE_STOPWORDS = new Set([
  'NC',
  'CD',
  'ID',
  'AI',
  'TV',
  'PS',
  'VR',
  'IO',
  'ME',
  'AM',
  'PM',
  'GO',
  'TO',
  'IS',
  'IT',
  'AS',
  'AT',
  'BY',
  'DO',
  'NO',
  'OR',
  'SO',
  'AD',
  'AG',
  'LA',
  'MS',
  'MD',
  'GG',
  'DJ',
  'EA',
  'CV',
  'BB',
  'GP',
  'MP',
  'SC',
  'HT',
  // "Racing Master NA" is North America, not Namibia
  'NA',
  // "Grand Theft Auto VI" is a sequel number, not the Virgin Islands
  'VI',
]);
const KNOWN_CODES = new Set([...COUNTRY_BY_NAME.values()].filter((code) => code.length === 2));

/** "KH/MY/PH/SG", "MY/SG": a few countries sold as one */
const CODE_LIST = /\b[A-Z]{2}(?:\/[A-Z]{2})+\b/;

/** "OUTSIDE EUROPE", "except US": a place that is excluded, not where it works */
const EXCLUDED_PLACE =
  /\b(?:(?:outside|except|excluding|not\s+for)\s+\p{L}+(?:\s+\p{L}+)?|captain\s+america|america\s+chavez|miss\s+america)\b/giu;

function countryInText(raw: string, allowShortCodes = true): string | null {
  if (!raw) return null;
  const text = raw.replace(EXCLUDED_PLACE, ' ');
  const list = text.match(CODE_LIST);
  // "SG/MY" and "MY/SG" are one market
  if (list && allowShortCodes) return list[0].split('/').sort().join('/');

  // Country names, longest first ("saudi arabia" before "arabia")
  const tokens = clean(text).split(/\s+/).filter(Boolean);
  for (let size = 3; size >= 1; size--) {
    for (let i = 0; i + size <= tokens.length; i++) {
      const code = COUNTRY_BY_NAME.get(tokens.slice(i, i + size).join(' '));
      if (code) return code;
    }
  }
  if (!allowShortCodes) return null;

  // Upper-case country codes, unless the whole name shouts ("FIRST PURCHASE PACK")
  const letters = text.replace(/[^A-Za-z]/g, '');
  const shouting = letters.length > 6 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.7;
  if (!shouting) {
    for (const code of text.match(/\b[A-Z]{2}\b/g) ?? []) {
      if (KNOWN_CODES.has(code) && !CODE_STOPWORDS.has(code)) return code;
    }
  }
  return null;
}

/** Compare supplier-labelled regions without treating currency or a bare game name as compatibility evidence. */
export function g2bulkComparisonRegion(name: string, family: string | null, sku?: string): string {
  // The Wuthering Waves API lists America, Europe, Asia, SEA and TW/HK/MO servers.
  if (sku?.startsWith('wuwa:') && gameWordsOf(family) === 'wuthering waves') return 'GLB';
  // G2Bulk publishes this particular variant as “Valorant SG”.
  if (family?.trim().toLowerCase() === 'valorant sg') return 'SG';
  // Short codes are trusted only in the category or game title ("Roblox US Giftcards", "Freefire SG"):
  // item names are full of upper-case abbreviations.
  const marketOf = (raw: string, shortCodes: boolean) => {
    const label = raw.replace(EXCLUDED_PLACE, ' ');
    const country = countryInText(label, shortCodes);
    if (country) return country;
    const market = label
      .match(/\b(global|worldwide|middle east|mena|europe|euro area|eurozone|eu|latam|cis)\b/i)?.[0]
      ?.toLowerCase();
    if (market === 'middle east') return 'MENA';
    if (market === 'euro area' || market === 'eurozone') return 'EU';
    return (market && AREA_WORDS[market]) || null;
  };
  const itemMarket = marketOf(name, false);
  const familyMarket = marketOf(family ?? '', true);
  if (itemMarket && familyMarket && itemMarket !== familyMarket) return 'UNKNOWN';
  return itemMarket ?? familyMarket ?? 'UNKNOWN';
}

function areaInText(text: string): string | null {
  for (const w of words(text.replace(EXCLUDED_PLACE, ' '))) {
    const area = lookup(AREA_WORDS, w);
    if (area) return area;
  }
  return null;
}

/** Stored codes that mean "anywhere", or areas too vague to trust (GamesDrop files most cards under ASIA or OTH) */
const VAGUE_CODES = new Set(['GLB', 'GLOBAL', 'WW', 'WORLDWIDE', 'OTH', 'INT', 'ASIA', 'AS', 'ROW']);

/**
 * Where an item can really be used. In order: a country in its name or game/brand, its currency's
 * country, a stored country, an area in its name, a stored area, the provider's own region name;
 * otherwise anywhere (GLB).
 */
export function regionOf(item: {
  name: string;
  family?: string | null;
  regionCode?: string | null;
  regionName?: string | null;
}): string {
  const fromText = countryInText(item.name) ?? countryInText(item.family ?? '');
  if (fromText) return fromText;

  const currency = [...words(item.name), ...words(item.family ?? '')].find((w) =>
    lookup(CURRENCY_COUNTRY, w),
  );
  if (currency) return lookup(CURRENCY_COUNTRY, currency)!;

  const stored = item.regionCode?.toUpperCase() ?? null;
  if (
    stored &&
    /^[A-Z]{2}$/.test(stored) &&
    !VAGUE_CODES.has(stored) &&
    !CODE_STOPWORDS.has(stored) &&
    KNOWN_CODES.has(stored)
  )
    return stored;

  const area = areaInText(item.name) ?? areaInText(item.family ?? '');
  if (area && area !== 'AS') return area;
  if (stored && !VAGUE_CODES.has(stored) && !CODE_STOPWORDS.has(stored)) return stored;

  const named = item.regionName?.trim();
  if (named && !/^(manual|global|worldwide)$/i.test(named)) {
    const fromName = countryInText(named) ?? areaInText(named);
    if (fromName) return fromName;
  }
  if (area) return area;
  return 'GLB';
}

// ── Words ────────────────────────────────────────────────────────────────

/** Lower case, currency signs as words ("$20" → "20 usd"), "300 + 25" summed to "325", punctuation as spaces */
function clean(text: string) {
  let s = text.toLowerCase();
  for (const [sign, code] of Object.entries(CURRENCY_SIGNS)) {
    s = s.replaceAll(new RegExp(`\\${sign}\\s*(\\d[\\d.,]*)`, 'g'), `$1 ${code}`);
  }
  // "1,000" → "1000"; a comma between words stays a separator
  s = s.replace(/(\d),(?=\d{3}\b)/g, '$1');
  s = s.replace(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/g, (_, a: string, b: string) =>
    String(Number(a) + Number(b)),
  );
  // Numbers glued to units: "60uc" → "60 uc", "1month" → "1 month"
  s = s.replace(/(\d)([a-z])/g, '$1 $2');
  return s
    .replace(/[^\p{L}\p{N}.]+/gu, ' ')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
    .trim();
}

function words(text: string) {
  return clean(text)
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => (lookup(ALIASES, w) ?? w).split(' '));
}

const isNumber = (word: string) => /^\d+(\.\d+)?$/.test(word);
const normNumber = (word: string) => String(Number(word));

/** Words that only say where: country names, codes and areas */
function isPlaceWord(w: string) {
  if (UNITS.has(w)) return false;
  return (
    COUNTRY_BY_NAME.has(w) ||
    Object.hasOwn(AREA_WORDS, w) ||
    (w.length === 2 && KNOWN_CODES.has(w.toUpperCase()))
  );
}

/**
 * Every word a search can hit: the cleaned words, plus the numbers as written
 * ("300 + 25 UC" answers "325", "300" and "25")
 */
export function searchTokensOf(text: string) {
  const raw = text.replace(/(\d),(?=\d{3}\b)/g, '$1').match(/\d+(?:\.\d+)?/g) ?? [];
  return new Set([...words(text), ...raw.map(normNumber)]);
}

/** A search as words, cleaned the same way as names ("$20" → "20", "usd") */
export const searchWordsOf = (search: string) => words(search).map((w) => (isNumber(w) ? normNumber(w) : w));

/** The words that say what a name is: no numbers, delivery words or places */
function meaningWords(text: string) {
  return words(text).filter((w) => !isNumber(w) && !NOISE.has(w) && !isPlaceWord(w));
}

/** The numbers of a name, sorted: "60", "1 30" (1 month, 30 days) */
export function numbersOf(name: string) {
  return words(name).filter(isNumber).map(normNumber).sort().join(' ');
}

/** The game or brand as words ("Free Fire - Direct Topup Bangladesh" → "free fire") */
export function gameWordsOf(family: string | null | undefined) {
  if (!family) return '';
  return meaningWords(family.replace(/\(.*?\)/g, ' '))
    .filter((w) => !CURRENCIES.has(w) && !UNITS.has(w))
    .join(' ');
}

// ── Packs ────────────────────────────────────────────────────────────────

export type PackKey = {
  /** Only packs with the same bucket can match: kind, region and numbers */
  bucket: string;
  region: string;
  numbers: string;
  /** The game/brand's words: "free fire", "steam" */
  game: string[];
  /** What the name says: "level package", "uc", "steam wallet sar" */
  words: string[];
};

/** One word for singular and plural, so "60 Lunite" and "60 Lunites" are one pack ("plus" and "pass" stay) */
function stem(w: string) {
  if (w.length <= 3) return w;
  if (/(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2); // passes, boxes
  return /[^su]s$/.test(w) && !/is$/.test(w) ? w.slice(0, -1) : w;
}
const UNIT_STEMS = new Set([...UNITS].map(stem));
const CURRENCY_STEMS = new Set([...CURRENCIES].map(stem));
const VARIANT_STEMS = new Set([...VARIANTS].map(stem));

export function packKeyOf(item: {
  kind: string;
  name: string;
  family?: string | null;
  region: string;
}): PackKey {
  const numbers = numbersOf(item.name);
  return {
    bucket: `${item.kind}|${item.region}|${numbers}`,
    region: item.region,
    numbers,
    // Its currency word may be wrong ("PlayStation Network Card USD" for a BRL card): gameWordsOf drops it
    game: [...new Set(gameWordsOf(item.family).split(' ').filter(Boolean).map(stem))],
    words: [...new Set(meaningWords(item.name).map(stem))],
  };
}

/** A pack's own words: its name without the game's words */
const ownWords = (key: PackKey) => key.words.filter((w) => !key.game.includes(w));

/** How much two word lists overlap, 0 to 1. Two empty lists are the same. */
function overlap(a: string[], b: string[]) {
  if (a.length === 0 && b.length === 0) return 1;
  const setB = new Set(b);
  const shared = a.filter((w) => setB.has(w)).length;
  return shared / new Set([...a, ...b]).size;
}

/** Words many brands share: "EA Play" and "Google Play" are not one brand, nor "Steam Wallet" and "Apple Wallet" */
const GENERIC_BRAND_WORDS = new Set([
  'play',
  'store',
  'wallet',
  'game',
  'pass',
  'online',
  'live',
  'cash',
  'shop',
  'pay',
  'point',
]);

/** Two games or brands are the same when they share a distinctive word, or are only generic words and equal */
export function sameBrand(a: string[], b: string[]) {
  const own = (list: string[]) => list.filter((w) => !GENERIC_BRAND_WORDS.has(w));
  const [x, y] = [own(a), own(b)];
  if (x.length && y.length) return x.some((w) => y.includes(w));
  return [...a].sort().join(' ') === [...b].sort().join(' ');
}

/** Both sides name some of these, and none in common: not the same pack */
function clash(a: Set<string>, b: Set<string>, kind: Set<string>) {
  const inA = [...a].filter((w) => kind.has(w));
  const inB = [...b].filter((w) => kind.has(w));
  return inA.length > 0 && inB.length > 0 && !inA.some((w) => b.has(w));
}

/**
 * How alike two packs of one bucket are, 0 to 1; null when they can't be the same pack.
 * The game is checked apart from the pack's own words, so "Freefire ID 12 Diamonds" (GamesDrop)
 * and "12 Diamonds (Indonesia)" (FoxReload, game "Free Fire") compare on "diamonds" alone.
 */
export function packScore(a: PackKey, b: PackKey): number | null {
  // Different games: PUBG's 60 UC is not Free Fire's 60 Diamonds
  if (a.game.length > 0 && b.game.length > 0 && !sameBrand(a.game, b.game)) return null;

  const games = new Set([...a.game, ...b.game]);
  let own = [a.words.filter((w) => !games.has(w)), b.words.filter((w) => !games.has(w))];
  const [setA, setB] = own.map((list) => new Set(list)) as [Set<string>, Set<string>];

  // 20 MYR is not 20 SAR; 60 UC is not 60 NC
  if (clash(setA, setB, CURRENCY_STEMS) || clash(setA, setB, UNIT_STEMS)) return null;
  // A variant word on one side only: another edition ("Prime" vs "Prime Plus")
  if ([...setA, ...setB].some((w) => VARIANT_STEMS.has(w) && setA.has(w) !== setB.has(w))) return null;

  // Only the game and the number ("Wuthering Waves 60") is the game's one pack of that number ("60 Lunite").
  // The game must be known on both sides; groupItems keeps it apart when the number has more than one pack
  if (a.game.length > 0 && b.game.length > 0 && Math.min(setA.size, setB.size) === 0) {
    return Math.max(setA.size, setB.size) === 1 ? 0.3 : null;
  }

  // A unit or currency named on one side only says nothing ("Level 6" vs "Level 6 Diamonds")
  for (const kind of [UNIT_STEMS, CURRENCY_STEMS]) {
    const both = [...setA].some((w) => kind.has(w)) && [...setB].some((w) => kind.has(w));
    if (!both) own = own.map((list) => list.filter((w) => !kind.has(w)));
  }
  const [x, y] = own as [string[], string[]];

  const score = overlap(x, y);
  if (score >= 0.5) return score;
  // One name is the other plus a word: "pack" vs "starter pack"; never "diamonds" vs "level package diamonds"
  const [small, big] = x.length <= y.length ? [x, y] : [y, x];
  if (small.length > 0 && big.length - small.length <= 1 && small.every((w) => big.includes(w))) return 0.5;
  return null;
}

/**
 * Splits items into packs. Order is kept: a pack appears where its first item was,
 * and items keep their order inside a pack. An item joins the pack it fits best.
 */
export function groupItems<T>(items: T[], keyOf: (item: T) => PackKey): { key: PackKey; items: T[] }[] {
  const groups: { key: PackKey; items: T[] }[] = [];
  const byBucket = new Map<string, typeof groups>();

  for (const item of items) {
    const key = keyOf(item);
    const bucket = byBucket.get(key.bucket) ?? [];
    let best: (typeof groups)[number] | null = null;
    let bestScore = -1;
    let fits = 0;
    for (const g of bucket) {
      const score = packScore(g.key, key);
      if (score === null) continue;
      fits += 1;
      if (score > bestScore) {
        best = g;
        bestScore = score;
      }
    }
    // A bare "Game 60" that fits two packs of that number ("60 Lunite", "60 Astrite") can't tell which
    if (best && ownWords(key).length === 0 && fits > 1) best = null;
    if (best) {
      best.items.push(item);
      // The pack now knows the game, if this item named it
      if (best.key.game.length === 0) best.key = { ...best.key, game: key.game };
      // …and what it is, if it started from a bare "Game 60": a later "60 Astrite" then stays apart
      if (ownWords(best.key).length === 0 && ownWords(key).length > 0)
        best.key = { ...best.key, words: key.words };
      continue;
    }
    const created = { key, items: [item] };
    bucket.push(created);
    byBucket.set(key.bucket, bucket);
    groups.push(created);
  }
  return groups;
}

/**
 * Show a region-unconfirmed offer (top-up or gift card) beside its one counterpart with a confirmed region,
 * without assigning it that region: the offer keeps region UNKNOWN, so it is flagged and never counted as a
 * confirmed price. It must match like any pack (same kind and numbers, a shared game or brand, no unit,
 * currency or edition clash). A match with more than one confirmed pack is ambiguous and stays apart.
 */
export function attachUnconfirmed<T>(
  groups: { key: PackKey; items: T[] }[],
  isCandidate: (item: T) => boolean,
) {
  const shapeOf = (key: PackKey) => `${key.bucket.split('|')[0]}|${key.numbers}`;
  const known = new Map<string, typeof groups>();
  for (const group of groups) {
    if (group.key.region === 'UNKNOWN' || !group.key.game.length) continue;
    const shape = shapeOf(group.key);
    known.set(shape, [...(known.get(shape) ?? []), group]);
  }
  const attached = new Set<(typeof groups)[number]>();
  for (const group of groups) {
    if (group.key.region !== 'UNKNOWN' || !group.key.game.length || !group.items.every(isCandidate)) continue;
    const matches = (known.get(shapeOf(group.key)) ?? []).filter(
      ({ key }) => packScore(key, group.key) !== null,
    );
    if (matches.length !== 1) continue;
    matches[0]!.items.push(...group.items);
    attached.add(group);
  }
  return groups.filter((group) => !attached.has(group));
}

/**
 * A search as a test on item texts. Words match whole, so "steam" never finds "Steampunk". The last word may
 * be a prefix while it is being typed ("pub"), but only when no candidate has it as a whole word.
 */
export function searchMatcher(search: string, texts: string[]) {
  const wanted = searchWordsOf(search);
  const tokens = new Map(texts.map((text) => [text, searchTokensOf(text)]));
  const last = wanted.at(-1);
  const prefixLast =
    last !== undefined &&
    // A lone "ml" must not find "Html5"; after a whole word ("marvel ri") two letters are enough
    (wanted.length > 1 ? /^[^\d]{2,}$/ : /^[^\d]{3,}$/).test(last) &&
    ![...tokens.values()].some((t) => t.has(last));
  return (text: string) => {
    const own = tokens.get(text) ?? searchTokensOf(text);
    return wanted.every(
      (word, i) =>
        own.has(word) ||
        (prefixLast && i === wanted.length - 1 && [...own].some((token) => token.startsWith(word))),
    );
  };
}
