type Tag = { labelEn: string; labelAr: string };

/** "Steam gift", then what the game is about; the products form takes a few more */
const MAX_TAGS = 10;

export const GIFT: Tag = { labelEn: 'Steam gift', labelAr: 'هدية Steam' };

/**
 * Steam's tag numbers → our words, the same ones on every game so games can be filtered and matched by them. Steam
 * has no Arabic names for them. A tag that is not here (adult content, opinions, camera angles) is left out.
 */
const WORDS: [ids: number[], en: string, ar: string][] = [
  [[1695], 'Open world', 'عالم مفتوح'],
  [[1742], 'Story', 'قصة'],
  [[19], 'Action', 'أكشن'],
  [[21], 'Adventure', 'مغامرة'],
  [[122, 4231, 4474], 'RPG', 'تقمص أدوار'],
  [[1774, 1663, 3814], 'Shooter', 'تصويب'],
  [[1667], 'Horror', 'رعب'],
  [[1662], 'Survival', 'بقاء'],
  [[1743], 'Fighting', 'قتال'],
  [[1646], 'Hack and slash', 'قتال بالأسلحة'],
  [[29482], 'Souls-like', 'سولز لايك'],
  [[4026], 'Hard', 'صعبة'],
  [[699], 'Racing', 'سباقات'],
  [[1644], 'Driving', 'قيادة'],
  [[701], 'Sports', 'رياضة'],
  [[1254546], 'Football', 'كرة قدم'],
  [[1746], 'Basketball', 'كرة سلة'],
  [[599], 'Simulation', 'محاكاة'],
  [[9, 1676], 'Strategy', 'استراتيجية'],
  [[1677, 1741, 4325], 'Turn-based', 'بالأدوار'],
  [[1708], 'Tactical', 'تكتيك'],
  [[1687], 'Stealth', 'تسلل'],
  [[1664], 'Puzzle', 'ألغاز'],
  [[1625, 5395, 5537], 'Platformer', 'منصات'],
  [[3810], 'Sandbox', 'لعب حر'],
  [[1643, 4328], 'Building', 'بناء'],
  [[1702], 'Crafting', 'تصنيع'],
  [[12472], 'Management', 'إدارة'],
  [[1716, 3959], 'Roguelike', 'روغ لايك'],
  [[1659], 'Zombies', 'زومبي'],
  [[1678, 4168], 'War', 'حروب'],
  [[3942], 'Sci-fi', 'خيال علمي'],
  [[4115], 'Cyberpunk', 'سايبربانك'],
  [[1755], 'Space', 'فضاء'],
  [[1684, 4604], 'Fantasy', 'فانتازيا'],
  [[4057], 'Magic', 'سحر'],
  [[16094], 'Mythology', 'أساطير'],
  [[4172], 'Medieval', 'عصور وسطى'],
  [[1647], 'Western', 'الغرب الأمريكي'],
  [[3835], 'Post-apocalyptic', 'ما بعد الكارثة'],
  [[1671], 'Superheroes', 'أبطال خارقون'],
  [[4085], 'Anime', 'أنمي'],
  [[1654, 97376], 'Relaxing', 'هادئة'],
  [[4136, 1719], 'Funny', 'مضحكة'],
  [[1685, 3841, 3843, 4508], 'Co-op', 'لعب تعاوني'],
  [[10816], 'Split screen', 'شاشة مقسومة'],
  [[3859], 'Multiplayer', 'لعب جماعي'],
  [[1775], 'Players vs players', 'لاعبون ضد لاعبين'],
  [[4182], 'Single player', 'لاعب واحد'],
];
const BY_ID = new Map(
  WORDS.flatMap(([ids, labelEn, labelAr]) => ids.map((id) => [id, { labelEn, labelAr }])),
);

/** The tags written by hand first, then Steam's, the ones players chose the most first; each once */
export function gameTags(written: Tag[] = [], steamTagIds: number[] = []): Tag[] {
  const steam = steamTagIds.flatMap((id) => BY_ID.get(id) ?? []);
  const each = new Map([GIFT, ...written, ...steam].map((tag) => [tag.labelEn, tag]));
  return [...each.values()].slice(0, MAX_TAGS);
}
