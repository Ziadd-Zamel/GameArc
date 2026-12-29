import type { SteamGame } from '../providers/adapters/galaxylink-steam';
import type { GameInfo, Mode, Requirement } from './steam-games.facts';
import { gameTags } from './steam-games.tags';

/** What is written by hand for one game; everything else on its page is the same for every Steam game */
export type ReadyGame = {
  appId: number;
  nameEn: string;
  nameAr: string;
  /** One line under the name */
  descriptionEn: string;
  descriptionAr: string;
  /** About the game: paragraphs, "•" lines */
  contentEn: string;
  contentAr: string;
  /** What the game is known for, before Steam's own tags; "Steam gift" is always first */
  tags: { labelEn: string; labelAr: string }[];
  /** The Steam packages to sell when staff don't choose: the full game's, not its add-ons. Left out: all */
  editions?: number[];
  /** Another account the game asks for the first time it opens, as Steam's page says */
  account?: { en: string; ar: string };
};

const STEPS = [
  {
    textEn: 'In Steam, open Friends, then Add a Friend, and copy your Quick Invite link.',
    textAr: 'في Steam افتح الأصدقاء ثم إضافة صديق، وانسخ رابط الدعوة السريعة.',
  },
  {
    textEn: 'Choose the edition here, paste the link and pay.',
    textAr: 'اختر النسخة هنا، الصق الرابط وادفع.',
  },
  {
    textEn: 'We add you as a friend with your link and send the game as a gift.',
    textAr: 'نضيفك كصديق عن طريق رابطك ونرسل لك اللعبة هدية.',
  },
  {
    textEn: 'Open Steam and accept the gift into your library. The game is yours.',
    textAr: 'افتح Steam واقبل الهدية في مكتبتك. اللعبة أصبحت ملكك.',
  },
];

const TERMS_EN = `• The game is sent as a Steam gift to the account of the invite link you give us.
• Choose the country of your Steam account when you order. Check it in Steam: Account details, Country.
• Check that you don't already own the game: Steam does not add it twice to one account.
• Accept the gift in Steam as soon as it arrives. Steam returns a gift that is not accepted within 30 days.
• After you accept the gift the order cannot be cancelled or refunded.
• If we cannot send the game, we give your money back.`;
const TERMS_AR = `• تُرسل اللعبة هدية على Steam إلى حساب رابط الدعوة الذي تعطيه لنا.
• اختر دولة حساب Steam الخاص بك عند الطلب. راجعها في Steam: تفاصيل الحساب، الدولة.
• تأكد أنك لا تملك اللعبة بالفعل: لا يضيف Steam نفس اللعبة مرتين إلى حساب واحد.
• اقبل الهدية في Steam فور وصولها. يعيد Steam الهدية التي لا تُقبل خلال 30 يومًا.
• بعد قبول الهدية لا يمكن إلغاء الطلب أو استرجاع المبلغ.
• إذا لم نتمكن من إرسال اللعبة، نعيد لك المبلغ.`;

