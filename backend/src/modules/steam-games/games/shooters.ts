import {
  ARABIC,
  COOP,
  FIGHT,
  HORROR,
  ONLINE,
  OPEN,
  RPG,
  STORY,
  SURVIVAL,
  type WrittenGame,
} from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const SHOOTERS_GAMES: WrittenGame[] = [
  {
    id: 220240,
    name: ['Far Cry 3', 'فار كراي 3'],
    line: ['Escape an island ruled by pirates and madness.', 'اهرب من جزيرة يحكمها القراصنة والجنون.'],
    about: [
      'Far Cry 3 is an open-world shooter by Ubisoft. Jason Brody and his friends are captured on a tropical island by the pirate Vaas, and to save them he must become a warrior himself.',
      'فار كراي 3 لعبة تصويب في عالم مفتوح من Ubisoft. يقع جيسون برودي وأصدقاؤه أسرى لدى القرصان فاس في جزيرة استوائية، ولينقذهم عليه أن يصبح مقاتلًا.',
    ],
    points: [
      [
        'Vaas, one of the most famous villains in games',
        'Free enemy camps loudly or without a sound',
        'Hunt animals and craft your gear',
      ],
      [
        'فاس، أحد أشهر الأشرار في الألعاب',
        'حرّر معسكرات العدو بالقوة أو دون صوت',
        'اصطد الحيوانات واصنع معداتك',
      ],
    ],
    gb: 15,
    adults: true,
    editions: [17982],
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 233270,
    name: ['Far Cry 3 - Blood Dragon', 'فار كراي 3: بلود دراجون'],
    line: [
      'A neon action film from the 80s that you can play.',
      'فيلم أكشن بألوان النيون من الثمانينيات تلعبه بنفسك.',
    ],
    about: [
      "Blood Dragon is a separate game made on the base of Far Cry 3. You are Rex Colt, a cyber commando in the 'future' of 2007, on an island full of robot soldiers and laser dragons.",
      'بلود دراجون لعبة منفصلة مبنية على فار كراي 3. أنت ريكس كولت، جندي آلي في «مستقبل» عام 2007، على جزيرة مليئة بالجنود الآليين والتنانين التي تطلق الليزر.',
    ],
    points: [
      ['Funny from start to finish', 'Big weapons and dragons with laser eyes', 'Does not need Far Cry 3'],
      ['مضحكة من البداية إلى النهاية', 'أسلحة ضخمة وتنانين بعيون ليزر', 'لا تحتاج إلى فار كراي 3'],
    ],
    gb: 3,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN],
  },
  {
    id: 13520,
    name: ['Far Cry', 'فار كراي 1'],
    line: [
      'The first Far Cry: one man on a very dangerous island.',
      'أول أجزاء فار كراي: رجل واحد على جزيرة خطيرة جدًا.',
    ],
    about: [
      'Far Cry is the 2004 shooter that started the series. Boat captain Jack Carver looks for a missing journalist and finds soldiers and secret experiments on a beautiful island.',
      'فار كراي هي لعبة التصويب التي بدأت السلسلة في 2004. يبحث القبطان جاك كارفر عن صحفية مفقودة فيجد جنودًا وتجارب سرية على جزيرة جميلة.',
    ],
    points: [
      [
        'Wide outdoor levels with more than one way in',
        'Hide in the jungle and attack from far away',
        'Runs on older computers',
      ],
      ['مراحل خارجية واسعة بأكثر من طريق', 'اختبئ في الأدغال وهاجم من بعيد', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 4,
    adults: true,
    tags: [],
  },
  {
    id: 19900,
    name: ['Far Cry 2', 'فار كراي 2'],
    line: [
      'A hired gun, sick with malaria, in an African civil war.',
      'مرتزق مصاب بالملاريا وسط حرب أهلية أفريقية.',
    ],
    about: [
      'Far Cry 2 sends you to an African state torn by war to find the arms dealer known as the Jackal. You work for both sides and trust neither.',
      'ترسلك فار كراي 2 إلى دولة أفريقية تمزقها الحرب لتجد تاجر السلاح المعروف بالجاكال. تعمل للطرفين ولا تثق بأي منهما.',
    ],
    points: [
      [
        'Fire that spreads through grass and trees',
        'An open map of desert, savanna and jungle',
        'Weapons that wear out and jam',
      ],
      ['نار تنتشر في العشب والأشجار', 'خريطة مفتوحة من الصحراء والسافانا والأدغال', 'أسلحة تتآكل وتتعطل'],
    ],
    gb: 4,
    adults: true,
    tags: [OPEN],
  },
  {
    id: 552520,
    name: ['Far Cry 5', 'فار كراي 5'],
    line: ['Free a valley in Montana from an armed cult.', 'حرّر واديًا في مونتانا من طائفة مسلحة.'],
    about: [
      'Far Cry 5 takes the series to Hope County in the United States. A preacher called Joseph Seed and his family have taken over the county, and you build a resistance to stop them.',
      'تأخذ فار كراي 5 السلسلة إلى هوب كاونتي في الولايات المتحدة. سيطر واعظ اسمه جوزيف سيد وعائلته على المنطقة، وأنت تبني مقاومة لإيقافهم.',
    ],
    points: [
      [
        'Choose the order in which you free each region',
        'Hire people and animals to fight with you',
        'Two-player online co-op',
        'Cars, planes and boats to drive',
      ],
      [
        'اختر ترتيب تحرير كل منطقة',
        'جنّد أشخاصًا وحيوانات تقاتل معك',
        'لعب تعاوني أونلاين للاعبين اثنين',
        'سيارات وطائرات وقوارب تقودها',
      ],
    ],
    gb: 40,
    arabic: true,
    adults: true,
    editions: [252904, 252910],
    account: 'Ubisoft',
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 2369390,
    name: ['Far Cry 6', 'فار كراي 6'],
    line: ['Start a revolution on an island frozen in time.', 'ابدأ ثورة على جزيرة توقف فيها الزمن.'],
    about: [
      'Far Cry 6 takes place in Yara, a Caribbean island ruled by the dictator Antón Castillo. You are Dani Rojas, a former soldier who joins the guerrillas to bring him down.',
      'تدور فار كراي 6 في يارا، جزيرة كاريبية يحكمها الديكتاتور أنطون كاستيو. أنت داني روخاس، جندي سابق ينضم إلى الثوار لإسقاطه.',
    ],
    points: [
      [
        'The biggest map of the series so far, with a capital city',
        'Weapons built from scrap',
        'Animal friends, such as a crocodile',
        'Two-player online co-op',
      ],
      [
        'أكبر خريطة في السلسلة حتى وقتها، وفيها عاصمة',
        'أسلحة مصنوعة من الخردة',
        'رفاق من الحيوانات، منهم تمساح',
        'لعب تعاوني أونلاين للاعبين اثنين',
      ],
    ],
    gb: 170,
    arabic: true,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 939960,
    name: ['Far Cry New Dawn', 'فار كراي نيو داون'],
    line: ['Hope County again, 17 years after the bombs.', 'هوب كاونتي من جديد، بعد القنابل بـ17 سنة.'],
    about: [
      'Far Cry New Dawn continues the story of Far Cry 5. Nature has covered the valley in flowers, and twin sisters lead the Highwaymen, a gang that takes everything the survivors build.',
      'تكمل فار كراي نيو داون قصة فار كراي 5. غطت الطبيعة الوادي بالزهور، وتقود أختان توأم عصابة هاي وايمن التي تأخذ كل ما يبنيه الناجون.',
    ],
    points: [
      [
        'Build up your home base, Prosperity',
        'Short trips to other places in America',
        'Two-player online co-op',
      ],
      ['طوّر قاعدتك «بروسبيريتي»', 'رحلات قصيرة إلى أماكن أخرى في أمريكا', 'لعب تعاوني أونلاين للاعبين اثنين'],
    ],
    gb: 30,
    arabic: true,
    adults: true,
    editions: [305186, 338052],
    account: 'Ubisoft',
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 1238820,
    name: ['Battlefield 3', 'باتلفيلد 3'],
    line: [
      'Modern war with jets, tanks and large online maps.',
      'حرب حديثة بالطائرات والدبابات وخرائط أونلاين كبيرة.',
    ],
    about: [
      'Battlefield 3 is a military shooter by DICE. Its story follows a US Marine who must stop an attack on big cities, and its online mode has battles on foot, in vehicles and in the air.',
      'باتلفيلد 3 لعبة تصويب عسكرية من DICE. تتبع قصتها جنديًا من البحرية الأمريكية عليه إيقاف هجوم على مدن كبيرة، وفي الأونلاين معارك على الأرض وبالمركبات وفي الجو.',
    ],
    points: [
      [
        'Four classes, each with its own job',
        'Walls and buildings that break apart',
        'The Premium Edition has the expansion maps',
      ],
      ['أربع فئات لكل منها دور', 'جدران ومبانٍ تتهدم', 'نسخة Premium تضم خرائط التوسعات'],
    ],
    gb: 20,
    adults: true,
    account: 'EA',
    tags: [ONLINE],
  },
  {
    id: 1238860,
    name: ['Battlefield 4', 'باتلفيلد 4'],
    line: [
      'All-out war where buildings fall in the middle of a match.',
      'حرب شاملة تسقط فيها المباني في منتصف المباراة.',
    ],
    about: [
      'Battlefield 4 is famous for its large online battles on land, at sea and in the air. Its story puts you in Tombstone, a squad caught between the United States, Russia and China.',
      'تشتهر باتلفيلد 4 بمعارك أونلاين كبيرة في البر والبحر والجو. وتضعك قصتها في فرقة تومبستون العالقة بين الولايات المتحدة وروسيا والصين.',
    ],
    points: [
      [
        'Tanks, helicopters, jets and boats',
        'Events that change the whole map',
        'The Premium Edition has the expansion packs',
      ],
      ['دبابات ومروحيات وطائرات وقوارب', 'أحداث تغيّر الخريطة كلها', 'نسخة Premium تضم حزم التوسعات'],
    ],
    gb: 30,
    adults: true,
    account: 'EA',
    tags: [ONLINE],
  },
  {
    id: 1238840,
    name: ['Battlefield 1', 'باتلفيلد 1'],
    line: [
      'The First World War, from the trenches to the sky.',
      'الحرب العالمية الأولى، من الخنادق إلى السماء.',
    ],
    about: [
      'Battlefield 1 goes back to the First World War. Short war stories show different soldiers and fronts, one of them in the Arabian desert, and online battles have early tanks and biplanes.',
      'تعود باتلفيلد 1 إلى الحرب العالمية الأولى. تعرض قصص حرب قصيرة جنودًا وجبهات مختلفة، إحداها في الصحراء العربية، وفي الأونلاين دبابات قديمة وطائرات ثنائية الأجنحة.',
    ],
    points: [
      [
        'Operations: long battles across several maps',
        'Airships, armoured trains and battleships',
        'The Revolution edition has the expansion packs',
      ],
      [
        'طور Operations: معارك طويلة عبر عدة خرائط',
        'مناطيد وقطارات مدرعة وسفن حربية',
        'نسخة Revolution تضم حزم التوسعات',
      ],
    ],
    gb: 50,
    arabic: true,
    adults: true,
    account: 'EA',
    tags: [STORY, ONLINE, ARABIC],
  },
  {
    id: 1517290,
    name: ['Battlefield 2042', 'باتلفيلد 2042'],
    line: [
      'Online war in the near future, under wild weather.',
      'حرب أونلاين في المستقبل القريب وسط طقس عنيف.',
    ],
    about: [
      'Battlefield 2042 is an online shooter set in a world short of food and fuel. There is no story mode: it is about big battles with specialists, vehicles and storms. You can also play against computer soldiers.',
      'باتلفيلد 2042 لعبة تصويب أونلاين في عالم ينقصه الغذاء والوقود. لا يوجد فيها طور قصة، بل معارك كبيرة بمتخصصين ومركبات وعواصف. ويمكنك أيضًا اللعب ضد جنود الكمبيوتر.',
    ],
    points: [
      [
        'Very large maps with vehicles of all kinds',
        'Tornadoes that cross the battlefield',
        'Portal: matches with content from older Battlefields',
      ],
      ['خرائط كبيرة جدًا بكل أنواع المركبات', 'أعاصير تعبر ساحة المعركة', 'طور Portal بمحتوى من أجزاء قديمة'],
    ],
    gb: 100,
    arabic: true,
    adults: true,
    account: 'EA',
    tags: [ONLINE, COOP, ARABIC],
  },
  {
    id: 1238880,
    name: ['Battlefield Hardline', 'باتلفيلد هاردلاين'],
    line: ['Battlefield as cops against criminals.', 'باتلفيلد بأسلوب الشرطة ضد المجرمين.'],
    about: [
      'Battlefield Hardline leaves the army for the city. Its story plays like a television police series about detective Nick Mendoza, and online you rob banks or stop the robbers.',
      'تترك باتلفيلد هاردلاين الجيش وتذهب إلى المدينة. قصتها مثل مسلسل شرطة عن المحقق نيك ميندوزا، وفي الأونلاين تسرق البنوك أو توقف اللصوص.',
    ],
    points: [
      [
        'Heists, rescues and car chases online',
        'Grapples and ziplines to move around',
        'The Ultimate Edition has the expansions',
      ],
      ['سرقات وإنقاذ ومطاردات بالسيارات أونلاين', 'خطافات وحبال انزلاق للتنقل', 'نسخة Ultimate تضم التوسعات'],
    ],
    gb: 60,
    adults: true,
    account: 'EA',
    tags: [STORY, ONLINE],
  },
  {
    id: 1238810,
    name: ['Battlefield V', 'باتلفيلد 5'],
    line: ['The Second World War in large team battles.', 'الحرب العالمية الثانية في معارك جماعية كبيرة.'],
    about: [
      'Battlefield V returns to the Second World War with less known stories and large online battles in Europe and the Pacific. Squads matter: you can build cover and revive each other.',
      'تعود باتلفيلد 5 إلى الحرب العالمية الثانية بقصص أقل شهرة ومعارك أونلاين كبيرة في أوروبا والمحيط الهادئ. للفرقة أهمية: يمكنكم بناء السواتر وإنعاش بعضكم.',
    ],
    points: [
      [
        'Build defences and repair positions',
        'Grand Operations over several days of war',
        'The Definitive Edition has the added weapons and vehicles',
      ],
      [
        'ابنِ الدفاعات وأصلح المواقع',
        'طور Grand Operations عبر عدة أيام من الحرب',
        'نسخة Definitive تضم الأسلحة والمركبات المضافة',
      ],
    ],
    gb: 50,
    arabic: true,
    adults: true,
    account: 'EA',
    tags: [STORY, ONLINE, ARABIC],
  },
  {
    id: 397540,
    name: ['Borderlands 3', 'بوردرلاندز 3'],
    line: ['A shooter with more guns than you can count.', 'لعبة تصويب بأسلحة أكثر مما تستطيع عدّه.'],
    about: [
      'Borderlands 3 sends four new Vault Hunters across several planets to stop the Calypso Twins, two streamers with an army of fans. You shoot, collect better guns and shoot again.',
      'ترسل بوردرلاندز 3 أربعة صائدي خزائن جدد عبر عدة كواكب لإيقاف توأم كاليبسو، صانعَي بث لديهما جيش من المعجبين. تصوّب وتجمع أسلحة أفضل ثم تصوّب من جديد.',
    ],
    points: [
      [
        'Four heroes with very different skills',
        'Guns that walk, explode or shout at you',
        'Online co-op with friends',
      ],
      [
        'أربعة أبطال بمهارات مختلفة جدًا',
        'أسلحة تمشي أو تنفجر أو تصرخ في وجهك',
        'لعب تعاوني أونلاين مع أصدقائك',
      ],
    ],
    gb: 75,
    adults: true,
    tags: [COOP, RPG],
  },
  {
    id: 1285190,
    name: ['Borderlands 4', 'بوردرلاندز 4'],
    line: ['Break a planet free from its tyrant.', 'حرّر كوكبًا كاملًا من طاغيته.'],
    about: [
      'Borderlands 4 takes place on Kairos, a hidden planet ruled by the Timekeeper. Four new Vault Hunters crash there and lead its people in a revolt, with more freedom to move than before.',
      'تدور بوردرلاندز 4 على كايروس، كوكب مخفي يحكمه حارس الزمن. يسقط عليه أربعة صائدي خزائن جدد ويقودون أهله في ثورة، بحرية حركة أكبر من قبل.',
    ],
    points: [
      [
        'A planet to explore without breaks',
        'Glide, double jump and pull yourself with a grapple',
        'Online co-op with friends',
      ],
      ['كوكب تستكشفه دون انقطاع', 'حلّق واقفز مرتين وانطلق بالخطاف', 'لعب تعاوني أونلاين مع أصدقائك'],
    ],
    gb: 100,
    adults: true,
    tags: [OPEN, COOP],
  },
  {
    id: 729040,
    name: ['Borderlands Game of the Year Enhanced', 'بوردرلاندز 1'],
    line: ['The first trip to Pandora, with better graphics.', 'أول رحلة إلى باندورا برسومات أفضل.'],
    about: [
      'This is the improved version of the first Borderlands. Four mercenaries come to the desert planet Pandora to find the Vault, and must fight bandits and beasts for every step.',
      'هذه النسخة المحسّنة من بوردرلاندز الأولى. يأتي أربعة مرتزقة إلى كوكب باندورا الصحراوي بحثًا عن الخزنة، ويقاتلون اللصوص والوحوش في كل خطوة.',
    ],
    points: [
      ['Four classes that grow as you play', 'Huge numbers of random guns', 'The add-on packs are included'],
      ['أربع فئات تتطور مع اللعب', 'أعداد ضخمة من الأسلحة العشوائية', 'الحزم الإضافية مضمّنة'],
    ],
    gb: 25,
    adults: true,
    tags: [COOP, RPG],
  },
  {
    id: 261640,
    name: ['Borderlands: The Pre-Sequel', 'بوردرلاندز: ذا بري سيكويل'],
    line: [
      "How Handsome Jack became a villain, on Pandora's moon.",
      'كيف أصبح هاندسوم جاك شريرًا، على قمر باندورا.',
    ],
    about: [
      'The Pre-Sequel takes place between the first two games. You work for Jack before he became the enemy, on a moon where there is little gravity and the air can run out.',
      'تدور ذا بري سيكويل بين أول جزأين. تعمل لحساب جاك قبل أن يصبح العدو، على قمر جاذبيته قليلة والهواء فيه قد ينفد.',
    ],
    points: [
      [
        'High, slow jumps in low gravity',
        'Laser and freezing weapons',
        'Play as people who were enemies in other parts',
      ],
      [
        'قفزات عالية وبطيئة في جاذبية قليلة',
        'أسلحة ليزر وأسلحة تجمّد الأعداء',
        'العب بشخصيات كانت أعداءً في أجزاء أخرى',
      ],
    ],
    gb: 13,
    mac: true,
    adults: true,
    tags: [RPG],
  },
  {
    id: 379720,
    name: ['DOOM', 'دووم 2016'],
    line: ['Fast, loud and against all of Hell.', 'سريعة وصاخبة وضد الجحيم كله.'],
    about: [
      'DOOM (2016) brought the series back. You are the Doom Slayer, you wake up in a research base on Mars overrun by demons, and you never have a reason to stop moving.',
      'أعادت دووم (2016) السلسلة إلى الحياة. أنت دووم سلاير، تستيقظ في قاعدة أبحاث على المريخ اجتاحتها الشياطين، ولا سبب يجعلك تتوقف عن الحركة.',
    ],
    points: [
      [
        'Finish weak demons by hand to get health back',
        'Famous weapons such as the Super Shotgun',
        'The three premium packs are included',
      ],
      [
        'اقضِ على الشياطين الضعيفة بيديك لتستعيد صحتك',
        'أسلحة شهيرة مثل السوبر شوتجن',
        'الحزم الثلاث المدفوعة مضمّنة',
      ],
    ],
    gb: 55,
    adults: true,
    tags: [],
  },
  {
    id: 2280,
    name: ['DOOM + DOOM II', 'دووم 1 و2'],
    line: ['The two games that made shooters famous.', 'اللعبتان اللتان صنعتا شهرة ألعاب التصويب.'],
    about: [
      'This package has DOOM (1993) and DOOM II (1994) in one improved version, with more episodes made later. They still feel fast today and start on almost any computer.',
      'تضم هذه الحزمة DOOM (1993) وDOOM II (1994) في نسخة واحدة محسّنة مع حلقات صُنعت لاحقًا. ما زالتا سريعتين اليوم وتعملان على أي جهاز تقريبًا.',
    ],
    points: [
      [
        'Mazes full of demons, keys and secrets',
        'Co-op and matches online or on one screen',
        'Levels made by players can be added',
      ],
      [
        'متاهات مليئة بالشياطين والمفاتيح والأسرار',
        'تعاون ومباريات أونلاين أو على شاشة واحدة',
        'يمكن إضافة مراحل من صنع اللاعبين',
      ],
    ],
    gb: 2,
    adults: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 208200,
    name: ['DOOM 3', 'دووم 3'],
    line: [
      'The darkest DOOM: a base on Mars where the lights go out.',
      'أكثر أجزاء دووم ظلمة: قاعدة على المريخ تنطفئ أنوارها.',
    ],
    about: [
      'DOOM 3 tells the first story again as a horror game. An experiment opens the door to Hell inside a Mars base, and you walk its dark corridors as one of the last people alive.',
      'تعيد دووم 3 حكاية الجزء الأول كلعبة رعب. تفتح تجربة باب الجحيم داخل قاعدة على المريخ، وتسير في ممراتها المظلمة كأحد آخر الأحياء.',
    ],
    points: [
      [
        'Slow and tense, with a flashlight in hand',
        'Read messages to learn what went wrong',
        'Runs on older computers',
      ],
      ['بطيئة ومتوترة ومعك مصباح', 'اقرأ الرسائل لتعرف ما حدث', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 11,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 1148590,
    name: ['DOOM 64', 'دووم 64'],
    line: ['The DOOM of the Nintendo 64, improved for the PC.', 'دووم جهاز نينتندو 64، محسّنة للكمبيوتر.'],
    about: [
      'DOOM 64 came out in 1997 and continues the story after DOOM II. You return to the closed Mars bases because something there is alive again.',
      'صدرت دووم 64 في 1997 وتكمل القصة بعد دووم 2. تعود إلى قواعد المريخ المغلقة لأن شيئًا فيها عاد إلى الحياة.',
    ],
    points: [
      ['More than 30 dark levels', 'A new chapter made for this version', 'Runs on simple computers'],
      ['أكثر من 30 مرحلة مظلمة', 'فصل جديد صُنع لهذه النسخة', 'تعمل على الأجهزة البسيطة'],
    ],
    adults: true,
    tags: [],
  },
  {
    id: 782330,
    name: ['DOOM Eternal', 'دووم إيترنال'],
    line: ['Hell has come to Earth, and the Slayer comes after it.', 'الجحيم وصل إلى الأرض، والسلاير خلفه.'],
    about: [
      'DOOM Eternal continues DOOM (2016). The Slayer moves between a ruined Earth, Hell and other worlds, and every fight is a fast puzzle: which weapon, which demon, which way.',
      'تكمل دووم إيترنال قصة دووم (2016). ينتقل السلاير بين الأرض المدمرة والجحيم وعوالم أخرى، وكل معركة لغز سريع: أي سلاح وأي شيطان وأي طريق.',
    ],
    points: [
      [
        'Dash, swing and climb during fights',
        'Break the weak points of each demon',
        'A long single-player campaign',
      ],
      ['اندفع وتأرجح وتسلّق أثناء القتال', 'حطّم نقاط ضعف كل شيطان', 'قصة طويلة للاعب واحد'],
    ],
    gb: 80,
    adults: true,
    editions: [235874, 370452],
    account: 'Bethesda',
    tags: [],
  },
  {
    id: 3017860,
    name: ['DOOM: The Dark Ages', 'دووم: ذا دارك إيدجز'],
    line: [
      "The Slayer's old war, with a shield that is also a saw.",
      'حرب السلاير القديمة، بدرع هو أيضًا منشار.',
    ],
    about: [
      'DOOM: The Dark Ages takes place before DOOM (2016). In a dark medieval world the Slayer is the super weapon of kings in their war against Hell.',
      'تدور دووم: ذا دارك إيدجز قبل دووم (2016). في عالم مظلم يشبه العصور الوسطى يكون السلاير السلاح الأقوى لدى الملوك في حربهم ضد الجحيم.',
    ],
    points: [
      [
        'Block, strike back and throw the Shield Saw',
        'Ride a dragon and fight in a giant robot',
        'Larger areas to explore',
      ],
      ['صد الهجمات وردّها وارمِ الدرع المنشار', 'اركب تنينًا وقاتل داخل روبوت عملاق', 'مناطق أوسع للاستكشاف'],
    ],
    gb: 100,
    arabic: true,
    adults: true,
    editions: [1083921, 1221725],
    tags: [ARABIC],
  },
  {
    id: 409710,
    name: ['BioShock: Legacy Edition', 'بايوشوك 1'],
    line: ['A city under the sea where everything went wrong.', 'مدينة تحت البحر ساء فيها كل شيء.'],
    about: [
      'BioShock is a story shooter set in 1960. After a plane crash you find Rapture, a city on the sea floor built for the greatest minds, now full of people changed by their own science.',
      'بايوشوك لعبة تصويب قصصية تدور في 1960. بعد تحطم طائرة تجد رابتشر، مدينة في قاع البحر بُنيت لأعظم العقول، وهي الآن مليئة بمن غيّرهم علمهم.',
    ],
    points: [
      [
        'Powers in one hand, a weapon in the other',
        'One of the most famous stories in games',
        'Big Daddies and Little Sisters',
      ],
      ['قدرات في يد وسلاح في الأخرى', 'من أشهر القصص في الألعاب', 'البيج دادي والأخوات الصغيرات'],
    ],
    gb: 25,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 409720,
    name: ['BioShock 2: Legacy Edition', 'بايوشوك 2'],
    line: ['Return to Rapture inside the suit of a Big Daddy.', 'عد إلى رابتشر داخل بدلة بيج دادي.'],
    about: [
      'BioShock 2 takes place eight years later. You are one of the first Big Daddies and look for the girl you were made to protect, while a new leader controls the city.',
      'تدور بايوشوك 2 بعد ثماني سنوات. أنت من أوائل البيج دادي وتبحث عن الفتاة التي صُنعت لحمايتها، بينما يحكم المدينة قائد جديد.',
    ],
    points: [
      [
        'Use a drill and plasmids together',
        'Choices that decide the ending',
        'Walk on the sea floor outside the city',
      ],
      ['استخدم المثقاب والقدرات معًا', 'قرارات تحدد النهاية', 'امشِ في قاع البحر خارج المدينة'],
    ],
    gb: 25,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 8870,
    name: ['BioShock Infinite: Legacy Edition', 'بايوشوك إنفينيت'],
    line: ['Bring us the girl from the city in the sky.', 'أحضر الفتاة من المدينة التي في السماء.'],
    about: [
      'In BioShock Infinite Booker DeWitt must pay a debt by bringing Elizabeth out of Columbia, a flying city in 1912. She can open doors to other worlds, and many want to keep her.',
      'في بايوشوك إنفينيت على بوكر ديويت سداد دين بإخراج إليزابيث من كولومبيا، مدينة طائرة في 1912. تستطيع فتح أبواب إلى عوالم أخرى، وكثيرون يريدون الاحتفاظ بها.',
    ],
    points: [
      [
        'Ride rails between floating buildings',
        'Elizabeth helps you during fights',
        'A story apart from the first two games',
      ],
      ['تنقّل على القضبان بين المباني الطائرة', 'إليزابيث تساعدك أثناء القتال', 'قصة منفصلة عن أول جزأين'],
    ],
    gb: 20,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 286690,
    name: ['METRO 2033 Redux', 'مترو 2033'],
    line: ['The last people live in the tunnels of Moscow.', 'آخر البشر يعيشون في أنفاق موسكو.'],
    about: [
      'Metro 2033 Redux is based on the book by Dmitry Glukhovsky. Artyom leaves his station for the first time to warn the others of a new danger from the surface.',
      'مترو 2033 ريدكس مبنية على كتاب ديمتري غلوخوفسكي. يترك أرتيوم محطته لأول مرة ليحذّر الآخرين من خطر جديد قادم من السطح.',
    ],
    points: [
      [
        'Bullets are also your money',
        'Watch the air in your gas mask',
        'Better graphics than the 2010 version',
      ],
      ['الرصاص هو أيضًا مالك', 'راقب الهواء في قناع الغاز', 'رسومات أفضل من نسخة 2010'],
    ],
    gb: 20,
    mac: true,
    adults: true,
    tags: [STORY, HORROR, SURVIVAL],
  },
  {
    id: 287390,
    name: ['METRO Last Light Redux', 'مترو لاست لايت'],
    line: ['War is coming to the metro.', 'الحرب قادمة إلى المترو.'],
    about: [
      'Metro Last Light Redux continues Metro 2033. Artyom carries guilt for what he did, and while people fight over a bunker full of weapons he looks for the last of the Dark Ones.',
      'تكمل مترو لاست لايت ريدكس قصة مترو 2033. يحمل أرتيوم ذنب ما فعله، وبينما يتقاتل الناس على ملجأ مليء بالأسلحة يبحث هو عن آخر «المظلمين».',
    ],
    points: [
      [
        'Sneak in the dark or fight in the open',
        'Trips to the poisoned surface',
        'The story add-ons are included',
      ],
      ['تسلّل في الظلام أو قاتل علنًا', 'رحلات إلى السطح المسموم', 'إضافات القصة مضمّنة'],
    ],
    gb: 20,
    mac: true,
    adults: true,
    tags: [STORY, HORROR, SURVIVAL],
  },
  {
    id: 10,
    name: ['Counter-Strike', 'كاونتر سترايك 1.6'],
    line: ['The classic 1.6 that filled every internet café.', '1.6 الكلاسيكية التي ملأت كل مقاهي الإنترنت.'],
    about: [
      'This is the original Counter-Strike, known as 1.6. Two teams meet: one plants a bomb or holds hostages, the other stops them, and every round you buy your weapons with what you earned.',
      'هذه كاونتر سترايك الأصلية المعروفة بـ1.6. يلتقي فريقان: أحدهما يزرع قنبلة أو يحتجز رهائن والآخر يوقفه، وفي كل جولة تشتري أسلحتك بما كسبته.',
    ],
    points: [
      [
        'Famous maps such as Dust II',
        'Runs on almost any computer',
        'Condition Zero is included in this package',
      ],
      ['خرائط شهيرة مثل داست 2', 'تعمل على أي جهاز تقريبًا', 'تضم هذه الحزمة Condition Zero'],
    ],
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 240,
    name: ['Counter-Strike: Source', 'كاونتر سترايك سورس'],
    line: ['The same match, with better graphics and physics.', 'المباراة نفسها برسومات وفيزياء أفضل.'],
    about: [
      'Counter-Strike: Source moved the famous team shooter to the engine of Half-Life 2. The rules are the same: plant or defuse, take or free, one life each round.',
      'نقلت كاونتر سترايك سورس لعبة الفرق الشهيرة إلى محرك Half-Life 2. القواعد نفسها: ازرع أو فكّك، احتجز أو حرّر، وحياة واحدة في كل جولة.',
    ],
    points: [
      ['Servers with many custom maps and modes', 'Practise against bots', 'Runs on older computers'],
      ['سيرفرات بخرائط وأطوار كثيرة من صنع اللاعبين', 'تدرّب ضد البوتات', 'تعمل على الأجهزة القديمة'],
    ],
    tags: [ONLINE],
  },
  {
    id: 238090,
    name: ['Sniper Elite 3', 'سنايبر إيليت 3'],
    line: ['A sniper in the deserts of North Africa.', 'قناص في صحارى شمال أفريقيا.'],
    about: [
      'Sniper Elite 3 follows Karl Fairburne in the Second World War, in Libya, Egypt and Tunisia. You watch, plan and shoot from far away, and the wind and distance change every bullet.',
      'تتبع سنايبر إيليت 3 كارل فيربرن في الحرب العالمية الثانية، في ليبيا ومصر وتونس. تراقب وتخطط وتصوّب من بعيد، والرياح والمسافة تغيّران كل رصاصة.',
    ],
    points: [
      [
        'See your best shots in slow motion',
        'Large maps with many ways through',
        'Hide your shots behind loud noises',
      ],
      ['شاهد أفضل طلقاتك بالحركة البطيئة', 'خرائط كبيرة بطرق كثيرة', 'أخفِ طلقاتك خلف الأصوات العالية'],
    ],
    gb: 18,
    tags: [],
  },
  {
    id: 312660,
    name: ['Sniper Elite 4', 'سنايبر إيليت 4'],
    line: ['Free Italy, one long shot at a time.', 'حرّر إيطاليا بطلقة بعيدة بعد أخرى.'],
    about: [
      'Sniper Elite 4 takes place in Italy in 1943. Karl Fairburne helps the resistance against the Nazis on very large maps, from islands to mountain villages.',
      'تدور سنايبر إيليت 4 في إيطاليا عام 1943. يساعد كارل فيربرن المقاومة ضد النازيين على خرائط كبيرة جدًا من الجزر إلى القرى الجبلية.',
    ],
    points: [
      [
        'Climb, hang and attack from the bushes',
        'Slow-motion camera on your best shots',
        'Traps, mines and silent takedowns',
      ],
      ['تسلّق وتعلّق وهاجم من بين الشجيرات', 'كاميرا بطيئة لأفضل طلقاتك', 'فخاخ وألغام وقضاء صامت على الأعداء'],
    ],
    tags: [],
  },
  {
    id: 1029690,
    name: ['Sniper Elite 5', 'سنايبر إيليت 5'],
    line: ['Stop a secret Nazi plan in France, 1944.', 'أوقف خطة نازية سرية في فرنسا 1944.'],
    about: [
      'In Sniper Elite 5 Karl Fairburne lands in France before D-Day and finds Project Kraken, a plan that could change the war. The maps are built from real places.',
      'في سنايبر إيليت 5 ينزل كارل فيربرن في فرنسا قبل يوم الإنزال ويكتشف مشروع كراكن، خطة قد تغيّر الحرب. والخرائط مبنية على أماكن حقيقية.',
    ],
    points: [
      [
        'Another player can enter your mission as a sniper',
        'The story in two-player online co-op',
        'Change every part of your weapons',
      ],
      ['قد يدخل لاعب آخر مهمتك كقناص ضدك', 'القصة تعاونيًا أونلاين للاعبين اثنين', 'غيّر كل جزء في أسلحتك'],
    ],
    gb: 85,
    tags: [COOP, ONLINE],
  },
  {
    id: 2169200,
    name: ['Sniper Elite: Resistance', 'سنايبر إيليت: ريزستانس'],
    line: ['A new agent joins the French Resistance.', 'عميل جديد ينضم إلى المقاومة الفرنسية.'],
    about: [
      'Sniper Elite: Resistance happens at the same time as Sniper Elite 5, with another hero. Harry Hawker works far behind the lines in occupied France against a secret weapon.',
      'تدور سنايبر إيليت: ريزستانس في وقت سنايبر إيليت 5 نفسه لكن ببطل آخر. يعمل هاري هوكر خلف الخطوط في فرنسا المحتلة ضد سلاح سري.',
    ],
    points: [
      [
        'Large missions with your own path',
        'Two-player online co-op',
        'Propaganda missions as a Resistance fighter',
      ],
      ['مهام كبيرة بطريق تختاره', 'لعب تعاوني أونلاين للاعبين اثنين', 'مهام خاصة كمقاتل في المقاومة'],
    ],
    gb: 95,
    tags: [COOP, ONLINE],
  },
  {
    id: 70,
    name: ['Half-Life', 'هاف لايف 1'],
    line: [
      'An experiment fails, and Gordon Freeman has to get out.',
      'تجربة تفشل، وعلى غوردون فريمان أن يخرج.',
    ],
    about: [
      'Half-Life changed shooters in 1998 by telling its story without stopping the game. Scientist Gordon Freeman fights through the Black Mesa laboratory after creatures from another world arrive.',
      'غيّرت هاف لايف ألعاب التصويب في 1998 بأن حكت قصتها دون إيقاف اللعب. يشق العالِم غوردون فريمان طريقه في مختبر بلاك ميسا بعد وصول مخلوقات من عالم آخر.',
    ],
    points: [
      ['Puzzles between the fights', 'The famous crowbar', 'Runs on almost any computer'],
      ['ألغاز بين المعارك', 'العتلة الشهيرة', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [STORY, ONLINE],
  },
  {
    id: 220,
    name: ['Half-Life 2', 'هاف لايف 2'],
    line: ['Gordon Freeman wakes up in a world that has lost.', 'غوردون فريمان يستيقظ في عالم خسر.'],
    about: [
      'Half-Life 2 is one of the most praised shooters ever made. An alien empire rules Earth from City 17, and Gordon Freeman and Alyx Vance lead people against it.',
      'هاف لايف 2 من أكثر ألعاب التصويب إشادة على الإطلاق. تحكم إمبراطورية فضائية الأرض من سيتي 17، ويقود غوردون فريمان وأليكس فانس الناس ضدها.',
    ],
    points: [
      [
        'The Gravity Gun turns any object into a weapon',
        'Each chapter plays differently',
        'Runs on older computers',
      ],
      ['مسدس الجاذبية يحوّل أي شيء إلى سلاح', 'كل فصل له أسلوب لعب مختلف', 'تعمل على الأجهزة القديمة'],
    ],
    editions: [36],
    tags: [STORY],
  },
  {
    id: 400,
    name: ['Portal', 'بورتال 1'],
    line: ['Two holes, one puzzle and a computer that lies.', 'فتحتان ولغز وكمبيوتر يكذب.'],
    about: [
      'In Portal you wake up in a laboratory with a gun that makes doorways. Go in through one and come out of the other to pass the tests of GLaDOS, who promises you cake.',
      'في بورتال تستيقظ في مختبر ومعك جهاز يصنع فتحات. ادخل من واحدة واخرج من الأخرى لتجتاز اختبارات GLaDOS التي تعدك بكعكة.',
    ],
    points: [
      ['Simple to understand, clever to solve', 'Dark humour from start to finish', 'Short: a few hours'],
      ['سهلة الفهم وذكية الحل', 'سخرية من البداية إلى النهاية', 'قصيرة: بضع ساعات'],
    ],
    editions: [515],
    tags: [STORY],
  },
  {
    id: 620,
    name: ['Portal 2', 'بورتال 2'],
    line: ['More tests, more jokes, and a friend to help.', 'اختبارات أكثر ونكات أكثر وصديق يساعدك.'],
    about: [
      'Portal 2 returns to the ruined laboratory many years later. New tools such as gels and light bridges make new puzzles, and a separate story is made for two players.',
      'تعود بورتال 2 إلى المختبر المدمر بعد سنوات طويلة. أدوات جديدة مثل السوائل وجسور الضوء تصنع ألغازًا جديدة، وهناك قصة منفصلة للاعبين اثنين.',
    ],
    points: [
      [
        'Co-op online or on the same screen',
        'Make and share your own puzzles',
        'One of the best rated games on Steam',
      ],
      ['تعاون أونلاين أو على نفس الشاشة', 'اصنع ألغازك وشاركها', 'من أعلى الألعاب تقييمًا على ستيم'],
    ],
    gb: 8,
    editions: [7877],
    tags: [STORY, COOP],
  },
  {
    id: 201810,
    name: ['Wolfenstein: The New Order', 'ولفنشتاين: ذا نيو أوردر'],
    line: ['The war is lost. Blazkowicz does not accept it.', 'الحرب خُسرت، وبلازكوفيتش لا يقبل بذلك.'],
    about: [
      'Wolfenstein: The New Order imagines a 1960 in which the Nazis won the war. B.J. Blazkowicz wakes from a coma of fourteen years and joins the resistance.',
      'تتخيل ولفنشتاين: ذا نيو أوردر عام 1960 بعد أن كسب النازيون الحرب. يستيقظ بلازكوفيتش من غيبوبة دامت أربعة عشر عامًا وينضم إلى المقاومة.',
    ],
    points: [
      [
        'Carry two big weapons at once',
        'Sneak and take out commanders first',
        'A strong story with one choice that changes it',
      ],
      ['احمل سلاحين كبيرين معًا', 'تسلّل واقضِ على القادة أولًا', 'قصة قوية بقرار يغيّرها'],
    ],
    gb: 50,
    adults: true,
    editions: [41691],
    tags: [STORY],
  },
  {
    id: 350080,
    name: ['Wolfenstein: The Old Blood', 'ولفنشتاين: ذي أولد بلود'],
    line: ['Break out of a Nazi castle in 1946.', 'اهرب من قلعة نازية في 1946.'],
    about: [
      'The Old Blood is a separate story that takes place before The New Order. Blazkowicz enters Castle Wolfenstein to steal a secret document, and things soon turn strange.',
      'ذي أولد بلود قصة منفصلة تدور قبل ذا نيو أوردر. يدخل بلازكوفيتش قلعة ولفنشتاين ليسرق وثيقة سرية، وسرعان ما تصبح الأمور غريبة.',
    ],
    points: [
      ['Eight chapters in two parts', 'Climb and fight with a metal pipe', 'Does not need The New Order'],
      ['ثمانية فصول في جزأين', 'تسلّق وقاتل بأنبوب معدني', 'لا تحتاج إلى ذا نيو أوردر'],
    ],
    gb: 38,
    adults: true,
    editions: [62499],
    tags: [STORY],
  },
  {
    id: 612880,
    name: ['Wolfenstein II: The New Colossus', 'ولفنشتاين 2'],
    line: ['Start the second American revolution.', 'ابدأ الثورة الأمريكية الثانية.'],
    about: [
      'Wolfenstein II takes place in America in 1961, under Nazi rule. B.J. is badly hurt, but he travels the country in a stolen submarine to gather people for a revolt.',
      'تدور ولفنشتاين 2 في أمريكا عام 1961 تحت حكم النازيين. إصابة بلازكوفيتش خطيرة، لكنه يسافر في غواصة مسروقة ليجمع الناس لثورة.',
    ],
    points: [
      ['Any two weapons together', 'A wild story with moving moments', 'Hunt commanders after the story'],
      ['أي سلاحين معًا', 'قصة مجنونة بلحظات مؤثرة', 'طارد القادة بعد القصة'],
    ],
    gb: 55,
    adults: true,
    tags: [STORY],
  },
  {
    id: 1250,
    name: ['Killing Floor', 'كيلينغ فلور 1'],
    line: ['Hold out against waves of monsters with your friends.', 'اصمد مع أصدقائك أمام أمواج الوحوش.'],
    about: [
      'Killing Floor is a co-op horror shooter for up to six players. Failed experiments have taken over Britain, and your team fights wave after wave, buying better weapons in between.',
      'كيلينغ فلور لعبة تصويب ورعب تعاونية حتى ستة لاعبين. سيطرت تجارب فاشلة على بريطانيا، ويقاتل فريقك موجة بعد موجة ويشتري أسلحة أفضل بينها.',
    ],
    points: [
      ['Classes that level up as you play', 'A giant boss at the end', 'Runs on older computers'],
      ['فئات تتطور مع اللعب', 'زعيم عملاق في النهاية', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 2,
    mac: true,
    adults: true,
    tags: [HORROR, ONLINE],
  },
  {
    id: 232090,
    name: ['Killing Floor 2', 'كيلينغ فلور 2'],
    line: ['Six players, endless Zeds and heavy metal.', 'ستة لاعبين وزومبي بلا نهاية وموسيقى ميتال.'],
    about: [
      'Killing Floor 2 takes the fight to the rest of Europe. Up to six players stand together against waves of clones called Zeds, with weapons from knives to microwave guns.',
      'تنقل كيلينغ فلور 2 القتال إلى بقية أوروبا. يقف حتى ستة لاعبين معًا أمام أمواج من المستنسخين، بأسلحة من السكاكين إلى مدافع الميكروويف.',
    ],
    points: [
      [
        'Ten classes with their own skills',
        'Play as the Zeds against people',
        'Short matches, good with friends',
      ],
      ['عشر فئات لكل منها مهاراتها', 'العب بالزومبي ضد لاعبين آخرين', 'مباريات قصيرة ممتازة مع الأصدقاء'],
    ],
    gb: 80,
    adults: true,
    tags: [HORROR, COOP, ONLINE],
  },
  {
    id: 55150,
    name: ['Warhammer 40,000: Space Marine - Anniversary Edition', 'وارهامر 40,000: سبيس مارين 1'],
    line: ['Captain Titus against an army of orks.', 'الكابتن تيتوس ضد جيش من الأورك.'],
    about: [
      'Space Marine is a third-person action game in the world of Warhammer 40,000. Captain Titus of the Ultramarines lands on a factory planet to save it from an ork invasion.',
      'سبيس مارين لعبة أكشن من منظور الشخص الثالث في عالم وارهامر 40,000. ينزل الكابتن تيتوس من الألترامارينز على كوكب مصانع لينقذه من غزو الأورك.',
    ],
    points: [
      [
        'Shoot and cut without taking cover',
        'Chainswords, hammers and jump packs',
        'The story before Space Marine 2',
      ],
      ['صوّب واقطع دون اختباء', 'مناشير قتالية ومطارق وحقائب قفز', 'القصة التي تسبق سبيس مارين 2'],
    ],
    gb: 20,
    adults: true,
    tags: [],
  },
  {
    id: 2183900,
    name: ['Warhammer 40,000: Space Marine 2', 'وارهامر 40,000: سبيس مارين 2'],
    line: ['Hold the line against thousands of Tyranids.', 'اصمد أمام آلاف التيرانيد.'],
    about: [
      'In Space Marine 2 Titus returns to face the Tyranid swarm. Whole walls of enemies come at you, and two friends can play the story with you.',
      'في سبيس مارين 2 يعود تيتوس ليواجه سرب التيرانيد. تأتي نحوك جدران كاملة من الأعداء، ويمكن لصديقين لعب القصة معك.',
    ],
    points: [
      [
        'The story alone or with two others online',
        'Separate co-op missions with six classes',
        'Matches between players',
      ],
      ['القصة وحدك أو مع اثنين أونلاين', 'مهام تعاونية منفصلة بست فئات', 'مباريات بين اللاعبين'],
    ],
    gb: 75,
    adults: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 2005010,
    name: ['Warhammer 40,000: Boltgun', 'وارهامر 40,000: بولتغن 1'],
    line: [
      'A 90s shooter with the gun of a Space Marine.',
      'لعبة تصويب بأسلوب التسعينيات بسلاح السبيس مارين.',
    ],
    about: [
      'Boltgun looks and plays like the shooters of the 90s. You are an Ultramarine who hunts heretics and demons on the forge world of Graia, at high speed.',
      'تبدو بولتغن وتُلعب مثل ألعاب التصويب في التسعينيات. أنت ألترامارين يطارد المهرطقين والشياطين على عالم غرايا بسرعة عالية.',
    ],
    points: [
      [
        'Pixel graphics with modern speed',
        'A button only for shouting at enemies',
        'Works well on simple computers',
      ],
      ['رسومات بكسل بسرعة حديثة', 'زر مخصص للصراخ في وجه الأعداء', 'تعمل جيدًا على الأجهزة البسيطة'],
    ],
    gb: 5,
    tags: [],
  },
  {
    id: 3115160,
    name: ['Warhammer 40,000: Boltgun 2', 'وارهامر 40,000: بولتغن 2'],
    line: ['Two heroes and even more heretics.', 'بطلان ومهرطقون أكثر.'],
    about: [
      'Boltgun 2 continues the fast retro shooter. You choose between the Ultramarine Malum Caedo and the Sister of Battle Nyra Veyrath, with new enemies and weapons.',
      'تكمل بولتغن 2 لعبة التصويب السريعة بالأسلوب القديم. تختار بين الألترامارين مالوم كايدو والأخت المحاربة نيرا فيراث، بأعداء وأسلحة جديدة.',
    ],
    points: [
      ['Two characters who play differently', 'New ways to finish enemies', 'Pixel graphics and high speed'],
      ['شخصيتان بأسلوبين مختلفين', 'طرق جديدة للقضاء على الأعداء', 'رسومات بكسل وسرعة عالية'],
    ],
    gb: 13,
    tags: [],
  },
  {
    id: 362890,
    name: ['Black Mesa', 'بلاك ميسا'],
    line: ['Half-Life, built again by its fans.', 'هاف لايف مبنية من جديد بأيدي محبيها.'],
    about: [
      'Black Mesa is a complete new version of the first Half-Life. Gordon Freeman has to leave a laboratory where an experiment opened a door to another world.',
      'بلاك ميسا نسخة جديدة كاملة من هاف لايف الأولى. على غوردون فريمان الخروج من مختبر فتحت فيه تجربة بابًا إلى عالم آخر.',
    ],
    points: [
      [
        'New graphics, sound and voices',
        'The world of Xen is much larger and prettier',
        'The best way to play the first story today',
      ],
      ['رسومات وصوت وأداء جديد', 'عالم زن أكبر وأجمل بكثير', 'أفضل طريقة للعب القصة الأولى اليوم'],
    ],
    gb: 35,
    tags: [STORY, ONLINE],
  },
  {
    id: 1237970,
    name: ['Titanfall 2', 'تايتان فول 2'],
    line: ['A pilot, a giant robot and a real friendship.', 'طيار وروبوت عملاق وصداقة حقيقية.'],
    about: [
      'Titanfall 2 has one of the best shooter stories. Jack Cooper is a simple soldier who suddenly has to work with BT-7274, a Titan that lost its pilot.',
      'في تايتان فول 2 واحدة من أفضل قصص ألعاب التصويب. جاك كوبر جندي بسيط عليه فجأة العمل مع BT-7274، تايتان فقد طياره.',
    ],
    points: [
      [
        'Run on walls and jump twice',
        'Call your Titan from the sky',
        'Online battles between pilots and Titans',
      ],
      ['اركض على الجدران واقفز مرتين', 'استدعِ التايتان من السماء', 'معارك أونلاين بين الطيارين والتايتان'],
    ],
    gb: 45,
    account: 'EA',
    tags: [STORY, ONLINE],
  },
  {
    id: 581320,
    name: ['Insurgency: Sandstorm', 'إنسيرجنسي: ساندستورم'],
    line: ['One bullet is enough, so move with care.', 'رصاصة واحدة تكفي، فتحرك بحذر.'],
    about: [
      'Insurgency: Sandstorm is a realistic team shooter. There is no number of bullets on the screen and no easy healing: you listen, talk to your team and check each corner.',
      'إنسيرجنسي: ساندستورم لعبة تصويب جماعية واقعية. لا عدد للرصاص على الشاشة ولا علاج سهل: تستمع وتتحدث مع فريقك وتفحص كل زاوية.',
    ],
    points: [
      [
        'Team matches against other players',
        'Co-op missions against the computer',
        'Change your weapons with many parts',
      ],
      ['مباريات جماعية ضد لاعبين آخرين', 'مهام تعاونية ضد الكمبيوتر', 'عدّل أسلحتك بقطع كثيرة'],
    ],
    gb: 40,
    adults: true,
    editions: [329018, 632434, 1362435],
    tags: [ONLINE, COOP],
  },
  {
    id: 107410,
    name: ['Arma 3', 'آرما 3'],
    line: ['War as it really is: large, slow and dangerous.', 'الحرب كما هي: كبيرة وبطيئة وخطيرة.'],
    about: [
      'Arma 3 is a military game on huge open islands. You can be a soldier on foot, a tank driver or a pilot, follow the campaign or build your own missions.',
      'آرما 3 لعبة عسكرية على جزر مفتوحة ضخمة. يمكنك أن تكون جنديًا أو سائق دبابة أو طيارًا، وتتبع الحملة أو تصنع مهامك.',
    ],
    points: [
      [
        'Thousands of free mods and missions',
        'An editor to make your own battles',
        'Best with a group online',
      ],
      ['آلاف التعديلات والمهام المجانية', 'محرر لصنع معاركك', 'الأفضل مع مجموعة أونلاين'],
    ],
    gb: 50,
    mac: true,
    adults: true,
    tags: [ONLINE, COOP, OPEN],
  },
  {
    id: 686810,
    name: ['Hell Let Loose', 'هيل لت لوس'],
    line: ['Fifty against fifty in the Second World War.', 'خمسون ضد خمسين في الحرب العالمية الثانية.'],
    about: [
      'Hell Let Loose is a serious online shooter for 100 players. Tanks, artillery and soldiers fight over a front line that moves, and officers talk and plan with their men.',
      'هيل لت لوس لعبة تصويب أونلاين جادة لـ100 لاعب. تتقاتل الدبابات والمدفعية والجنود على جبهة تتحرك، ويتحدث الضباط ويخططون مع رجالهم.',
    ],
    points: [
      [
        'Maps made from real places such as Omaha Beach',
        'Fourteen roles, from medic to commander',
        'Teamwork wins, not only aim',
      ],
      [
        'خرائط من أماكن حقيقية مثل شاطئ أوماها',
        'أربعة عشر دورًا من المسعف إلى القائد',
        'العمل الجماعي يفوز وليس التصويب وحده',
      ],
    ],
    gb: 60,
    tags: [ONLINE],
  },
  {
    id: 1229490,
    name: ['ULTRAKILL', 'ألتراكيل'],
    line: ['Humans are gone. Blood is fuel. Hell is full.', 'انتهى البشر، والدم وقود، والجحيم ممتلئ.'],
    about: [
      'ULTRAKILL is a very fast shooter in the look of the 90s. You are a machine that runs on blood, so you heal by staying close to your enemies, and the game grades your style.',
      'ألتراكيل لعبة تصويب سريعة جدًا بشكل التسعينيات. أنت آلة تعمل بالدم، فتستعيد صحتك بالبقاء قرب أعدائك، وتقيّم اللعبة أسلوبك.',
    ],
    points: [
      [
        'Throw coins and shoot them to hit around corners',
        'Great bosses and music',
        'New chapters are still being added',
      ],
      ['ارمِ العملات وصوّب عليها لتصيب خلف الزوايا', 'زعماء وموسيقى رائعان', 'ما زالت تُضاف فصول جديدة'],
    ],
    gb: 3,
    tags: [],
  },
  {
    id: 668580,
    name: ['Atomic Heart', 'أتوميك هارت'],
    line: [
      'A Soviet dream where the robots turned on people.',
      'حلم سوفييتي انقلبت فيه الروبوتات على البشر.',
    ],
    about: [
      'Atomic Heart takes place in a different 1955 in which the Soviet Union has robots for everything. Agent P-3 is sent to a research centre where the machines have started to kill.',
      'تدور أتوميك هارت في عام 1955 مختلف يملك فيه الاتحاد السوفييتي روبوتات لكل شيء. يُرسل العميل P-3 إلى مركز أبحاث بدأت فيه الآلات بالقتل.',
    ],
    points: [
      [
        'A glove that talks, freezes and lifts enemies',
        'Axes, shotguns and strange energy weapons',
        'A look that no other game has',
      ],
      ['قفاز يتحدث ويجمّد الأعداء ويرفعهم', 'فؤوس وبنادق وأسلحة طاقة غريبة', 'شكل لا تملكه أي لعبة أخرى'],
    ],
    gb: 90,
    adults: true,
    tags: [STORY],
  },
  {
    id: 976730,
    name: ['Halo: The Master Chief Collection', 'هيلو: ماستر شيف كوليكشن'],
    line: ['Six Halo games in one collection.', 'ست ألعاب هيلو في مجموعة واحدة.'],
    about: [
      'The Master Chief Collection has Halo Reach, Halo 1, 2, 3, ODST and 4. It is the full story of the Master Chief and his war against the Covenant.',
      'تضم المجموعة هيلو ريتش وهيلو 1 و2 و3 وODST و4. وهي القصة الكاملة للماستر شيف وحربه ضد الكوفننت.',
    ],
    points: [
      [
        'Six campaigns, alone or with friends online',
        'Online matches on more than 120 maps',
        'Old and new graphics in the first two games',
      ],
      [
        'ست حملات وحدك أو مع أصدقائك أونلاين',
        'مباريات أونلاين على أكثر من 120 خريطة',
        'رسومات قديمة وجديدة في أول جزأين',
      ],
    ],
    gb: 43,
    adults: true,
    account: 'Microsoft',
    tags: [STORY, ONLINE, COOP],
  },
  {
    id: 1808500,
    name: ['ARC Raiders', 'آرك ريدرز'],
    line: ['Go up, take what you can, and get home alive.', 'اصعد وخذ ما تستطيع وعُد حيًا.'],
    about: [
      'In ARC Raiders people live under the ground because machines called ARC rule the surface. You go up alone or in a team of three, look for useful things and leave before you lose them.',
      'في آرك ريدرز يعيش الناس تحت الأرض لأن آلات اسمها ARC تحكم السطح. تصعد وحدك أو ضمن فريق من ثلاثة وتبحث عن أشياء مفيدة وترحل قبل أن تخسرها.',
    ],
    points: [
      [
        'Other players may help you or attack you',
        'Build better gear in your workshop',
        'It needs an internet connection to play',
      ],
      ['قد يساعدك اللاعبون الآخرون أو يهاجمونك', 'اصنع معدات أفضل في ورشتك', 'تحتاج إلى الإنترنت للعب'],
    ],
    tags: [ONLINE, COOP],
  },
  {
    id: 1643320,
    name: ['S.T.A.L.K.E.R. 2: Heart of Chornobyl', 'ستوكر 2'],
    line: ['Enter the Zone, if you are sure.', 'ادخل المنطقة إن كنت متأكدًا.'],
    about: [
      'S.T.A.L.K.E.R. 2 takes place in the closed land around Chornobyl. Skif comes for answers and finds mutants, strange forces and groups of people who all want something from him.',
      'تدور ستوكر 2 في الأرض المغلقة حول تشورنوبيل. يأتي سكيف بحثًا عن إجابات فيجد متحولين وقوى غريبة وجماعات يريد كل منها شيئًا منه.',
    ],
    points: [
      [
        'One huge open world without breaks',
        'Hunger, wounds and radiation',
        'Choices that lead to several endings',
      ],
      ['عالم مفتوح ضخم دون انقطاع', 'جوع وجروح وإشعاع', 'قرارات تقود إلى نهايات متعددة'],
    ],
    gb: 160,
    arabic: true,
    adults: true,
    editions: [1175936, 1175937, 1175938],
    tags: [OPEN, STORY, SURVIVAL, HORROR, ARABIC],
  },
  {
    id: 3932890,
    name: ['Escape from Tarkov', 'إسكيب فروم تاركوف'],
    line: ['Go in, take what you can, and get out alive.', 'ادخل، خذ ما تستطيع، واخرج حيًا.'],
    about: [
      'Escape from Tarkov is a very hard and realistic shooter. You enter a raid with your own gear and look for more, but if you die before the exit you lose what you carried.',
      'إسكيب فروم تاركوف لعبة تصويب واقعية وصعبة جدًا. تدخل الغارة بمعداتك وتبحث عن المزيد، لكن إن متّ قبل المخرج خسرت ما تحمله.',
    ],
    points: [
      [
        'Weapons you build part by part',
        'Real players and Scavs in every raid',
        'Alone or with your group online',
      ],
      ['أسلحة تركّبها قطعة قطعة', 'لاعبون حقيقيون وسكافز في كل غارة', 'وحدك أو مع مجموعتك أونلاين'],
    ],
    gb: 80,
    account: 'Battlestate Games',
    tags: [ONLINE],
  },
  {
    id: 2272360,
    name: ['Warhammer 40,000: Dawn of War IV', 'وارهامر 40,000: داون أوف وور 4'],
    line: ['Lead whole armies in the dark far future.', 'قُد جيوشًا كاملة في مستقبل بعيد مظلم.'],
    about: [
      'Dawn of War IV brings the strategy series back to its roots. Build your base, lead one of four armies and win huge battles in a campaign of more than 70 missions.',
      'تعيد داون أوف وور 4 سلسلة الاستراتيجية إلى جذورها. ابنِ قاعدتك، وقُد واحدًا من أربعة جيوش، واربح معارك ضخمة في حملة من أكثر من 70 مهمة.',
    ],
    points: [
      [
        'The Adeptus Mechanicus for the first time in the series',
        'Play Last Stand and Skirmish again and again',
        'With friends or against players online',
      ],
      [
        'الأديبتوس ميكانيكوس لأول مرة في السلسلة',
        'العب طوري Last Stand وSkirmish مرات كثيرة',
        'مع أصدقائك أو ضد لاعبين أونلاين',
      ],
    ],
    gb: 125,
    tags: [COOP, ONLINE],
  },
  {
    id: 1361210,
    name: ['Warhammer 40,000: Darktide', 'وارهامر 40,000: داركتايد'],
    line: ['Four friends against an endless crowd of enemies.', 'أربعة أصدقاء ضد حشود لا تنتهي.'],
    about: [
      'In Darktide you and up to three others fight through the city of Tertium, which has fallen to a dark enemy. Every mission is a storm of guns, axes and chainswords.',
      'في داركتايد تقاتل أنت وثلاثة آخرون عبر مدينة تيرتيوم التي سقطت في يد عدو مظلم. كل مهمة عاصفة من الأسلحة والفؤوس وسيوف المناشير.',
    ],
    points: [
      [
        'Made for playing in a team online',
        'Different classes, each with its own style',
        'From the makers of Vermintide',
      ],
      ['مصممة للعب في فريق أونلاين', 'فئات مختلفة لكل منها أسلوبها', 'من صنّاع Vermintide'],
    ],
    gb: 100,
    tags: [COOP],
  },
  {
    id: 3010850,
    name: ['Gears of War: E-Day', 'جيرز أوف وور: إي داي'],
    line: ['The first day of the war, when the ground opened.', 'اليوم الأول من الحرب، يوم انشقت الأرض.'],
    about: [
      'Gears of War: E-Day goes back 14 years before the first game. Marcus Fenix and Dom Santiago fight in a city as the Locust come up from under the ground.',
      'تعود جيرز أوف وور: إي داي 14 عامًا قبل اللعبة الأولى. يقاتل ماركوس فينيكس ودوم سانتياغو في مدينة يخرج إليها اللوكست من تحت الأرض.',
    ],
    points: [
      [
        'The story alone or with up to four players online',
        'Horde Siege: hold on against wave after wave',
        'A good start if you never played the series',
      ],
      [
        'القصة وحدك أو حتى أربعة لاعبين أونلاين',
        'طور Horde Siege: اصمد أمام موجة بعد موجة',
        'بداية مناسبة إن لم تلعب السلسلة من قبل',
      ],
    ],
    gb: 115,
    arabic: true,
    adults: true,
    tags: [STORY, COOP, ONLINE, ARABIC],
  },
  {
    id: 2806050,
    name: ['Halo: Campaign Evolved', 'هيلو: كامبين إيفولفد'],
    line: ['The first Halo story, built again for today.', 'قصة هيلو الأولى، مبنية من جديد لأيامنا.'],
    about: [
      'Halo: Campaign Evolved is a remake of the story of the first Halo. The Master Chief crashes on a strange ring in space and helps the humans who are left fight the Covenant.',
      'هيلو: كامبين إيفولفد نسخة جديدة من قصة هيلو الأولى. تتحطم سفينة ماستر شيف على حلقة غامضة في الفضاء، فيساعد البشر الباقين على قتال الكوفننت.',
    ],
    points: [
      [
        'Three new missions with Sergeant Johnson',
        'Up to four players online',
        'Firefight: waves of enemies with friends',
      ],
      [
        'ثلاث مهام جديدة مع الرقيب جونسون',
        'حتى أربعة لاعبين أونلاين',
        'طور Firefight: موجات أعداء مع أصدقائك',
      ],
    ],
    gb: 100,
    account: 'Microsoft',
    tags: [STORY, COOP],
  },
  {
    id: 3595270,
    name: ['Call of Duty: Modern Warfare III', 'كول أوف ديوتي: مودرن وورفير 3'],
    line: ['Captain Price against his worst enemy.', 'الكابتن برايس ضد أخطر أعدائه.'],
    about: [
      'Modern Warfare III goes on right after Modern Warfare II. Captain Price and Task Force 141 try to stop Makarov, and online you play fast matches or fight zombies.',
      'تكمل مودرن وورفير 3 مباشرة بعد مودرن وورفير 2. يحاول الكابتن برايس وقوة المهام 141 إيقاف ماكاروف، وأونلاين تخوض مباريات سريعة أو تقاتل الزومبي.',
    ],
    points: [
      ['A story to play alone', 'Fast online matches', 'Arabic is supported'],
      ['قصة تلعبها وحدك', 'مباريات أونلاين سريعة', 'تدعم اللغة العربية'],
    ],
    arabic: true,
    adults: true,
    account: 'Activision',
    tags: [STORY, ONLINE, COOP, ARABIC],
  },
  {
    id: 221100,
    name: ['DayZ', 'داي زي'],
    line: ['One life, a big world, and nobody to trust.', 'حياة واحدة وعالم كبير ولا أحد تثق به.'],
    about: [
      'In DayZ you wake up with almost nothing in a land full of infected people. Find food, water and a weapon, and decide if the player in front of you is a friend.',
      'في داي زي تستيقظ بلا شيء تقريبًا في أرض مليئة بالمصابين. ابحث عن الطعام والماء والسلاح، وقرر هل اللاعب الذي أمامك صديق.',
    ],
    points: [
      [
        'If you die, you begin again from zero',
        'Large maps shared with many players',
        'Every meeting is a new story',
      ],
      ['إن متّ تبدأ من الصفر', 'خرائط كبيرة مع لاعبين كثيرين', 'كل لقاء قصة جديدة'],
    ],
    gb: 25,
    adults: true,
    tags: [SURVIVAL, OPEN, ONLINE],
  },
  {
    id: 3065800,
    name: ['Marathon', 'ماراثون'],
    line: ['Every run into the dark can make you stronger.', 'كل جولة في المجهول قد تجعلك أقوى.'],
    about: [
      'Marathon is an online shooter by Bungie on the strange world of Tau Ceti IV. Choose a body for your Runner, go in for treasure and weapons, and get out before others stop you.',
      'ماراثون لعبة تصويب أونلاين من Bungie على عالم تاو سيتي 4 الغريب. اختر جسدًا للعدّاء، وادخل بحثًا عن الغنائم والأسلحة، واخرج قبل أن يوقفك الآخرون.',
    ],
    points: [
      ['Shells with their own abilities', 'Alone or in a crew', 'Weapons you change to fit you'],
      ['أجساد لكل منها قدراتها', 'وحدك أو ضمن فريق', 'أسلحة تعدّلها على ذوقك'],
    ],
    tags: [ONLINE],
  },
  {
    id: 2221490,
    name: ["Tom Clancy's The Division 2", 'توم كلانسي: ذا ديفيجن 2'],
    line: ['Save Washington, street by street.', 'أنقذ واشنطن شارعًا بعد شارع.'],
    about: [
      'In The Division 2 you are an agent in Washington, D.C. after a terrible illness. Fight from cover, help the people who are left and build an agent with your own gear.',
      'في ذا ديفيجن 2 أنت عميل في واشنطن بعد وباء رهيب. قاتل من خلف السواتر، وساعد الناجين، وابنِ عميلًا بمعداتك الخاصة.',
    ],
    points: [
      [
        'An open city that changes with the weather and the fights',
        'Missions with up to three friends',
        'A lot to do after the story ends',
      ],
      ['مدينة مفتوحة تتغير مع الطقس والمعارك', 'مهام مع حتى ثلاثة أصدقاء', 'الكثير لتفعله بعد نهاية القصة'],
    ],
    gb: 77,
    arabic: true,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, COOP, ONLINE, ARABIC],
  },
  {
    id: 1272080,
    name: ['PAYDAY 3', 'باي داي 3'],
    line: ['Plan the robbery, then see it all go wrong.', 'خطّط للسرقة ثم شاهد كل شيء ينقلب.'],
    about: [
      'In PAYDAY 3 up to four players rob banks and rich places in New York. Go in quietly, or put on the mask and fight your way out with the bags.',
      'في باي داي 3 يسرق حتى أربعة لاعبين البنوك والأماكن الفاخرة في نيويورك. ادخل بهدوء، أو ضع القناع وقاتل حتى تخرج بالحقائب.',
    ],
    points: [
      [
        'Quiet or loud: every robbery has more than one way',
        'Build your own robber with skills and looks',
        'Best with friends online',
      ],
      ['بهدوء أو بضجة: لكل سرقة أكثر من طريقة', 'كوّن لصّك بمهاراته وشكله', 'أجمل مع أصدقائك أونلاين'],
    ],
    gb: 45,
    adults: true,
    tags: [COOP],
  },
  {
    id: 699130,
    name: ['World War Z', 'وورلد وور زي'],
    line: ['Hundreds of zombies, four friends, one way out.', 'مئات الزومبي وأربعة أصدقاء ومخرج واحد.'],
    about: [
      'World War Z is a shooter for up to four players. Hundreds of fast zombies run at you together and climb over each other to reach you.',
      'وورلد وور زي لعبة تصويب لحتى أربعة لاعبين. يهجم عليك مئات الزومبي السريعين معًا ويتسلقون بعضهم ليصلوا إليك.',
    ],
    points: [
      [
        'Classes with their own skills',
        'Seen from behind or through your own eyes',
        'With friends, or alone with computer players',
      ],
      ['فئات لكل منها مهاراتها', 'منظور من الخلف أو بعينيك', 'مع أصدقائك أو وحدك مع لاعبي الكمبيوتر'],
    ],
    gb: 50,
    tags: [COOP, ONLINE],
  },
  {
    id: 3156770,
    name: ['Witchfire', 'ويتش فاير'],
    line: ['Hunt the witch with guns and dark magic.', 'طارد الساحرة بالأسلحة والسحر المظلم.'],
    about: [
      'Witchfire is a dark fantasy shooter from the people behind Painkiller and Bulletstorm. You hunt a powerful witch, and after each trip you go home stronger or lose what you found.',
      'ويتش فاير لعبة تصويب خيالية مظلمة من صنّاع Painkiller وBulletstorm. تطارد ساحرة قوية، وبعد كل رحلة تعود أقوى أو تخسر ما وجدته.',
    ],
    points: [
      [
        'Strong guns together with spells',
        'Go on, or go home while you can',
        'A game to play alone',
        'Still in early access: the makers keep adding to it',
      ],
      [
        'أسلحة قوية مع تعاويذ',
        'أكمل أو عد ما دمت تستطيع',
        'لعبة تلعبها وحدك',
        'ما زالت في الوصول المبكر: يواصل صنّاعها الإضافة إليها',
      ],
    ],
    gb: 55,
    tags: [RPG],
  },
  {
    id: 304390,
    name: ['FOR HONOR', 'فور أونر'],
    line: ['Knights, samurai and Vikings on one field.', 'فرسان وساموراي وفايكنغ في ساحة واحدة.'],
    about: [
      'FOR HONOR is a game of sword fights where you choose the side of every strike and block. Learn a hero well and meet other players, one against one or four against four.',
      'فور أونر لعبة مبارزة تختار فيها اتجاه كل ضربة وصدّة. أتقن بطلًا وقابل لاعبين آخرين، واحدًا ضد واحد أو أربعة ضد أربعة.',
    ],
    points: [
      [
        'Many heroes with their own weapons',
        'Skill decides, not only speed',
        'A story mode and battles online',
      ],
      ['أبطال كثيرون لكل منهم سلاحه', 'المهارة تحسم لا السرعة وحدها', 'طور قصة ومعارك أونلاين'],
    ],
    gb: 90,
    adults: true,
    account: 'Ubisoft',
    tags: [FIGHT, ONLINE, COOP],
  },
];
