import type { ReadyGame } from './steam-games.texts';

type Pair = [en: string, ar: string];
type Facts = {
  id: number;
  name: Pair;
  /** One line under the name */
  line: Pair;
  about: Pair;
  points: [en: string[], ar: string[]];
  /** Free disk space Steam asks for */
  gb?: number;
  mac?: boolean;
  arabic?: boolean;
  adults?: boolean;
  tags: Pair[];
  /** The free account the game asks for, as Steam's page says */
  account?: string;
};

const STORY: Pair = ['Story', 'قصة'];
const OPEN: Pair = ['Open world', 'عالم مفتوح'];
const COOP: Pair = ['Co-op', 'لعب تعاوني'];
const ONLINE: Pair = ['Online', 'أونلاين'];
const ARABIC: Pair = ['Arabic text', 'يدعم العربية'];
const HORROR: Pair = ['Horror', 'رعب'];
const FIGHT: Pair = ['Fighting', 'قتال'];
const SURVIVAL: Pair = ['Survival', 'بقاء'];
const RPG: Pair = ['RPG', 'تقمص أدوار'];

/** Checked against each game's Steam page on 26 December 2026: players, languages, accounts, space, rating */
const FAMOUS: Facts[] = [
  {
    id: 3240220,
    name: ['Grand Theft Auto V Enhanced', 'جراند ثفت أوتو 5 (GTA V)'],
    line: [
      'Los Santos, three criminals and GTA Online in the newest PC version.',
      'لوس سانتوس وثلاثة مجرمين وGTA Online في أحدث نسخة للكمبيوتر.',
    ],
    about: [
      'GTA V Enhanced is the upgraded PC version of the Rockstar Games classic. Michael, Franklin and Trevor plan big heists across Los Santos and Blaine County, and you switch between them at any time.',
      'GTA V Enhanced هي النسخة المطوّرة للكمبيوتر من لعبة Rockstar Games الشهيرة. مايكل وفرانكلين وتريفور يخططون لسرقات كبيرة في لوس سانتوس وبلين كاونتي، وتنتقل بينهم في أي وقت.',
    ],
    points: [
      [
        'A long story with heists you plan yourself',
        'A huge city, desert and sea to explore',
        'GTA Online with friends and other players',
        'Better graphics and faster loading than the old version',
      ],
      [
        'قصة طويلة بعمليات سرقة تخطط لها بنفسك',
        'مدينة ضخمة وصحراء وبحر للاستكشاف',
        'طور GTA Online مع أصدقائك ولاعبين آخرين',
        'رسوم أفضل وتحميل أسرع من النسخة القديمة',
      ],
    ],
    gb: 105,
    adults: true,
    tags: [OPEN, ONLINE],
    account: 'Rockstar Games',
  },
  {
    id: 1938090,
    name: ['Call of Duty', 'كول أوف ديوتي'],
    line: [
      'Pick the Call of Duty you want: campaign, multiplayer and more.',
      'اختر جزء كول أوف ديوتي الذي تريده: قصة ولعب جماعي والمزيد.',
    ],
    about: [
      'On Steam, the recent Call of Duty games open from one app. Each edition on this page is a different game of the series, so read its name before you choose.',
      'على Steam تفتح أجزاء كول أوف ديوتي الحديثة من تطبيق واحد. كل نسخة في هذه الصفحة جزء مختلف من السلسلة، فاقرأ اسمها قبل الاختيار.',
    ],
    points: [
      [
        'Fast first-person fights with modern weapons',
        'Online matches against other players, also from consoles',
        'Co-op play with your squad',
        'The same app as the free Call of Duty: Warzone',
      ],
      [
        'معارك سريعة من منظور الشخص الأول بأسلحة حديثة',
        'مباريات أونلاين ضد لاعبين آخرين، ومنهم لاعبو أجهزة الكونسول',
        'لعب تعاوني مع فريقك',
        'التطبيق نفسه للعبة Call of Duty: Warzone المجانية',
      ],
    ],
    gb: 115,
    arabic: true,
    adults: true,
    tags: [ONLINE, ARABIC],
    account: 'Activision',
  },
  {
    id: 990080,
    name: ['Hogwarts Legacy', 'هوجورتس ليجاسي'],
    line: ['Be a student of magic at Hogwarts in the 1800s.', 'كن طالب سحر في هوجورتس في القرن التاسع عشر.'],
    about: [
      'Hogwarts Legacy is an open-world role-playing game set in the wizarding world, long before the Harry Potter books. You join Hogwarts as a new student who can sense an ancient magic.',
      'هوجورتس ليجاسي لعبة تقمص أدوار في عالم مفتوح تدور في عالم السحرة قبل قصص هاري بوتر بزمن طويل. تنضم إلى هوجورتس طالبًا جديدًا يستطيع الإحساس بسحر قديم.',
    ],
    points: [
      [
        'Choose your house, wand and look',
        'Learn spells and use them in battles',
        'Fly on a broom over the castle, Hogsmeade and the valleys',
        'Brew potions, grow plants and care for magical beasts',
      ],
      [
        'اختر منزلك وعصاك وشكل شخصيتك',
        'تعلّم التعاويذ واستخدمها في المعارك',
        'حلّق بالمكنسة فوق القلعة وهوجزميد والوديان',
        'حضّر الجرعات وازرع النباتات واعتنِ بالوحوش السحرية',
      ],
    ],
    gb: 85,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 1817070,
    name: ["Marvel's Spider-Man Remastered", 'سبايدر مان ريماسترد'],
    line: [
      'Swing through New York as an experienced Peter Parker.',
      'تأرجح بين مباني نيويورك بشخصية بيتر باركر.',
    ],
    about: [
      "Marvel's Spider-Man Remastered is an action game by Insomniac Games. Peter Parker has been Spider-Man for eight years and must protect New York from its biggest villains while his own life falls apart.",
      'سبايدر مان ريماسترد لعبة أكشن من Insomniac Games. مضت ثماني سنوات على بيتر باركر وهو سبايدر مان، وعليه حماية نيويورك من أخطر الأشرار بينما تتعقد حياته.',
    ],
    points: [
      [
        'Free web-swinging across the city',
        'Quick combat with webs and gadgets',
        'Many suits with special powers',
        'The City That Never Sleeps story chapters are included',
      ],
      [
        'تأرجح حر بالخيوط في كل أنحاء المدينة',
        'قتال سريع بالخيوط والأدوات',
        'بدلات كثيرة بقدرات خاصة',
        'فصول The City That Never Sleeps مضمّنة',
      ],
    ],
    gb: 75,
    tags: [OPEN, STORY],
  },
  {
    id: 1817190,
    name: ["Marvel's Spider-Man: Miles Morales", 'سبايدر مان: مايلز موراليس'],
    line: ['Miles Morales becomes a Spider-Man of his own.', 'مايلز موراليس يصبح سبايدر مان بأسلوبه الخاص.'],
    about: [
      'Miles Morales learns to be Spider-Man in a snowy New York, with Peter Parker away. A war between an energy company and a high-tech army reaches his home in Harlem.',
      'يتعلم مايلز موراليس أن يكون سبايدر مان في نيويورك المغطاة بالثلوج أثناء غياب بيتر باركر. وتصل الحرب بين شركة طاقة وجيش متطور إلى منزله في هارلم.',
    ],
    points: [
      [
        'Powers of his own: bio-electric attacks and invisibility',
        'A shorter, focused story',
        'New York in winter to swing through',
        'New suits and gadgets',
      ],
      [
        'قدرات خاصة به: هجمات كهربائية وتخفٍّ',
        'قصة أقصر ومركّزة',
        'نيويورك في الشتاء للتأرجح والاستكشاف',
        'بدلات وأدوات جديدة',
      ],
    ],
    gb: 75,
    tags: [OPEN, STORY],
  },
  {
    id: 2651280,
    name: ["Marvel's Spider-Man 2", 'سبايدر مان 2'],
    line: ['Peter and Miles together against Venom and Kraven.', 'بيتر ومايلز معًا ضد فينوم وكرافن.'],
    about: [
      "Marvel's Spider-Man 2 continues the story with two heroes. Peter Parker and Miles Morales face Kraven the Hunter, the Lizard and the symbiote that becomes Venom.",
      'يكمل سبايدر مان 2 القصة ببطلين. يواجه بيتر باركر ومايلز موراليس كرافن الصياد والسحلية والكائن الذي يصبح فينوم.',
    ],
    points: [
      [
        'Switch between Peter and Miles',
        'Black-suit powers for Peter',
        'Web Wings to glide over the city',
        'Brooklyn and Queens added to the map',
      ],
      [
        'انتقل بين بيتر ومايلز',
        'قدرات البدلة السوداء لبيتر',
        'أجنحة للتحليق فوق المدينة',
        'بروكلين وكوينز ضمن الخريطة',
      ],
    ],
    gb: 140,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 1593500,
    name: ['God of War', 'جود أوف وور'],
    line: [
      'Kratos and his son Atreus travel through the Norse lands.',
      'كريتوس وابنه أتريوس في رحلة عبر أراضي الشمال.',
    ],
    about: [
      'Kratos has left Greece and its gods behind and lives as a man in the Norse wilds. With his son Atreus he sets out to spread his wife’s ashes from the highest peak in the realms.',
      'ترك كريتوس اليونان وآلهتها خلفه ويعيش كرجل عادي في براري الشمال. ينطلق مع ابنه أتريوس لنثر رماد زوجته من أعلى قمة في العوالم.',
    ],
    points: [
      [
        'Heavy close combat with the Leviathan Axe',
        'Atreus fights beside you with his bow',
        'Puzzles, side areas and hard optional bosses',
        'A story about a father and his son',
      ],
      [
        'قتال قريب وقوي بفأس ليفياثان',
        'أتريوس يقاتل معك بقوسه',
        'ألغاز ومناطق جانبية وزعماء اختياريون أقوياء',
        'قصة عن أب وابنه',
      ],
    ],
    gb: 70,
    adults: true,
    tags: [STORY, ['Action', 'أكشن']],
  },
  {
    id: 2322010,
    name: ['God of War Ragnarök', 'جود أوف وور راجناروك'],
    line: [
      'The end of the Norse story: Kratos and Atreus face Ragnarök.',
      'ختام قصة الشمال: كريتوس وأتريوس في مواجهة راجناروك.',
    ],
    about: [
      'Fimbulwinter is ending and Ragnarök is near. Kratos and Atreus travel to all Nine Realms looking for answers, while Thor and Odin prepare for war.',
      'يقترب الشتاء الطويل من نهايته ويقترب معه راجناروك. يسافر كريتوس وأتريوس إلى العوالم التسعة بحثًا عن إجابات بينما يستعد ثور وأودين للحرب.',
    ],
    points: [
      [
        'Axe, blades and new weapons to mix in combat',
        'All Nine Realms to visit',
        'Parts of the story played as Atreus',
        'The Valhalla extra mode is included',
      ],
      [
        'فأس وشفرات وأسلحة جديدة تجمع بينها في القتال',
        'العوالم التسعة كلها للزيارة',
        'أجزاء من القصة تلعبها بأتريوس',
        'طور Valhalla الإضافي مضمّن',
      ],
    ],
    gb: 190,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 2215430,
    name: ["Ghost of Tsushima DIRECTOR'S CUT", 'جوست أوف تسوشيما'],
    line: ['A samurai fights to free his island from the Mongols.', 'ساموراي يقاتل لتحرير جزيرته من المغول.'],
    about: [
      'In 1274 the Mongol army lands on Tsushima. Jin Sakai, one of the last samurai of the island, must leave the old rules behind and become the Ghost to save his home.',
      'في عام 1274 ينزل جيش المغول على جزيرة تسوشيما. على جين ساكاي، أحد آخر الساموراي فيها، أن يترك القواعد القديمة ويصبح "الشبح" لينقذ وطنه.',
    ],
    points: [
      [
        'Sword duels, or stealth and tricks',
        'A beautiful open world where the wind shows the way',
        'The Iki Island expansion is included',
        'Legends: online co-op missions',
      ],
      [
        'مبارزات بالسيف أو تخفٍّ وحيل',
        'عالم مفتوح جميل ترشدك فيه الرياح',
        'توسعة جزيرة إيكي مضمّنة',
        'طور Legends: مهام تعاونية أونلاين',
      ],
    ],
    gb: 75,
    arabic: true,
    adults: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 1888930,
    name: ['The Last of Us Part I', 'ذا لاست أوف أس الجزء الأول'],
    line: ['Joel and Ellie cross a ruined America.', 'جويل وإيلي يعبران أمريكا المدمّرة.'],
    about: [
      'Twenty years after an infection destroyed the world, Joel, a tired smuggler, is hired to take 14-year-old Ellie out of a closed city. A small job becomes a long journey across the country.',
      'بعد عشرين عامًا من وباء دمّر العالم، يُكلَّف المهرّب جويل بإخراج إيلي ذات الأربعة عشر عامًا من مدينة مغلقة. وتتحول المهمة الصغيرة إلى رحلة طويلة عبر البلاد.',
    ],
    points: [
      [
        'The full story rebuilt with new graphics',
        'The Left Behind chapter is included',
        'Tense stealth and fights with few supplies',
        'Survivors and infected who react to you',
      ],
      [
        'القصة كاملة برسوم جديدة',
        'فصل Left Behind مضمّن',
        'تخفٍّ ومعارك مشدودة بموارد قليلة',
        'ناجون ومصابون يتفاعلون مع ما تفعله',
      ],
    ],
    gb: 100,
    adults: true,
    tags: [STORY, SURVIVAL],
  },
  {
    id: 292030,
    name: ['The Witcher 3: Wild Hunt', 'ذا ويتشر 3: وايلد هانت'],
    line: [
      'Geralt, a monster hunter, searches for Ciri in a huge world.',
      'جيرالت صائد الوحوش يبحث عن سيري في عالم ضخم.',
    ],
    about: [
      'The Witcher 3 is a role-playing game by CD PROJEKT RED. You are Geralt of Rivia, a monster hunter for hire, looking for Ciri, the child of prophecy, in lands torn by war.',
      'ذا ويتشر 3 لعبة تقمص أدوار من CD PROJEKT RED. أنت جيرالت من ريفيا، صائد وحوش مأجور يبحث عن سيري، الفتاة التي تتحدث عنها النبوءة، في أراضٍ مزقتها الحرب.',
    ],
    points: [
      [
        'A long story where your choices change the ending',
        'Side quests as good as the main story',
        'Swords, signs, potions and bombs',
        'Gwent, the card game, in every inn',
      ],
      [
        'قصة طويلة تغيّر قراراتك نهايتها',
        'مهام جانبية بجودة القصة الرئيسية',
        'سيوف وسحر وجرعات وقنابل',
        'لعبة الورق Gwent في كل نُزل',
      ],
    ],
    arabic: true,
    adults: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 3405690,
    name: ['EA SPORTS FC 26', 'إي إيه سبورتس إف سي 26'],
    line: ['Football with real clubs, players and leagues.', 'كرة القدم بأندية ولاعبين ودوريات حقيقية.'],
    about: [
      'EA SPORTS FC 26 is the football game from EA with licensed leagues, clubs and players. Play a quick match with friends, build your dream squad or run a club for years.',
      'إي إيه سبورتس إف سي 26 لعبة كرة القدم من EA بدوريات وأندية ولاعبين مرخصين. العب مباراة سريعة مع أصدقائك، أو ابنِ فريق أحلامك، أو أدر ناديًا لسنوات.',
    ],
    points: [
      [
        'Ultimate Team: collect players and build a squad',
        'Career as a manager or a player',
        'Clubs: your own player in a team with friends',
        'Matches on one PC or online',
      ],
      [
        'طور Ultimate Team: اجمع اللاعبين وابنِ فريقك',
        'طور المسيرة كمدرب أو لاعب',
        'طور Clubs: لاعبك الخاص في فريق مع أصدقائك',
        'مباريات على جهاز واحد أو أونلاين',
      ],
    ],
    gb: 100,
    arabic: true,
    tags: [['Football', 'كرة قدم'], ARABIC],
    account: 'EA',
  },
  {
    id: 2807960,
    name: ['Battlefield 6', 'باتلفيلد 6'],
    line: ['Large battles with tanks, jets and a full squad.', 'معارك كبيرة بدبابات وطائرات وفريق كامل.'],
    about: [
      'Battlefield 6 brings back big modern battles. Fight on foot, in tanks or in jets, break walls and buildings, and work with your squad to take the map.',
      'تعيد باتلفيلد 6 المعارك الحديثة الكبيرة. قاتل على الأقدام أو بالدبابات أو الطائرات، وحطّم الجدران والمباني، وتعاون مع فريقك للسيطرة على الخريطة.',
    ],
    points: [
      [
        'Large online battles on land and in the air',
        'Four classes: Assault, Engineer, Support and Recon',
        'Buildings that fall apart during the fight',
        'A single-player campaign',
      ],
      [
        'معارك أونلاين كبيرة على الأرض وفي الجو',
        'أربع فئات: هجوم ومهندس ودعم واستطلاع',
        'مبانٍ تنهار أثناء القتال',
        'طور قصة فردي',
      ],
    ],
    gb: 55,
    arabic: true,
    adults: true,
    tags: [ONLINE, ARABIC],
    account: 'EA',
  },
  {
    id: 2050650,
    name: ['Resident Evil 4', 'ريزدنت إيفل 4'],
    line: [
      'Leon Kennedy looks for the president’s daughter in a cursed village.',
      'ليون كينيدي يبحث عن ابنة الرئيس في قرية ملعونة.',
    ],
    about: [
      'This is the 2023 remake of the classic by CAPCOM. Six years after Raccoon City, agent Leon S. Kennedy goes to a lonely village in Europe to find the kidnapped daughter of the US president.',
      'هذه النسخة الجديدة الصادرة عام 2023 من لعبة CAPCOM الشهيرة. بعد ست سنوات من أحداث راكون سيتي يصل العميل ليون كينيدي إلى قرية معزولة في أوروبا بحثًا عن ابنة الرئيس الأمريكي المخطوفة.',
    ],
    points: [
      [
        'Shooting, knife parries and kicks at close range',
        'Upgrade your weapons with the Merchant',
        'Large areas with secrets and treasure',
        'The Mercenaries mode for quick fights',
      ],
      [
        'إطلاق نار وصدّ بالسكين وركلات عن قرب',
        'طوّر أسلحتك عند التاجر',
        'مناطق واسعة فيها أسرار وكنوز',
        'طور The Mercenaries لمعارك سريعة',
      ],
    ],
    arabic: true,
    adults: true,
    tags: [HORROR, ARABIC],
  },
  {
    id: 883710,
    name: ['Resident Evil 2', 'ريزدنت إيفل 2'],
    line: ['Two survivors, one police station full of zombies.', 'ناجيان ومركز شرطة مليء بالزومبي.'],
    about: [
      'The remake of the 1998 horror game by CAPCOM. Rookie officer Leon Kennedy and student Claire Redfield are trapped in Raccoon City on the night a virus turns its people into zombies.',
      'نسخة جديدة من لعبة الرعب التي صدرت عام 1998 من CAPCOM. يُحاصَر الشرطي الجديد ليون كينيدي والطالبة كلير ريدفيلد في راكون سيتي ليلة تحوّل سكانها إلى زومبي بسبب فيروس.',
    ],
    points: [
      [
        'Two characters with their own story',
        'Few bullets, so every shot matters',
        'Puzzles and locked rooms in the police station',
        'Mr. X, who never stops following you',
      ],
      [
        'شخصيتان لكل منهما قصة',
        'ذخيرة قليلة، فكل طلقة مهمة',
        'ألغاز وغرف مغلقة في مركز الشرطة',
        'مستر إكس الذي لا يتوقف عن مطاردتك',
      ],
    ],
    gb: 26,
    arabic: true,
    adults: true,
    tags: [HORROR, ARABIC],
  },
  {
    id: 3764200,
    name: ['Resident Evil Requiem', 'ريزدنت إيفل ريكويم'],
    line: [
      'The newest main Resident Evil: escape death, one room at a time.',
      'أحدث جزء رئيسي من ريزدنت إيفل: اهرب من الموت غرفة بعد غرفة.',
    ],
    about: [
      'Resident Evil Requiem is the ninth main game in the CAPCOM series, released in 2026. It returns to the ruins left by the Raccoon City disaster with a new survival horror story.',
      'ريزدنت إيفل ريكويم هي الجزء الرئيسي التاسع من سلسلة CAPCOM، وصدرت عام 2026. تعود اللعبة إلى ما تركته كارثة راكون سيتي بقصة رعب وبقاء جديدة.',
    ],
    points: [
      [
        'Survival horror with tense escapes',
        'Limited supplies to manage',
        'Dark places to search and puzzles to solve',
        'A single-player story',
      ],
      [
        'رعب وبقاء مع لحظات هروب مشدودة',
        'موارد محدودة عليك إدارتها',
        'أماكن مظلمة تفتشها وألغاز تحلها',
        'قصة للاعب واحد',
      ],
    ],
    arabic: true,
    adults: true,
    tags: [HORROR, ARABIC],
  },
  {
    id: 2358720,
    name: ['Black Myth: Wukong', 'بلاك ميث: ووكونغ'],
    line: ['A monkey warrior in the world of Chinese legends.', 'محارب قرد في عالم الأساطير الصينية.'],
    about: [
      'Black Myth: Wukong is an action role-playing game by Game Science, based on the Chinese novel Journey to the West. You are the Destined One, searching for the truth behind an old legend.',
      'بلاك ميث: ووكونغ لعبة أكشن وتقمص أدوار من Game Science، مستوحاة من الرواية الصينية "رحلة إلى الغرب". أنت المختار الذي يبحث عن حقيقة أسطورة قديمة.',
    ],
    points: [
      [
        'Fast staff combat with dodges and combos',
        'Dozens of very different bosses',
        'Spells: transform, freeze enemies, make copies of yourself',
        'Beautiful temples, forests and mountains',
      ],
      [
        'قتال سريع بالعصا مع مراوغات وضربات متتالية',
        'عشرات الزعماء المختلفين',
        'سحر للتحوّل وتجميد الأعداء وصنع نسخ منك',
        'معابد وغابات وجبال جميلة',
      ],
    ],
    gb: 130,
    tags: [['Action', 'أكشن'], STORY],
  },
  {
    id: 1903340,
    name: ['Clair Obscur: Expedition 33', 'كلير أوبسكور: إكسبيديشن 33'],
    line: ['Stop the Paintress before she paints the next number.', 'أوقف الرسّامة قبل أن ترسم الرقم التالي.'],
    about: [
      'Once a year the Paintress paints a number, and everyone of that age disappears. The members of Expedition 33 leave on a last journey to destroy her, in a world inspired by old France.',
      'مرة كل عام ترسم الرسّامة رقمًا فيختفي كل من بلغ ذلك العمر. تنطلق البعثة 33 في رحلة أخيرة للقضاء عليها، في عالم مستوحى من فرنسا القديمة.',
    ],
    points: [
      [
        'Turn-based battles where you dodge and parry in real time',
        'A team of characters with their own skills',
        'An emotional story',
        'A world to explore with hidden bosses',
      ],
      [
        'معارك بالأدوار تراوغ فيها وتصد الضربات لحظة بلحظة',
        'فريق لكل شخصية فيه مهاراتها',
        'قصة مؤثرة',
        'عالم للاستكشاف فيه زعماء مخفيون',
      ],
    ],
    gb: 55,
    arabic: true,
    adults: true,
    tags: [RPG, ARABIC],
  },
  {
    id: 814380,
    name: ['Sekiro: Shadows Die Twice', 'سيكيرو: شادوز داي توايس'],
    line: ['A one-armed ninja and the hardest sword fights.', 'نينجا بذراع واحدة وأصعب معارك السيف.'],
    about: [
      'Sekiro is an action game by FromSoftware set in Japan in the late 1500s. You are a shinobi who lost his arm and his young master, and you will do anything to bring him back.',
      'سيكيرو لعبة أكشن من FromSoftware تدور في اليابان أواخر القرن السادس عشر. أنت شينوبي فقد ذراعه وسيده الصغير، وستفعل كل شيء لاستعادته.',
    ],
    points: [
      [
        'Sword combat built on perfect parries',
        'A grappling hook to climb and attack from above',
        'Tools in your artificial arm',
        'You can rise again after you die',
      ],
      [
        'قتال بالسيف يعتمد على الصد في اللحظة الصحيحة',
        'خطّاف للتسلق والهجوم من الأعلى',
        'أدوات في ذراعك الصناعية',
        'يمكنك النهوض مرة أخرى بعد الموت',
      ],
    ],
    gb: 25,
    adults: true,
    tags: [
      ['Hard', 'صعبة'],
      ['Action', 'أكشن'],
    ],
  },
  {
    id: 374320,
    name: ['DARK SOULS III', 'دارك سولز 3'],
    line: ['Dark castles, heavy swords and bosses to remember.', 'قلاع مظلمة وسيوف ثقيلة وزعماء لا يُنسون.'],
    about: [
      'DARK SOULS III is an action role-playing game by FromSoftware. The fire that keeps the world alive is dying, and you must bring the Lords of Cinder back to their thrones.',
      'دارك سولز 3 لعبة أكشن وتقمص أدوار من FromSoftware. النار التي تُبقي العالم حيًا تنطفئ، وعليك إعادة أسياد الرماد إلى عروشهم.',
    ],
    points: [
      [
        'Slow, careful fights that reward patience',
        'Many weapons, armour sets and spells',
        'Connected areas full of shortcuts and secrets',
        'Call other players online for help',
      ],
      [
        'معارك متأنية تكافئ الصبر',
        'أسلحة ودروع وتعاويذ كثيرة',
        'مناطق متصلة مليئة بالطرق المختصرة والأسرار',
        'استدعِ لاعبين أونلاين لمساعدتك',
      ],
    ],
    gb: 25,
    adults: true,
    tags: [['Hard', 'صعبة'], RPG],
  },
  {
    id: 3159330,
    name: ["Assassin's Creed Shadows", 'أساسنز كريد شادوز'],
    line: ['A shinobi and a samurai in feudal Japan.', 'شينوبي وساموراي في اليابان القديمة.'],
    about: [
      "Assassin's Creed Shadows takes the series to Japan in the 1500s. You play two heroes: Naoe, a shinobi who moves in the dark, and Yasuke, a powerful samurai.",
      'تنقل أساسنز كريد شادوز السلسلة إلى اليابان في القرن السادس عشر. تلعب ببطلين: ناوي، شينوبي تتحرك في الظلام، وياسوكي، ساموراي قوي.',
    ],
    points: [
      [
        'Two ways to play: stealth or open combat',
        'Seasons that change the world and the hiding places',
        'Castles to sneak into',
        'Your own hideout to build',
      ],
      [
        'أسلوبان للعب: التخفي أو القتال المباشر',
        'فصول سنة تغيّر العالم وأماكن الاختباء',
        'قلاع تتسلل إليها',
        'مخبأ خاص بك تبنيه',
      ],
    ],
    gb: 115,
    arabic: true,
    adults: true,
    tags: [OPEN, ARABIC],
    account: 'Ubisoft',
  },
  {
    id: 2208920,
    name: ["Assassin's Creed Valhalla", 'أساسنز كريد فالهالا'],
    line: ['Lead your Viking clan from Norway to England.', 'قُد عشيرتك من الفايكنج من النرويج إلى إنجلترا.'],
    about: [
      "In Assassin's Creed Valhalla you are Eivor, a Viking raised for battle. You leave cold Norway with your clan and look for a new home in the rich and divided lands of England.",
      'في أساسنز كريد فالهالا أنت إيفور، من الفايكنج وتربّى على القتال. تترك النرويج الباردة مع عشيرتك وتبحث عن وطن جديد في أراضي إنجلترا الغنية والمنقسمة.',
    ],
    points: [
      [
        'Raids from your longship',
        'Axes, shields and a weapon in each hand',
        'A settlement that grows with you',
        'A very big world with months of things to do',
      ],
      [
        'غارات من سفينتك الطويلة',
        'فؤوس ودروع وسلاح في كل يد',
        'مستوطنة تكبر معك',
        'عالم كبير جدًا فيه الكثير لتفعله',
      ],
    ],
    gb: 160,
    arabic: true,
    adults: true,
    tags: [OPEN, ARABIC],
    account: 'Ubisoft',
  },
  {
    id: 553850,
    name: ['HELLDIVERS 2', 'هيل دايفرز 2'],
    line: ['Four players, one planet and a lot of explosions.', 'أربعة لاعبين وكوكب واحد وانفجارات كثيرة.'],
    about: [
      'HELLDIVERS 2 is a co-op shooter. Your squad drops onto enemy planets to fight giant bugs and killer robots, and every mission helps in a war that all players share.',
      'هيل دايفرز 2 لعبة تصويب تعاونية. ينزل فريقك على كواكب العدو لقتال حشرات عملاقة وروبوتات قاتلة، وكل مهمة تساعد في حرب يشترك فيها كل اللاعبين.',
    ],
    points: [
      [
        'Squads of up to four players',
        'Call air strikes, turrets and heavy weapons from above',
        'Your shots can hit your friends, so be careful',
        'A war that changes with what all players do',
      ],
      [
        'فرق تصل إلى أربعة لاعبين',
        'اطلب ضربات جوية ومدافع وأسلحة ثقيلة من السماء',
        'طلقاتك قد تصيب أصدقاءك، فانتبه',
        'حرب تتغير بحسب ما يفعله كل اللاعبين',
      ],
    ],
    gb: 135,
    adults: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 1623730,
    name: ['Palworld', 'بالوورلد'],
    line: ['Catch creatures, build a base and survive.', 'اصطد المخلوقات وابنِ قاعدتك وابقَ على قيد الحياة.'],
    about: [
      'Palworld is an open-world survival game by Pocketpair. Creatures called Pals live everywhere: catch them, and they fight beside you, carry you and work in your base.',
      'بالوورلد لعبة بقاء في عالم مفتوح من Pocketpair. تعيش فيها مخلوقات اسمها "بالز": اصطدها لتقاتل معك وتحملك وتعمل في قاعدتك.',
    ],
    points: [
      [
        'Many Pals, each with its own skills',
        'Build a base where Pals farm, craft and mine',
        'Ride Pals on land, over water and in the air',
        'Alone or online with friends',
      ],
      [
        'مخلوقات كثيرة لكل منها مهاراته',
        'ابنِ قاعدة تزرع فيها المخلوقات وتصنع وتحفر',
        'اركب المخلوقات على الأرض وفوق الماء وفي الجو',
        'وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    gb: 40,
    tags: [SURVIVAL, COOP],
  },
  {
    id: 252490,
    name: ['Rust', 'رست'],
    line: ['You start with a rock. Everyone else wants what you have.', 'تبدأ بحجر، والجميع يريد ما لديك.'],
    about: [
      'Rust is an online survival game by Facepunch Studios. You wake up on an island with almost nothing and must find food, build a base and protect it from animals, weather and other players.',
      'رست لعبة بقاء أونلاين من Facepunch Studios. تستيقظ على جزيرة ولا تملك شيئًا تقريبًا، وعليك إيجاد الطعام وبناء قاعدة وحمايتها من الحيوانات والطقس واللاعبين الآخرين.',
    ],
    points: [
      [
        'Gather, craft and build your own base',
        'Raid other bases, or make friends and trade',
        'Vehicles, electricity and many weapons',
        'Servers that start again from zero from time to time',
      ],
      [
        'اجمع الموارد واصنع الأدوات وابنِ قاعدتك',
        'اقتحم قواعد الآخرين، أو كوّن صداقات وتاجر معهم',
        'مركبات وكهرباء وأسلحة كثيرة',
        'خوادم تبدأ من الصفر من وقت لآخر',
      ],
    ],
    gb: 45,
    mac: true,
    arabic: true,
    tags: [SURVIVAL, ONLINE],
  },
  {
    id: 105600,
    name: ['Terraria', 'تيراريا'],
    line: ['Dig, fight, explore and build in a 2D world.', 'احفر وقاتل واستكشف وابنِ في عالم ثنائي الأبعاد.'],
    about: [
      'Terraria is an adventure game by Re-Logic. Every world is different: dig deep for treasure, build houses for the people who move in, and fight stronger and stronger bosses.',
      'تيراريا لعبة مغامرات من Re-Logic. كل عالم مختلف عن الآخر: احفر بحثًا عن الكنوز، وابنِ بيوتًا لمن يسكن معك، وقاتل زعماء يزدادون قوة.',
    ],
    points: [
      [
        'Thousands of items to find and craft',
        'Many bosses and special events',
        'Build anything, from a hut to a castle',
        'Alone or online with friends',
      ],
      [
        'آلاف الأغراض التي تجدها وتصنعها',
        'زعماء كثيرون وأحداث خاصة',
        'ابنِ أي شيء من كوخ إلى قلعة',
        'وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    mac: true,
    tags: [['Adventure', 'مغامرة'], COOP],
  },
  {
    id: 1326470,
    name: ['Sons Of The Forest', 'سونز أوف ذا فورست'],
    line: [
      'Find a missing billionaire on an island of cannibals.',
      'ابحث عن ملياردير مفقود على جزيرة آكلي لحوم البشر.',
    ],
    about: [
      'Sons Of The Forest is a survival horror game by Endnight Games. You are sent to a remote island to find a missing billionaire, and soon you are the one being hunted.',
      'سونز أوف ذا فورست لعبة رعب وبقاء من Endnight Games. تُرسل إلى جزيرة بعيدة للبحث عن ملياردير مفقود، وسرعان ما تصبح أنت الفريسة.',
    ],
    points: [
      [
        'Cut trees and build a base piece by piece',
        'Four seasons that change how you live',
        'Dark caves full of mutants',
        'Alone or online with friends',
      ],
      [
        'اقطع الأشجار وابنِ قاعدتك قطعة قطعة',
        'أربعة فصول تغيّر طريقة عيشك',
        'كهوف مظلمة مليئة بالمسوخ',
        'وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    gb: 20,
    adults: true,
    tags: [SURVIVAL, HORROR],
  },
  {
    id: 242760,
    name: ['The Forest', 'ذا فورست'],
    line: [
      'Your plane has crashed, and you are not alone in the forest.',
      'تحطمت طائرتك، ولست وحدك في الغابة.',
    ],
    about: [
      'The Forest is a survival horror game by Endnight Games. After a plane crash you look for your son in a forest where a tribe of cannibal mutants lives.',
      'ذا فورست لعبة رعب وبقاء من Endnight Games. بعد تحطم طائرتك تبحث عن ابنك في غابة تعيش فيها قبيلة من المسوخ آكلي لحوم البشر.',
    ],
    points: [
      [
        'Build a camp, traps and walls',
        'Hunt, fish and keep warm',
        'Explore the caves under the island',
        'Alone or online with friends',
      ],
      [
        'ابنِ معسكرًا وفخاخًا وأسوارًا',
        'اصطد الحيوانات والأسماك وحافظ على دفئك',
        'استكشف الكهوف تحت الجزيرة',
        'وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    gb: 5,
    adults: true,
    tags: [SURVIVAL, HORROR],
  },
  {
    id: 739630,
    name: ['Phasmophobia', 'فازموفوبيا'],
    line: [
      'Go in with friends, find out which ghost it is, get out alive.',
      'ادخل مع أصدقائك واعرف نوع الشبح واخرج حيًا.',
    ],
    about: [
      'Phasmophobia is a co-op horror game by Kinetic Games. You and up to three friends enter haunted places with ghost-hunting tools to collect proof of the ghost inside.',
      'فازموفوبيا لعبة رعب تعاونية من Kinetic Games. تدخل مع ما يصل إلى ثلاثة أصدقاء أماكن مسكونة بأدوات صيد الأشباح لجمع أدلة على الشبح الموجود.',
    ],
    points: [
      [
        'Many kinds of ghosts, each with its own habits',
        'The ghost can hear you when you talk',
        'Cameras, sensors and other tools',
        'Works with or without VR',
      ],
      [
        'أنواع كثيرة من الأشباح لكل منها طباعه',
        'الشبح يسمعك عندما تتكلم',
        'كاميرات وأجهزة استشعار وأدوات أخرى',
        'تعمل بنظارة الواقع الافتراضي أو بدونها',
      ],
    ],
    gb: 21,
    arabic: true,
    tags: [HORROR, COOP],
  },
  {
    id: 3241660,
    name: ['R.E.P.O.', 'ريبو (R.E.P.O.)'],
    line: [
      'Carry valuable things out of scary places, up to 6 players.',
      'أخرج أشياء ثمينة من أماكن مخيفة، حتى 6 لاعبين.',
    ],
    about: [
      'R.E.P.O. is an online co-op horror game by semiwork. Your team finds valuable objects in dark places full of monsters and must carry them out without breaking them.',
      'ريبو لعبة رعب تعاونية أونلاين من semiwork. يبحث فريقك عن أشياء ثمينة في أماكن مظلمة مليئة بالوحوش، وعليكم إخراجها دون كسرها.',
    ],
    points: [
      [
        'Up to six players',
        'Heavy and fragile objects that really move and break',
        'Monsters with different behaviour',
        'Buy upgrades and weapons with what you earn',
      ],
      [
        'حتى ستة لاعبين',
        'أغراض ثقيلة وهشة تتحرك وتنكسر بشكل واقعي',
        'وحوش يختلف سلوك كل منها',
        'اشترِ تطويرات وأسلحة بما تكسبه',
      ],
    ],
    gb: 1,
    arabic: true,
    tags: [COOP, HORROR],
  },
  {
    id: 3527290,
    name: ['PEAK', 'بيك (PEAK)'],
    line: [
      'Climb a mountain with friends. One mistake and you fall.',
      'تسلّق جبلًا مع أصدقائك. خطأ واحد وتسقط.',
    ],
    about: [
      'PEAK is a co-op climbing game. You are lost nature scouts on a mysterious island, and the only way to be rescued is to reach the top of the mountain in its middle.',
      'بيك لعبة تسلّق تعاونية. أنتم كشافة تائهون على جزيرة غامضة، والطريق الوحيد للنجاة هو الوصول إلى قمة الجبل في وسطها.',
    ],
    points: [
      [
        'Help your friends up with a hand or a rope',
        'Manage your energy, hunger and injuries',
        'Strange food that may help or hurt',
        'Alone or online with friends',
      ],
      [
        'ساعد أصدقاءك على الصعود بيدك أو بحبل',
        'انتبه لطاقتك وجوعك وإصاباتك',
        'طعام غريب قد ينفعك أو يضرك',
        'وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    gb: 16,
    tags: [COOP, ['Funny', 'مضحكة']],
  },
  {
    id: 1966720,
    name: ['Lethal Company', 'ليثال كومباني'],
    line: [
      'Collect scrap from empty moons, and try to come back.',
      'اجمع الخردة من أقمار مهجورة وحاول أن تعود.',
    ],
    about: [
      'Lethal Company is a co-op horror game by Zeekerss. You work for a company that sends you to abandoned moons to collect scrap, and you must reach the profit it asks for.',
      'ليثال كومباني لعبة رعب تعاونية من Zeekerss. تعمل لدى شركة ترسلك إلى أقمار مهجورة لجمع الخردة، وعليك تحقيق الربح الذي تطلبه.',
    ],
    points: [
      [
        'Better with friends: one guides from the ship',
        'Monsters that behave in different ways',
        'Buy lights, shovels and other tools',
        'Funny and scary at the same time',
      ],
      [
        'أمتع مع الأصدقاء: أحدكم يوجّه الباقين من السفينة',
        'وحوش تتصرف بطرق مختلفة',
        'اشترِ كشافات ومجارف وأدوات أخرى',
        'مضحكة ومخيفة في الوقت نفسه',
      ],
    ],
    gb: 4,
    tags: [COOP, HORROR],
  },
  {
    id: 1030300,
    name: ['Hollow Knight: Silksong', 'هولو نايت: سيلك سونج'],
    line: ['Hornet climbs to the top of a haunted kingdom.', 'هورنت تصعد إلى قمة مملكة مسكونة.'],
    about: [
      'Silksong is the follow-up to Hollow Knight by Team Cherry. You play Hornet, captured and brought to a strange kingdom ruled by silk and song, and you must climb to its peak.',
      'سيلك سونج هي تكملة هولو نايت من Team Cherry. تلعب بهورنت التي أُسرت ونُقلت إلى مملكة غريبة يحكمها الحرير والغناء، وعليها الصعود إلى قمتها.',
    ],
    points: [
      [
        'Fast, acrobatic fights with needle and thread',
        'A big hand-drawn world to explore',
        'Hard bosses and more than 200 kinds of enemies',
        'Tools and abilities to craft and find',
      ],
      [
        'قتال سريع ورشيق بالإبرة والخيط',
        'عالم كبير مرسوم باليد للاستكشاف',
        'زعماء أقوياء وأكثر من 200 نوع من الأعداء',
        'أدوات وقدرات تصنعها وتجدها',
      ],
    ],
    gb: 8,
    mac: true,
    tags: [
      ['Adventure', 'مغامرة'],
      ['Hard', 'صعبة'],
    ],
  },
  {
    id: 268910,
    name: ['Cuphead', 'كب هيد'],
    line: ['Boss fights that look like a 1930s cartoon.', 'معارك زعماء برسوم كرتون الثلاثينيات.'],
    about: [
      'Cuphead is a run-and-gun game by Studio MDHR, drawn by hand like the cartoons of the 1930s. Cuphead and Mugman lost a bet with the Devil and must pay him back.',
      'كب هيد لعبة جري وإطلاق نار من Studio MDHR، مرسومة باليد مثل كرتون الثلاثينيات. خسر كب هيد وماغمان رهانًا أمام الشيطان وعليهما سداد الدين.',
    ],
    points: [
      [
        'Mostly boss fights, and they are hard',
        'Two players on the same PC',
        'New weapons and super moves to buy',
        'Original jazz music',
      ],
      [
        'أغلبها معارك زعماء، وهي صعبة',
        'لاعبان على جهاز واحد',
        'أسلحة وحركات خاصة تشتريها',
        'موسيقى جاز أصلية',
      ],
    ],
    gb: 4,
    mac: true,
    tags: [COOP, ['Hard', 'صعبة']],
  },
  {
    id: 227300,
    name: ['Euro Truck Simulator 2', 'يورو تراك سيميوليتر 2'],
    line: ['Drive trucks across Europe and build your own company.', 'قُد الشاحنات عبر أوروبا وابنِ شركتك.'],
    about: [
      'Euro Truck Simulator 2 is a driving game by SCS Software. You deliver goods between European cities, buy your first truck, and grow from one driver to a full company.',
      'يورو تراك سيميوليتر 2 لعبة قيادة من SCS Software. توصل البضائع بين مدن أوروبا وتشتري شاحنتك الأولى، وتكبر من سائق واحد إلى شركة كاملة.',
    ],
    points: [
      [
        'Real truck brands to buy and customise',
        'Long roads between dozens of cities',
        'Hire drivers and buy garages',
        'Drive together online in Convoy mode',
      ],
      [
        'شاحنات من ماركات حقيقية تشتريها وتعدّلها',
        'طرق طويلة بين عشرات المدن',
        'وظّف السائقين واشترِ المرائب',
        'قيادة جماعية أونلاين في طور Convoy',
      ],
    ],
    gb: 25,
    mac: true,
    tags: [['Driving', 'قيادة'], ONLINE],
  },
  {
    id: 1778820,
    name: ['TEKKEN 8', 'تيكن 8'],
    line: ['The Mishima family fight comes to its biggest round.', 'صراع عائلة ميشيما يصل إلى أكبر جولاته.'],
    about: [
      'TEKKEN 8 is a 3D fighting game by Bandai Namco. Jin Kazama faces his father Kazuya in a fight that can destroy the world, and you choose from a large group of fighters.',
      'تيكن 8 لعبة قتال ثلاثية الأبعاد من Bandai Namco. يواجه جين كازاما والده كازويا في قتال قد يدمّر العالم، وتختار أنت من مجموعة كبيرة من المقاتلين.',
    ],
    points: [
      [
        'The Heat system rewards attacking',
        'An easy control style for new players',
        'Story, Arcade Quest and practice modes',
        'Fight on one PC or online',
      ],
      [
        'نظام Heat يكافئ الهجوم',
        'أسلوب تحكم سهل للاعبين الجدد',
        'أطوار القصة وArcade Quest والتدريب',
        'قتال على جهاز واحد أو أونلاين',
      ],
    ],
    gb: 100,
    arabic: true,
    tags: [FIGHT, ARABIC],
  },
  {
    id: 1364780,
    name: ['Street Fighter 6', 'ستريت فايتر 6'],
    line: [
      'Ryu, Chun-Li and new fighters, with controls for everyone.',
      'ريو وتشون لي ومقاتلون جدد بتحكم يناسب الجميع.',
    ],
    about: [
      'Street Fighter 6 is a fighting game by CAPCOM. Fight as famous names like Ryu and Chun-Li or as new characters, or create your own fighter and walk through Metro City.',
      'ستريت فايتر 6 لعبة قتال من CAPCOM. قاتل بأسماء مشهورة مثل ريو وتشون لي أو بشخصيات جديدة، أو اصنع مقاتلك وتجوّل في مترو سيتي.',
    ],
    points: [
      [
        'Modern controls: strong moves with one button',
        'World Tour: a story with your own fighter',
        'Battle Hub: meet and fight players online',
        'Matches on one PC too',
      ],
      [
        'تحكم حديث: حركات قوية بزر واحد',
        'طور World Tour: قصة بمقاتلك الخاص',
        'طور Battle Hub: قابل اللاعبين وقاتلهم أونلاين',
        'مباريات على جهاز واحد أيضًا',
      ],
    ],
    gb: 60,
    arabic: true,
    tags: [FIGHT, ARABIC],
    account: 'Capcom ID',
  },
  {
    id: 1222140,
    name: ['Detroit: Become Human', 'ديترويت: بيكوم هيومن'],
    line: ['Three androids, and every choice changes the story.', 'ثلاثة روبوتات، وكل قرار يغيّر القصة.'],
    about: [
      'Detroit: Become Human is a story game by Quantic Dream set in 2038. Kara, Connor and Markus are androids who look human and begin to feel, and you decide what happens to them.',
      'ديترويت: بيكوم هيومن لعبة قصصية من Quantic Dream تدور عام 2038. كارا وكونور وماركوس روبوتات تشبه البشر وتبدأ بالشعور، وأنت تقرر مصيرهم.',
    ],
    points: [
      [
        'Your choices decide who lives and who dies',
        'Many different endings',
        'A map of every chapter shows the paths you missed',
        'Easy controls, good for people who love films',
      ],
      [
        'قراراتك تحدد من يعيش ومن يموت',
        'نهايات كثيرة مختلفة',
        'خريطة لكل فصل تعرض الطرق التي لم تجربها',
        'تحكم سهل يناسب محبي الأفلام',
      ],
    ],
    gb: 55,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 489830,
    name: ['The Elder Scrolls V: Skyrim Special Edition', 'سكايرم سبيشال إيديشن'],
    line: ['Dragons are back, and you can go anywhere.', 'عادت التنانين، ويمكنك الذهاب إلى أي مكان.'],
    about: [
      'Skyrim is a role-playing game by Bethesda Game Studios. You are the Dragonborn, the only one who can absorb the souls of dragons, in a cold northern land where you choose who to become.',
      'سكايرم لعبة تقمص أدوار من Bethesda Game Studios. أنت سليل التنانين، الوحيد القادر على امتصاص أرواحها، في أرض شمالية باردة تختار فيها من تكون.',
    ],
    points: [
      [
        'Be a warrior, a mage, a thief or all of them',
        'Cities, caves and quests in every direction',
        'The three official add-ons are included',
        'Mods made by players',
      ],
      [
        'كن محاربًا أو ساحرًا أو لصًا أو كلهم معًا',
        'مدن وكهوف ومهام في كل اتجاه',
        'الإضافات الرسمية الثلاث مضمّنة',
        'تعديلات يصنعها اللاعبون',
      ],
    ],
    gb: 12,
    adults: true,
    tags: [OPEN, RPG],
  },
  {
    id: 550,
    name: ['Left 4 Dead 2', 'ليفت 4 ديد 2'],
    line: ['Four survivors against endless zombies.', 'أربعة ناجين ضد زومبي بلا نهاية.'],
    about: [
      'Left 4 Dead 2 is a co-op shooter by Valve. Four survivors fight their way through the American South, from one safe room to the next, and no two runs are the same.',
      'ليفت 4 ديد 2 لعبة تصويب تعاونية من Valve. يشق أربعة ناجين طريقهم في الجنوب الأمريكي من غرفة آمنة إلى أخرى، ولا تتشابه محاولتان.',
    ],
    points: [
      [
        'Play with up to three friends',
        'Special zombies that need teamwork',
        'Guns, chainsaws and even frying pans',
        'Versus mode: play as the zombies',
      ],
      [
        'العب مع ما يصل إلى ثلاثة أصدقاء',
        'زومبي خاصون يحتاجون إلى تعاون الفريق',
        'أسلحة ومناشير وحتى مقالي',
        'طور Versus: العب بدور الزومبي',
      ],
    ],
    gb: 13,
    adults: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 4000,
    name: ["Garry's Mod", 'جاريز مود'],
    line: ['A box of toys with no rules. Make your own games.', 'صندوق ألعاب بلا قواعد. اصنع ألعابك بنفسك.'],
    about: [
      "Garry's Mod is a physics sandbox by Facepunch Studios. There is no goal: take objects, join them and build cars, machines or jokes, or join servers with games made by players.",
      'جاريز مود لعبة حرة تعتمد على الفيزياء من Facepunch Studios. لا يوجد هدف: خذ الأشياء واربطها وابنِ سيارات أو آلات أو مقالب، أو ادخل خوادم فيها ألعاب من صنع اللاعبين.',
    ],
    points: [
      [
        'Build almost anything',
        'Player-made modes like Prop Hunt and roleplay',
        'A huge number of free add-ons in the Workshop',
        'Alone or online',
      ],
      [
        'ابنِ أي شيء تقريبًا',
        'أطوار من صنع اللاعبين مثل Prop Hunt وتمثيل الأدوار',
        'عدد ضخم من الإضافات المجانية في Workshop',
        'وحدك أو أونلاين',
      ],
    ],
    gb: 10,
    tags: [ONLINE, ['Sandbox', 'لعب حر']],
  },
  {
    id: 2246340,
    name: ['Monster Hunter Wilds', 'مونستر هنتر وايلدز'],
    line: [
      'Hunt giant monsters in a living world, alone or together.',
      'اصطد وحوشًا عملاقة في عالم حي، وحدك أو مع غيرك.',
    ],
    about: [
      'Monster Hunter Wilds is an action game by CAPCOM. You explore the Forbidden Lands, where the weather changes everything, and hunt huge monsters to make stronger weapons and armour.',
      'مونستر هنتر وايلدز لعبة أكشن من CAPCOM. تستكشف الأراضي المحرمة حيث يغيّر الطقس كل شيء، وتصطاد وحوشًا ضخمة لتصنع أسلحة ودروعًا أقوى.',
    ],
    points: [
      [
        '14 kinds of weapons, each plays differently',
        'A mount that carries you and a second weapon',
        'Hunts with up to four players online',
        'Weather that changes the land and the monsters',
      ],
      [
        '14 نوعًا من الأسلحة لكل منها أسلوبه',
        'حيوان ركوب يحملك ويحمل سلاحًا ثانيًا',
        'صيد أونلاين حتى أربعة لاعبين',
        'طقس يغيّر الأرض والوحوش',
      ],
    ],
    gb: 75,
    arabic: true,
    tags: [COOP, ARABIC],
  },
  {
    id: 2420110,
    name: ['Horizon Forbidden West Complete Edition', 'هورايزن فوربيدن ويست'],
    line: ['Aloy travels west to a land of machine animals.', 'ألوي تسافر غربًا إلى أرض الحيوانات الآلية.'],
    about: [
      'Horizon Forbidden West is an open-world game by Guerrilla. Aloy, a machine hunter, goes to the dangerous Forbidden West to find what is killing the land.',
      'هورايزن فوربيدن ويست لعبة عالم مفتوح من Guerrilla. تذهب ألوي، صائدة الآلات، إلى الغرب المحرّم الخطير لتعرف ما الذي يقتل الأرض.',
    ],
    points: [
      [
        'Hunt machines and break off their parts',
        'Swim, climb and glide',
        'Some machines can be ridden, even in the air',
        'The Burning Shores expansion is included',
      ],
      [
        'اصطد الآلات واكسر أجزاءها',
        'اسبح وتسلّق وحلّق',
        'بعض الآلات يمكن ركوبها حتى في الجو',
        'توسعة Burning Shores مضمّنة',
      ],
    ],
    gb: 150,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
];

const accountName = (name: string) => (/\bID$/.test(name) ? name : `${name} account`);

/** The last paragraph, from the facts */
function goodToKnow({ gb, mac, arabic, adults }: Facts): Pair {
  const space = gb && gb > 1 ? gb : null;
  return [
    `Good to know: the game is for Windows${mac ? ' and Mac' : ''}${space ? ` and needs about ${space} GB of free space` : ''}. It ${arabic ? 'supports' : 'has no'} Arabic text.${adults ? ' It is rated for adults.' : ''}`,
    `معلومات مهمة: اللعبة لأجهزة Windows${mac ? ' وMac' : ''}${space ? ` وتحتاج إلى نحو ${space} جيجابايت` : ''}. ${arabic ? 'تدعم النصوص العربية' : 'لا تدعم اللغة العربية'}.${adults ? ' تصنيفها للكبار.' : ''}`,
  ];
}

export const FAMOUS_GAMES: ReadyGame[] = FAMOUS.map((g) => {
  const know = goodToKnow(g);
  const content = (i: 0 | 1, title: string) =>
    [g.about[i], [title, ...g.points[i].map((p) => `• ${p}`)].join('\n'), know[i]].join('\n\n');
  return {
    appId: g.id,
    nameEn: g.name[0],
    nameAr: g.name[1],
    descriptionEn: `${g.line[0]} Sent as a gift to your Steam account.`,
    descriptionAr: `${g.line[1]} تصلك هدية على حساب Steam.`,
    contentEn: content(0, 'What you get in the game:'),
    contentAr: content(1, 'ماذا ستجد في اللعبة:'),
    tags: g.tags.map(([labelEn, labelAr]) => ({ labelEn, labelAr })),
    account: g.account
      ? {
          en: `The game asks for a free ${accountName(g.account)}, which you link to Steam.`,
          ar: `تطلب اللعبة حساب ${g.account} مجانيًا تربطه بحساب Steam.`,
        }
      : undefined,
  };
});
