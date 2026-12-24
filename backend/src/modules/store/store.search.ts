/** What a product is found by */
export type SearchEntry = {
  id: string;
  names: string[];
  category: string[];
  /** Its tags, package groups and what its packages are called (شدات, Robux): found by the start of a word */
  extras?: string[];
};

const ARABIC_LETTERS: Record<string, string> = {
  أ: 'ا',
  إ: 'ا',
  آ: 'ا',
  ٱ: 'ا',
  ى: 'ي',
  ئ: 'ي',
  ؤ: 'و',
  ة: 'ه',
  گ: 'ج',
  چ: 'ج',
  پ: 'ب',
  ڤ: 'ف',
};

/** Text as shoppers type it: no case, accents, Arabic marks or punctuation, one form of each Arabic letter */
const fold = (text: string) =>
  text
    .toLowerCase()
    .replace(/[أإآٱىئؤةگچپڤ]/g, (c) => ARABIC_LETTERS[c]!)
    .normalize('NFD')
    .replace(/[\p{M}ـ]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** What shoppers call things, in the words the catalogue uses (tried when their own word finds nothing) */
const SAME_WORD: Record<string, string> = {
  فيفا: 'fc',
  fifa: 'fc',
  سوني: 'playstation',
  sony: 'playstation',
  كود: 'بطاقات',
  اكواد: 'بطاقات',
  كارت: 'بطاقات',
  كروت: 'بطاقات',
  code: 'gift',
  codes: 'gift',
};

/** The word without its "ال" (الجواهر → جواهر) */
const bare = (word: string) => word.replace(/^ال(?=.{3})/, '');

const compact = (text: string) => text.replaceAll(' ', '');
/** Foreign names are spelled with or without their long vowels (ببجي, بابجي): only the other letters count */
const skeleton = (text: string) => (/[؀-ۿ]/.test(text) ? compact(text).replace(/[اويء]/g, '') : '');
/** Does the name, from the start of any of its words, begin with this when written the same way? */
const startsAtWord = (name: string, write: (text: string) => string, wanted: string) => {
  const words = name.split(' ');
  return words.some((_, i) => write(words.slice(i).join(' ')).startsWith(wanted));
};
const initials = (text: string) =>
  text
    .split(' ')
    .map((w) => w[0])
    .join('');

/**
 * The ids of the products a search finds. Exact words first; only when none match, a looser way is tried: the
 * catalogue's word for the same thing, joined words (play station), initials (mlbb), another Arabic spelling, then the products with most of the words.
 */
export function searchProducts(entries: SearchEntry[], search: string): string[] {
  const query = fold(search);
  if (!query) return [];
  const words = query.split(' ');
  const joined = compact(query);
  const bones = skeleton(query);

  const items = entries.map((e) => {
    const names = e.names.map(fold);
    const extras = [...new Set((e.extras ?? []).flatMap((x) => fold(x).split(' ')).map(bare))];
    return { id: e.id, names, extras, text: [...names, ...e.category.map(fold)].join(' | ') };
  });
  const like = (names: string[], word: string) => {
    const w = skeleton(word);
    return names.some((n) => n.includes(word) || (w.length >= 3 && startsAtWord(n, skeleton, w)));
  };
  const has = ({ text, extras }: (typeof items)[number], word: string) =>
    text.includes(word) || extras.some((x) => x.startsWith(word));
  const matched = items.map(({ names }) => words.filter((w) => w.length >= 3 && like(names, w)).length);
  const most = Math.max(0, ...matched);

  const ways: ((item: (typeof items)[number], i: number) => boolean)[] = [
    (item) => words.every((w) => has(item, w)),
    (item) => words.every((w) => has(item, w) || has(item, bare(w))),
    (item) => words.every((w) => has(item, SAME_WORD[w] ?? SAME_WORD[bare(w)] ?? w)),
    ({ names }) => joined.length >= 3 && names.some((n) => startsAtWord(n, compact, joined)),
    ({ names }) => joined.length >= 2 && names.some((n) => initials(n).startsWith(joined)),
    ({ names }) => bones.length >= 3 && names.some((n) => startsAtWord(n, skeleton, bones)),
    (_item, i) => most > 0 && matched[i] === most,
  ];
  for (const way of ways) {
    const found = items.filter(way);
    if (found.length > 0) return found.map((f) => f.id);
  }
  return [];
}