const FAQS = [
  {
    questionEn: 'Where do I find my Steam Quick Invite link?',
    questionAr: 'أين أجد رابط الدعوة السريعة في Steam؟',
    answerEn:
      'Open Steam, click your name, then Friends, then Add a Friend. Under Quick Invite, press Copy. The link looks like https://s.team/p/abcd-efgh/ABCDEFGH. A normal profile link does not work.',
    answerAr:
      'افتح Steam واضغط على اسمك، ثم الأصدقاء، ثم إضافة صديق. تحت الدعوة السريعة اضغط نسخ. شكل الرابط: https://s.team/p/abcd-efgh/ABCDEFGH. رابط الملف الشخصي العادي لا يعمل.',
  },
  {
    questionEn: 'Do you need my Steam password?',
    questionAr: 'هل تحتاجون كلمة مرور Steam؟',
    answerEn:
      'No. We only need the invite link. Never share your password or Steam Guard code with anyone, us included.',
    answerAr: 'لا. نحتاج رابط الدعوة فقط. لا تشارك كلمة المرور أو رمز Steam Guard مع أي أحد، ولا معنا نحن.',
  },
  {
    questionEn: 'Is it a code or a gift?',
    questionAr: 'هل هي كود أم هدية؟',
    answerEn:
      'A gift. There is no code to type: the full game goes to your own Steam library and stays there.',
    answerAr: 'هدية. لا يوجد كود تكتبه: تصل اللعبة كاملة إلى مكتبة Steam الخاصة بك وتبقى فيها.',
  },
  {
    questionEn: 'What if my link does not work?',
    questionAr: 'ماذا لو لم يعمل الرابط؟',
    answerEn: 'Your order page asks you for a new one and we send the gift again. You do not pay twice.',
    answerAr: 'تطلب منك صفحة الطلب رابطًا جديدًا ونرسل الهدية مرة أخرى. لا تدفع مرتين.',
  },
  {
    questionEn: 'Which accounts does it work with?',
    questionAr: 'مع أي حسابات تعمل؟',
    answerEn:
      'Steam accounts in Egypt and in the other countries of the list on this page. Choose the country of your own account: a gift for one country cannot be accepted by an account from another price region.',
    answerAr:
      'حسابات Steam في مصر وفي باقي الدول الموجودة في القائمة في هذه الصفحة. اختر دولة حسابك أنت: لا يمكن لحساب من منطقة أسعار أخرى قبول الهدية.',
  },
];

export const STEAM_CATEGORY = {
  nameEn: 'Steam games',
  nameAr: 'ألعاب ستيم',
  descriptionEn: 'PC games sent as a gift to your own Steam account. Pay in Egyptian pounds.',
  descriptionAr: 'ألعاب كمبيوتر تصل هدية إلى حساب Steam الخاص بك. ادفع بالجنيه المصري.',
  metaTitleEn: 'Buy Steam games in Egypt | GameArc',
  metaTitleAr: 'شراء ألعاب ستيم في مصر | GameArc',
  metaDescriptionEn:
    'Buy PC games as Steam gifts in Egypt and pay in Egyptian pounds. The game goes to your own Steam library.',
  metaDescriptionAr:
    'اشترِ ألعاب الكمبيوتر كهدايا Steam في مصر وادفع بالجنيه المصري. تصل اللعبة إلى مكتبة Steam الخاصة بك.',
};

/** The first title search results show whole (about 65 letters): a long game name leaves out the store's, then the country */
const fitTitle = (...titles: string[]) => titles.find((t) => t.length <= 65) ?? titles.at(-1)!;

const MODE_WORDS: Record<Mode, [en: string, ar: string]> = {
  SINGLE: ['alone', 'وحدك'],
  ONLINE_COOP: ['with friends online', 'مع أصدقائك أونلاين'],
  ONLINE_PVP: ['against other players online', 'ضد لاعبين آخرين أونلاين'],
  LOCAL: ['with friends on the same screen', 'مع أصدقائك على نفس الشاشة'],
  MMO: ['in a big online world', 'في عالم أونلاين كبير'],
  CROSS_PLATFORM: ['', ''],
  MULTI: ['with other players', 'مع لاعبين آخرين'],
};

