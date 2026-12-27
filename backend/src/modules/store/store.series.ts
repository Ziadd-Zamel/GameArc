/**
 * Game series, found by the start of a game's English name. Steam's own list mixes them with publishers ("WB Games")
 * and misses some (The Witcher), so the names are ours. A series shows once two of its games are on the store.
 */
export type Series = { slug: string; nameEn: string; nameAr: string; match: RegExp };

const SERIES: Series[] = (
  [
    ['assassins-creed', "Assassin's Creed", 'أساسنز كريد', /^assassin's creed/],
    ['spider-man', 'Spider-Man', 'سبايدر مان', /^(marvel's )?spider-man/],
    ['god-of-war', 'God of War', 'جود أوف وور', /^god of war/],
    ['resident-evil', 'Resident Evil', 'ريزدنت إيفل', /^resident evil/],
    ['call-of-duty', 'Call of Duty', 'كول أوف ديوتي', /^call of duty/],
    ['battlefield', 'Battlefield', 'باتلفيلد', /^battlefield/],
    ['ea-sports-fc', 'EA SPORTS FC', 'إي إيه سبورتس FC', /^(ea sports fc|fifa) /],
    ['forza', 'Forza', 'فورزا', /^forza/],
    ['need-for-speed', 'Need for Speed', 'نيد فور سبيد', /^need for speed/],
    ['f1', 'F1', 'فورمولا 1', /^f1 /],
    ['grand-theft-auto', 'Grand Theft Auto', 'جراند ثفت أوتو', /^grand theft auto/],
    ['red-dead', 'Red Dead', 'ريد ديد', /^red dead/],
    ['mafia', 'Mafia', 'مافيا', /^mafia/],
    ['the-witcher', 'The Witcher', 'ذا ويتشر', /^the witcher/],
    ['dark-souls', 'Dark Souls', 'دارك سولز', /^dark souls/],
    ['elden-ring', 'Elden Ring', 'إلدن رينج', /^elden ring/],
    ['the-elder-scrolls', 'The Elder Scrolls', 'ذا إلدر سكرولز', /^the elder scrolls/],
    ['fallout', 'Fallout', 'فولاوت', /^fallout/],
    ['the-last-of-us', 'The Last of Us', 'ذا لاست أوف أس', /^the last of us/],
    ['horizon', 'Horizon', 'هورايزن', /^horizon (zero|forbidden)/],
    ['the-forest', 'The Forest', 'ذا فورست', /^(the forest|sons of the forest)/],
    ['far-cry', 'Far Cry', 'فار كراي', /^far cry/],
    ['watch-dogs', 'Watch Dogs', 'واتش دوجز', /^watch_?\s?dogs/],
    ['tom-clancys', "Tom Clancy's", 'توم كلانسي', /^tom clancy's/],
    ['tomb-raider', 'Tomb Raider', 'تومب رايدر', /tomb raider/],
    ['hitman', 'Hitman', 'هيتمان', /^hitman/],
    ['batman-arkham', 'Batman: Arkham', 'باتمان أركام', /^batman: arkham/],
    ['metro', 'Metro', 'مترو', /^metro (2033|exodus|last light)/],
    ['mortal-kombat', 'Mortal Kombat', 'مورتال كومبات', /^mortal kombat/],
    ['tekken', 'TEKKEN', 'تيكن', /^tekken/],
    ['street-fighter', 'Street Fighter', 'ستريت فايتر', /^street fighter/],
    ['dragon-ball', 'Dragon Ball', 'دراغون بول', /^dragon ball/],
    ['naruto', 'Naruto', 'ناروتو', /^naruto/],
    ['nba-2k', 'NBA 2K', 'إن بي إيه 2K', /^nba 2k/],
    ['wwe-2k', 'WWE 2K', 'دبليو دبليو إي 2K', /^wwe 2k/],
    ['football-manager', 'Football Manager', 'فوتبول مانجر', /^football manager/],
    ['final-fantasy', 'Final Fantasy', 'فاينل فانتسي', /^final fantasy/],
    ['persona', 'Persona', 'بيرسونا', /^persona/],
    ['monster-hunter', 'Monster Hunter', 'مونستر هنتر', /^monster hunter/],
    ['devil-may-cry', 'Devil May Cry', 'ديفل ماي كراي', /^devil may cry/],
    ['silent-hill', 'Silent Hill', 'سايلنت هيل', /^silent hill/],
    ['dying-light', 'Dying Light', 'داينج لايت', /^dying light/],
    ['dead-island', 'Dead Island', 'ديد آيلاند', /^dead island/],
    ['borderlands', 'Borderlands', 'بوردرلاندز', /^borderlands/],
    ['bioshock', 'BioShock', 'بايوشوك', /^bioshock/],
    ['doom', 'DOOM', 'دووم', /^doom/],
    ['mass-effect', 'Mass Effect', 'ماس إفكت', /^mass effect/],
    ['star-wars', 'Star Wars', 'ستار وورز', /^star wars/],
    ['lego', 'LEGO', 'ليجو', /^lego /],
    ['sniper-elite', 'Sniper Elite', 'سنايبر إيليت', /^sniper elite/],
    ['hollow-knight', 'Hollow Knight', 'هولو نايت', /^hollow knight/],
    ['little-nightmares', 'Little Nightmares', 'ليتل نايتميرز', /^little nightmares/],
    ['outlast', 'Outlast', 'أوتلاست', /outlast/],
    ['left-4-dead', 'Left 4 Dead', 'ليفت فور ديد', /^left 4 dead/],
    ['civilization', 'Civilization', 'سيفيليزيشن', /civilization/],
    ['age-of-empires', 'Age of Empires', 'إيدج أوف إمبايرز', /^age of empires/],
    ['total-war', 'Total War', 'توتال وور', /^total war/],
    ['kingdom-come', 'Kingdom Come: Deliverance', 'كينجدم كم', /^kingdom come/],
  ] satisfies [string, string, string, RegExp][]
).map(([slug, nameEn, nameAr, match]) => ({ slug, nameEn, nameAr, match }));

/** Fewer games than this is not a series on the store */
const MIN_GAMES = 2;

/** The series with enough games, each with its games in the order given */
export function seriesOf<T extends { nameEn: string }>(games: T[]): (Series & { games: T[] })[] {
  const named = games.map((game) => ({ game, name: game.nameEn.toLowerCase().replace(/[’‘]/g, "'") }));
  return SERIES.map((s) => ({
    ...s,
    games: named.filter(({ name }) => s.match.test(name)).map(({ game }) => game),
  })).filter((s) => s.games.length >= MIN_GAMES);
}
