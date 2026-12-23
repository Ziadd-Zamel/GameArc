import { describe, expect, it } from 'vitest';
import { searchProducts } from '../src/modules/store/store.search';

const product = (id: string, ar: string, en: string, category = ['Games', 'ألعاب']) => ({
  id,
  names: [en, ar, id],
  category,
});
const cards = ['Gift cards', 'بطاقات الهدايا'];
const shop = [
  product('pubg-mobile', 'ببجي موبايل', 'PUBG Mobile'),
  product('pubg-new-state', 'ببجي نيو ستيت', 'PUBG: New State'),
  product('free-fire', 'فري فاير', 'Free Fire'),
  product('genshin-impact', 'جينشن إمباكت', 'Genshin Impact'),
  product('mobile-legends-bang-bang', 'موبايل ليجندز', 'Mobile Legends: Bang Bang'),
  product('solo-leveling-arise', 'سولو ليفلينج: أرايز', 'Solo Leveling: Arise'),
  product('league-of-legends', 'ليج أوف ليجندز', 'League of Legends'),
  product('call-of-duty-mobile', 'كول أوف ديوتي موبايل', 'Call of Duty: Mobile'),
  product('playstation-store', 'بطاقات بلايستيشن', 'PlayStation Store', cards),
  product('apple-gift-card', 'بطاقات آبل (آيتونز)', 'Apple Gift Card', cards),
  product('steam-wallet', 'بطاقات ستيم', 'Steam Wallet', cards),
];

describe('store search', () => {
  it.each([
    ['ببجي', ['pubg-mobile', 'pubg-new-state']],
    ['بابجي', ['pubg-mobile', 'pubg-new-state']],
    ['موبايل ببجي', ['pubg-mobile']],
    ['شدات ببجي', ['pubg-mobile', 'pubg-new-state']],
    ['PUBG  mobile', ['pubg-mobile']],
    ['فرى فاير', ['free-fire']],
    ['شحن فري فاير', ['free-fire']],
    ['free fire diamonds', ['free-fire']],
    ['جينشين', ['genshin-impact']],
    ['ايتونز', ['apple-gift-card']],
    ['أيتونز', ['apple-gift-card']],
    ['ابل', ['apple-gift-card']],
    ['بلاستيشن', ['playstation-store']],
    ['بلاي ستيشن', ['playstation-store']],
    ['play station', ['playstation-store']],
    ['mlbb', ['mobile-legends-bang-bang']],
    ['lol', ['league-of-legends']],
    ['cod', ['call-of-duty-mobile']],
    ['بطاقات الهدايا', ['playstation-store', 'apple-gift-card', 'steam-wallet']],
    ['xyzzy', []],
    ['زعمق', []],
    ['!!', []],
    ['%', []],
  ])('finds %s', (search, ids) => {
    expect(searchProducts(shop, search)).toEqual(ids);
  });
});