/** The questions buyers ask about this game itself, answered from its Steam page */
function gameFaqs(nameEn: string, nameAr: string, info: GameInfo) {
  const faqs: { questionEn: string; questionAr: string; answerEn: string; answerAr: string }[] = [];
  if (info.languages.length) {
    const arabic = info.languages.find((l) => l.name === 'Arabic');
    faqs.push({
      questionEn: `Does ${nameEn} support Arabic?`,
      questionAr: `هل تدعم ${nameAr} اللغة العربية؟`,
      answerEn: arabic
        ? arabic.audio
          ? 'Yes. Steam lists Arabic for both the text and the voices.'
          : 'Yes, for the text (menus and subtitles). The voices are in other languages.'
        : 'No. Steam does not list Arabic among its languages.',
      answerAr: arabic
        ? arabic.audio
          ? 'نعم. تذكر صفحة Steam العربية للنصوص والأصوات.'
          : 'نعم، للنصوص (القوائم والترجمة). الأصوات بلغات أخرى.'
        : 'لا. لا تذكر صفحة Steam العربية ضمن لغاتها.',
    });
  }
  const need = (part: Requirement['part']) => info.minimum.find((r) => r.part === part)?.value;
  const [cpu, ram, gpu, disk] = [need('processor'), need('memory'), need('graphics'), need('storage')];
  if (cpu && ram && gpu)
    faqs.push({
      questionEn: `Can my PC run ${nameEn}?`,
      questionAr: `هل يشغّل جهازي ${nameAr}؟`,
      answerEn: `At least it needs:\n• Processor: ${cpu}\n• Memory: ${ram}\n• Graphics: ${gpu}${disk ? `\n• Storage: ${disk}` : ''}`,
      answerAr: `تحتاج على الأقل إلى:\n• المعالج: ${cpu}\n• الذاكرة: ${ram}\n• كارت الشاشة: ${gpu}${disk ? `\n• المساحة: ${disk}` : ''}`,
    });
  const ways = info.modes.filter((m) => MODE_WORDS[m][0]);
  if (ways.length)
    faqs.push({
      questionEn: `Can I play ${nameEn} with friends?`,
      questionAr: `هل ألعب ${nameAr} مع أصدقائي؟`,
      answerEn: ways.some((m) => m !== 'SINGLE')
        ? `Yes. You can play ${ways.map((m) => MODE_WORDS[m][0]).join(', ')}.`
        : 'No. It is a single-player game.',
      answerAr: ways.some((m) => m !== 'SINGLE')
        ? `نعم. يمكنك اللعب ${ways.map((m) => MODE_WORDS[m][1]).join('، ')}.`
        : 'لا. هي لعبة لاعب واحد.',
    });
  return faqs;
}

/** The first sentence, for the search-engine description */
const firstSentence = (text: string) => text.split(/(?<=[.؟?!])\s/)[0]!;

/** The product as it is saved, and its lists */
export function gameTexts(
  game: Pick<SteamGame, 'name'>,
  ready?: ReadyGame,
  info?: GameInfo | null,
  steamTagIds?: number[],
) {
  const nameEn = (ready?.nameEn ?? game.name).replace(/[™®©]/g, '').trim().slice(0, 150);
  const nameAr = ready?.nameAr ?? nameEn;
  const account = ready?.account;
  return {
    product: {
      nameEn,
      nameAr,
      descriptionEn:
        ready?.descriptionEn ??
        `Get ${nameEn} as a gift on your own Steam account. Paste your invite link and pay in EGP.`,
      descriptionAr:
        ready?.descriptionAr ??
        `احصل على ${nameAr} هدية على حساب Steam الخاص بك. الصق رابط الدعوة وادفع بالجنيه المصري.`,
      contentEn: ready?.contentEn ?? null,
      contentAr: ready?.contentAr ?? null,
      metaTitleEn: fitTitle(
        `Buy ${nameEn} on Steam in Egypt | GameArc`,
        `Buy ${nameEn} on Steam in Egypt`,
        `${nameEn} on Steam in Egypt`,
        `${nameEn} on Steam`,
      ),
      metaTitleAr: fitTitle(
        `شراء ${nameAr} على ستيم في مصر | GameArc`,
        `شراء ${nameAr} على ستيم في مصر`,
        `${nameAr} على ستيم في مصر`,
        `${nameAr} على ستيم`,
      ),
      metaDescriptionEn: ready
        ? `Buy ${nameEn} for PC as a Steam gift and pay in Egyptian pounds. ${firstSentence(ready.descriptionEn)}`
        : `Buy ${nameEn} for PC as a Steam gift and pay in Egyptian pounds. Paste your Steam invite link and get the game in your own library.`,
      metaDescriptionAr: ready
        ? `اشترِ لعبة ${nameAr} للكمبيوتر كهدية Steam وادفع بالجنيه المصري. ${firstSentence(ready.descriptionAr)}`
        : `اشترِ لعبة ${nameAr} للكمبيوتر كهدية Steam وادفع بالجنيه المصري. الصق رابط دعوة Steam وتصل اللعبة إلى مكتبتك.`,
      imageAltEn: `${nameEn} Steam game cover`,
      imageAltAr: `غلاف لعبة ${nameAr} على ستيم`,
      regionNoteEn: 'Choose the country of your Steam account before you pay.',
      regionNoteAr: 'اختر دولة حساب Steam الخاص بك قبل الدفع.',
      noteEn: account?.en ?? null,
      noteAr: account?.ar ?? null,
      termsEn: TERMS_EN,
      termsAr: TERMS_AR,
    },
    tags: gameTags(ready?.tags, steamTagIds),
    faqs: [...(info ? gameFaqs(nameEn, nameAr, info) : []), ...FAQS],
    steps: STEPS,
  };
}

