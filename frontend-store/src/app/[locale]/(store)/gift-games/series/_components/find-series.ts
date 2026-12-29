/** One form of the Arabic letters people swap (أساسن / اساسن, ليغو / ليجو), no case, marks or punctuation */
const fold = (text: string) =>
  text
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/[غقگچ]/g, "ج")
    .replace(/پ/g, "ب")
    .replace(/ڤ/g, "ف")
    .normalize("NFD")
    .replace(/['’‘ـ]|\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Arabic names are spelled with or without their long vowels: only the other letters count */
const bones = (text: string) => (/[؀-ۿ]/.test(text) ? text.replace(/[ اويء]/g, "") : "");
const initials = (text: string) =>
  text
    .split(" ")
    .map((word) => word[0])
    .join("");

/** The series a search finds, by the name shown or the English one (its address): exact words first, then a looser way */
export function findSeries(series: StoreGameSeries[], search: string) {
  const query = fold(search);
  if (!query) return series;
  const words = query.split(" ");
  const joined = words.join("");
  const loose = bones(query);
  const ways: ((names: string[]) => boolean)[] = [
    (names) => words.every((word) => names.some((name) => name.includes(word))),
    (names) => names.some((name) => name.replaceAll(" ", "").includes(joined)),
    (names) => joined.length >= 2 && names.some((name) => initials(name).startsWith(joined)),
    (names) => loose.length >= 3 && names.some((name) => bones(name).includes(loose)),
  ];
  for (const way of ways) {
    const found = series.filter((s) => way([fold(s.name), fold(s.slug)]));
    if (found.length) return found;
  }
  return [];
}