const EDITIONS: [RegExp, string, string][] = [
  [/^(standard edition|standard)?$/i, 'Standard Edition', 'النسخة العادية'],
  [/^digital deluxe( edition)?$/i, 'Digital Deluxe Edition', 'نسخة ديجيتال ديلوكس'],
  [/^deluxe( edition)?$/i, 'Deluxe Edition', 'نسخة ديلوكس'],
  [/^premium( edition)?$/i, 'Premium Edition', 'نسخة بريميوم'],
  [/^ultimate( edition)?$/i, 'Ultimate Edition', 'نسخة ألتيميت'],
  [/^gold edition$/i, 'Gold Edition', 'النسخة الذهبية'],
  [/^definitive edition$/i, 'Definitive Edition', 'نسخة ديفينيتيف'],
  [/^complete( edition)?$/i, 'Complete Edition', 'النسخة الكاملة'],
  [/^(goty|game of the year)( edition)?$/i, 'Game of the Year Edition', 'نسخة لعبة العام'],
];

/** The supplier writes one name in several ways: "Assassin's Creed II" and "2", "Resident Evil / biohazard HD REMASTER" */
const SAME_WORDS: Record<string, string> = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6' };
const PASSED_OVER = ['', '/', 'the', 'of', 'and', '&', 'hd', 'biohazard', 'remaster', 'enhanced'];
const sameWord = (word: string) => {
  const plain = word.toLowerCase().replace(/[:,.–—-]+$/, '');
  return SAME_WORDS[plain] ?? plain;
};

/** "Metro Exodus - Gold Edition" → "Gold Edition": the page already says which game it is */
export function editionName(game: string, edition: string) {
  const clean = (s: string) =>
    s
      .replace(/[™®©]/g, '')
      .replace(/[’‘]/g, "'")
      .replace(/:(?=\S)/g, ': ')
      .replace(/\s+/g, ' ')
      .trim();
  const words = clean(edition).split(/\s(?:[-–—]\s)?/);
  const named = new Set([
    ...clean(game)
      .split(/[\s:–—]+/)
      .map(sameWord),
    ...PASSED_OVER,
  ]);
  const start = words.findIndex((word) => !named.has(sameWord(word)));
  // Every word is the game's own, or only "Edition" is left ("FighterZ - FighterZ Edition" keeps its name)
  const own = / [-–—] (\S+ edition)$/i.exec(clean(edition))?.[1];
  const rest =
    start === -1
      ? ''
      : words
          .slice(start)
          .join(' ')
          .replace(/^edition$/i, own ?? '');
  const known = EDITIONS.find(([pattern]) => pattern.test(rest));
  return known
    ? { nameEn: known[1], nameAr: known[2] }
    : { nameEn: rest.slice(0, 150), nameAr: rest.slice(0, 150) };
}
