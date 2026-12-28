import { ARABIC, COOP, FIGHT, ONLINE, OPEN, RPG, STORY, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const ROLE_PLAYING_GAMES: WrittenGame[] = [
  {
    id: 38410,
    name: ['Fallout 2', 'فولاوت 2'],
    line: ['Save your village in a ruined, funny and cruel world.', 'أنقذ قريتك في عالم مدمّر ومضحك وقاسٍ.'],
    about: [
      "Fallout 2 is a classic role-playing game from 1998. Your village is dying, and you, a descendant of the first game's hero, cross the wasteland for a device that can bring it back.",
      'فولاوت 2 لعبة تقمص أدوار كلاسيكية من 1998. قريتك تموت، وأنت من نسل بطل الجزء الأول تعبر الأرض القاحلة بحثًا عن جهاز يعيد إليها الحياة.',
    ],
    points: [
      [
        'Solve problems by talking, fighting or stealing',
        'Turn-based fights',
        'Towns that remember what you did',
      ],
      ['حل المشكلات بالكلام أو القتال أو السرقة', 'معارك بالأدوار', 'مدن تتذكر ما فعلته'],
    ],
    editions: [45614],
    tags: [OPEN, RPG],
  },
  {
    id: 22370,
    name: ['Fallout 3: Game of the Year Edition', 'فولاوت 3'],
    line: [
      'Leave the vault and find your father in ruined Washington.',
      'اترك الملجأ وابحث عن والدك في واشنطن المدمرة.',
    ],
    about: [
      'Fallout 3 was the first game of the series in first person. You grow up in an underground vault, then your father disappears and you step out into the Capital Wasteland.',
      'فولاوت 3 أول جزء في السلسلة من منظور الشخص الأول. تكبر في ملجأ تحت الأرض، ثم يختفي والدك فتخرج إلى أرض العاصمة القاحلة.',
    ],
    points: [
      [
        'Shoot freely, or stop time and choose your target',
        'Your good and bad deeds are remembered',
        'The five add-ons are included',
      ],
      ['صوّب بحرية أو أوقف الزمن واختر هدفك', 'أفعالك الطيبة والسيئة لا تُنسى', 'الإضافات الخمس مضمّنة'],
    ],
    gb: 7,
    adults: true,
    tags: [OPEN, RPG],
  },
  {
    id: 377160,
    name: ['Fallout 4', 'فولاوت 4'],
    line: [
      'Build a new life in Boston, 200 years after the bombs.',
      'ابنِ حياة جديدة في بوسطن بعد القنابل بـ200 سنة.',
    ],
    about: [
      'Fallout 4 is an open-world role-playing game by Bethesda. You wake up frozen in Vault 111 as the only survivor and go out to look for your son in the Commonwealth.',
      'فولاوت 4 لعبة تقمص أدوار في عالم مفتوح من Bethesda. تستيقظ من التجميد في الملجأ 111 وأنت الناجي الوحيد، فتخرج بحثًا عن ابنك في الكومنولث.',
    ],
    points: [
      [
        'Build and defend your own settlements',
        'Change every weapon and armour part by part',
        'Choose which faction decides the future',
      ],
      ['ابنِ مستوطناتك ودافع عنها', 'عدّل كل سلاح ودرع قطعة بقطعة', 'اختر الفصيل الذي يحدد المستقبل'],
    ],
    gb: 30,
    adults: true,
    editions: [103387, 199943, 1431931],
    tags: [OPEN, RPG],
  },
  {
    id: 1151340,
    name: ['Fallout 76', 'فولاوت 76'],
    line: [
      'The Fallout world, shared with other players online.',
      'عالم فولاوت تتشاركه مع لاعبين آخرين أونلاين.',
    ],
    about: [
      'Fallout 76 is an online game set in West Virginia, before the other parts of the series. You leave Vault 76 with other people and rebuild America, together or on your own.',
      'فولاوت 76 لعبة أونلاين تدور في ويست فرجينيا قبل أجزاء السلسلة الأخرى. تترك الملجأ 76 مع أشخاص آخرين لتعيدوا بناء أمريكا معًا أو كلٌ وحده.',
    ],
    points: [
      [
        'A big map with quests, events and strange creatures',
        'Build your camp wherever you like',
        'It needs an internet connection to play',
      ],
      ['خريطة كبيرة بمهام وأحداث ومخلوقات غريبة', 'ابنِ معسكرك أينما تريد', 'تحتاج إلى الإنترنت للعب'],
    ],
    gb: 96,
    adults: true,
    account: 'Bethesda',
    tags: [OPEN, ONLINE],
  },
  {
    id: 38420,
    name: ['Fallout Tactics: Brotherhood of Steel', 'فولاوت تاكتكس'],
    line: ['Lead a squad of the Brotherhood of Steel.', 'قد فرقة من أخوية الفولاذ.'],
    about: [
      'Fallout Tactics is about fights rather than talking. You are a new recruit of the Brotherhood of Steel and lead a small squad through missions across the American wasteland.',
      'تركز فولاوت تاكتكس على المعارك أكثر من الحوار. أنت مجند جديد في أخوية الفولاذ وتقود فرقة صغيرة في مهام عبر أمريكا القاحلة.',
    ],
    points: [
      ['Play in turns or in real time', 'Recruit people, ghouls and mutants', 'Vehicles to drive in battle'],
      ['العب بالأدوار أو في الوقت الحقيقي', 'جنّد بشرًا وغيلانًا ومتحولين', 'مركبات تقودها في المعركة'],
    ],
    editions: [45612],
    tags: [],
  },
  {
    id: 38400,
    name: ['Fallout', 'فولاوت 1'],
    line: ['The first Fallout: find water or lose your home.', 'أول فولاوت: اعثر على الماء أو تخسر بيتك.'],
    about: [
      'Fallout from 1997 started the series. The water chip of your underground vault breaks, and you have a limited number of days to find another one in a world destroyed by nuclear war.',
      'بدأت فولاوت السلسلة في 1997. تتعطل شريحة الماء في ملجئك تحت الأرض، ولديك عدد محدود من الأيام لتجد غيرها في عالم دمّرته الحرب النووية.',
    ],
    points: [
      [
        'Build a character as clever, strong or lucky as you like',
        'Turn-based fights',
        'Many ways to finish every quest',
      ],
      ['ابنِ شخصية ذكية أو قوية أو محظوظة كما تريد', 'معارك بالأدوار', 'طرق كثيرة لإنهاء كل مهمة'],
    ],
    editions: [45613],
    tags: [OPEN, RPG],
  },
  {
    id: 367520,
    name: ['Hollow Knight', 'هولو نايت'],
    line: ['A small knight in a huge kingdom of insects.', 'فارس صغير في مملكة حشرات ضخمة.'],
    about: [
      'Hollow Knight is a hand-drawn action adventure. You explore the ruined kingdom of Hallownest below a quiet town, fight hard bosses and find out what happened there.',
      'هولو نايت مغامرة أكشن مرسومة باليد. تستكشف مملكة هالونيست المدمرة أسفل بلدة هادئة، وتقاتل زعماء أقوياء وتعرف ما حدث هناك.',
    ],
    points: [
      [
        'A very large connected map',
        'Many bosses and charms to change your style',
        'The four content packs are included',
      ],
      ['خريطة متصلة كبيرة جدًا', 'زعماء كثيرون وتمائم تغيّر أسلوبك', 'حزم المحتوى الأربع مضمّنة'],
    ],
    gb: 9,
    mac: true,
    tags: [],
  },
  {
    id: 379430,
    name: ['Kingdom Come: Deliverance', 'كينجدم كم: ديليفرانس 1'],
    line: ['No magic, no dragons: only the Middle Ages.', 'لا سحر ولا تنانين: العصور الوسطى فقط.'],
    about: [
      'Kingdom Come: Deliverance takes place in Bohemia in 1403. Henry, the son of a blacksmith, loses his home and parents in an attack and slowly becomes a real fighter.',
      'تدور كينجدم كم: ديليفرانس في بوهيميا عام 1403. يفقد هنري، ابن الحداد، منزله ووالديه في هجوم ويصبح مقاتلًا حقيقيًا ببطء.',
    ],
    points: [
      [
        'Learn everything, even how to read',
        'Sword fights that need practice',
        'People treat you by your clothes and deeds',
      ],
      ['تعلّم كل شيء، حتى القراءة', 'قتال بالسيوف يحتاج إلى تدريب', 'يعاملك الناس حسب ملابسك وأفعالك'],
    ],
    gb: 70,
    adults: true,
    tags: [OPEN, STORY, RPG],
  },
  {
    id: 1771300,
    name: ['Kingdom Come: Deliverance II', 'كينجدم كم: ديليفرانس 2'],
    line: ["Henry's revenge continues in a bigger world.", 'انتقام هنري يستمر في عالم أكبر.'],
    about: [
      'Kingdom Come: Deliverance II starts where the first one ends. Henry and his lord Hans Capon carry a message into a country at war and lose everything on the way.',
      'تبدأ كينجدم كم: ديليفرانس 2 من حيث ينتهي الجزء الأول. يحمل هنري وسيده هانس كابون رسالة إلى بلد في حرب ويخسران كل شيء في الطريق.',
    ],
    points: [
      [
        'Two large regions and the city of Kuttenberg',
        'Crossbows and early guns',
        'Quests with many ways to solve them',
      ],
      ['منطقتان كبيرتان ومدينة كوتنبرغ', 'أقواس آلية وأسلحة نارية قديمة', 'مهام بطرق حل كثيرة'],
    ],
    gb: 100,
    adults: true,
    tags: [OPEN, STORY, RPG],
  },
  {
    id: 1145360,
    name: ['Hades', 'هيدز 1'],
    line: [
      'Fight your way out of the underworld, again and again.',
      'شق طريقك خارج العالم السفلي مرة بعد مرة.',
    ],
    about: [
      "In Hades you are Zagreus, son of the god of the dead, who wants to leave his father's house. Every time you die you return home, talk to everyone and try again with new powers.",
      'في هيدز أنت زاغريوس، ابن إله الموتى، الذي يريد ترك منزل والده. كلما متّ تعود إلى المنزل وتتحدث مع الجميع وتحاول من جديد بقدرات جديدة.',
    ],
    points: [
      [
        'Each try is different',
        'Gifts from the gods of Olympus change your attacks',
        'The story moves on even when you lose',
      ],
      ['كل محاولة مختلفة', 'هدايا آلهة الأولمب تغيّر هجماتك', 'القصة تتقدم حتى عندما تخسر'],
    ],
    gb: 15,
    mac: true,
    tags: [STORY],
  },
  {
    id: 1145350,
    name: ['Hades II', 'هيدز 2'],
    line: ['A young witch against the Titan of Time.', 'ساحرة شابة ضد عملاق الزمن.'],
    about: [
      "Hades II has a new hero, Melinoë, the sister of Zagreus. Chronos has taken her family's home, and she fights him with magic, by going down or up to Olympus.",
      'تقدم هيدز 2 بطلة جديدة هي ميلينوي، أخت زاغريوس. استولى كرونوس على منزل عائلتها، فتقاتله بالسحر نزولًا إلى أسفل أو صعودًا إلى الأولمب.',
    ],
    points: [
      [
        'Two different paths to fight through',
        'New weapons, spells and gods',
        'You can start here without the first game',
      ],
      ['طريقان مختلفان للقتال', 'أسلحة وتعاويذ وآلهة جديدة', 'يمكنك البدء من هنا دون الجزء الأول'],
    ],
    gb: 11,
    mac: true,
    tags: [STORY],
  },
  {
    id: 387290,
    name: ['Ori and the Blind Forest: Definitive Edition', 'أوري آند ذا بلايند فورست'],
    line: ['A small spirit of light in a dying forest.', 'روح صغيرة من النور في غابة تموت.'],
    about: [
      'Ori and the Blind Forest is a beautiful platform adventure. Ori loses his home and family and, together with Sein, brings light back to the forest of Nibel.',
      'أوري آند ذا بلايند فورست مغامرة منصات جميلة. يفقد أوري منزله وعائلته، ومع سين يعيد النور إلى غابة نيبل.',
    ],
    points: [
      [
        'Drawn like a painting, with a full orchestra',
        'Hard jumps and exciting escapes',
        'More areas and powers in the Definitive Edition',
      ],
      ['مرسومة كلوحة وبموسيقى أوركسترا', 'قفزات صعبة وهروب مثير', 'مناطق وقدرات أكثر في هذه النسخة'],
    ],
    gb: 11,
    tags: [STORY],
  },
  {
    id: 1057090,
    name: ['Ori and the Will of the Wisps', 'أوري آند ذا ويل أوف ذا ويسبس'],
    line: ['Ori looks for a lost friend in a new land.', 'أوري يبحث عن صديق ضائع في أرض جديدة.'],
    about: [
      'Ori and the Will of the Wisps continues the first story. Ori and the little owl Ku fall in a storm, and Ori crosses the strange land of Niwen to find his friend.',
      'تكمل أوري آند ذا ويل أوف ذا ويسبس القصة الأولى. يسقط أوري والبومة الصغيرة كو في عاصفة، فيعبر أوري أرض نيوين الغريبة ليجد صديقه.',
    ],
    points: [
      ['New weapons and freer combat', 'Very large enemies', 'Characters who give you side quests'],
      ['أسلحة جديدة وقتال أكثر حرية', 'أعداء ضخام جدًا', 'شخصيات تعطيك مهام جانبية'],
    ],
    gb: 20,
    tags: [STORY],
  },
  {
    id: 22330,
    name: [
      'The Elder Scrolls IV: Oblivion Game of the Year Edition (2009)',
      'ذا إلدر سكرولز 4: أوبليفيون الأصلية',
    ],
    line: ['The classic Oblivion, with all its add-ons.', 'أوبليفيون الكلاسيكية مع إضافاتها.'],
    about: [
      'This is the original Oblivion, not the new remaster. The emperor is dead, gates to another world open across Cyrodiil, and you must find the heir who can close them.',
      'هذه أوبليفيون الأصلية وليست نسخة الريماستر الجديدة. مات الإمبراطور، وتنفتح بوابات إلى عالم آخر في سيرودييل، وعليك إيجاد الوريث القادر على إغلاقها.',
    ],
    points: [
      [
        'Knights of the Nine and Shivering Isles are included',
        'Join guilds of fighters, mages, thieves and assassins',
        'Works on older computers and with many mods',
      ],
      [
        'تضم Knights of the Nine وShivering Isles',
        'انضم إلى نقابات المقاتلين والسحرة واللصوص والقتلة',
        'تعمل على الأجهزة القديمة ومع تعديلات كثيرة',
      ],
    ],
    gb: 5,
    adults: true,
    tags: [OPEN, RPG],
  },
  {
    id: 22320,
    name: ['The Elder Scrolls III: Morrowind Game of the Year Edition', 'ذا إلدر سكرولز 3: موروويند'],
    line: ['A strange island where nobody shows you the way.', 'جزيرة غريبة لا يدلك فيها أحد على الطريق.'],
    about: [
      'Morrowind sends you as a freed prisoner to Vvardenfell, an island of ash, giant mushrooms and old gods. There are no arrows on the map: you listen, read and explore.',
      'ترسلك موروويند كسجين محرر إلى فاردنفيل، جزيرة من الرماد والفطر العملاق والآلهة القديمة. لا أسهم على الخريطة: تستمع وتقرأ وتستكشف.',
    ],
    points: [
      [
        'Bloodmoon and Tribunal are included',
        'Go anywhere from the first minute',
        'Runs on simple computers',
      ],
      ['تضم Bloodmoon وTribunal', 'اذهب إلى أي مكان من أول دقيقة', 'تعمل على الأجهزة البسيطة'],
    ],
    tags: [OPEN, RPG],
  },
  {
    id: 306130,
    name: ['The Elder Scrolls Online', 'ذا إلدر سكرولز أونلاين'],
    line: ['All of Tamriel, shared with players everywhere.', 'تامريل كلها مع لاعبين من كل مكان.'],
    about: [
      'The Elder Scrolls Online is an online role-playing game in the world of Skyrim and Oblivion. You can follow its stories alone or fight with others in dungeons and large battles.',
      'ذا إلدر سكرولز أونلاين لعبة تقمص أدوار أونلاين في عالم سكايرم وأوبليفيون. يمكنك متابعة قصصها وحدك أو القتال مع الآخرين في السراديب والمعارك الكبيرة.',
    ],
    points: [
      [
        'Hundreds of hours of voiced quests',
        'Go to almost any region in any order',
        'It needs an internet connection to play',
      ],
      ['مئات الساعات من المهام الصوتية', 'اذهب إلى أي منطقة تقريبًا بأي ترتيب', 'تحتاج إلى الإنترنت للعب'],
    ],
    gb: 180,
    mac: true,
    adults: true,
    account: 'The Elder Scrolls Online',
    tags: [OPEN, ONLINE, RPG],
  },
  {
    id: 2623190,
    name: ['The Elder Scrolls IV: Oblivion Remastered', 'ذا إلدر سكرولز 4: أوبليفيون ريماسترد'],
    line: ['Oblivion again, with the graphics of today.', 'أوبليفيون من جديد برسومات اليوم.'],
    about: [
      'Oblivion Remastered brings the 2006 role-playing game back with new graphics and smoother fights. You close the gates of Oblivion, or forget them and live as you like in Cyrodiil.',
      'تعيد أوبليفيون ريماسترد لعبة تقمص الأدوار من 2006 برسومات جديدة وقتال أسلس. تغلق بوابات أوبليفيون، أو تنساها وتعيش كما تحب في سيرودييل.',
    ],
    points: [
      [
        'New models, light and animations',
        'Easier levelling and controls',
        'The original story expansions are included',
      ],
      ['نماذج وإضاءة وحركات جديدة', 'تطوير وتحكم أسهل', 'توسعات القصة الأصلية مضمّنة'],
    ],
    gb: 125,
    adults: true,
    tags: [OPEN, RPG],
  },
  {
    id: 570940,
    name: ['DARK SOULS: REMASTERED', 'دارك سولز 1 ريماسترد'],
    line: ['The hard classic that changed games.', 'الكلاسيكية الصعبة التي غيّرت الألعاب.'],
    about: [
      'DARK SOULS is a dark action role-playing game by FromSoftware. You are an undead in the land of Lordran, where every enemy can kill you and every victory feels great.',
      'دارك سولز لعبة أكشن وتقمص أدوار مظلمة من FromSoftware. أنت ميت حي في أرض لوردران، حيث يمكن لأي عدو أن يقتلك ولكل انتصار طعم رائع.',
    ],
    points: [
      [
        'A world whose places all connect',
        'Learn from each defeat',
        'Better graphics and 60 frames per second',
      ],
      ['عالم تتصل كل أماكنه ببعضها', 'تعلّم من كل هزيمة', 'رسومات أفضل و60 إطارًا في الثانية'],
    ],
    gb: 8,
    adults: true,
    tags: [RPG],
  },
  {
    id: 236430,
    name: ['DARK SOULS II', 'دارك سولز 2'],
    line: ['Seek a cure in the ruined kingdom of Drangleic.', 'ابحث عن علاج في مملكة درانغليك المدمرة.'],
    about: [
      'DARK SOULS II takes you to another land with another story. You carry the curse of the undead and look for the king who may know how to end it.',
      'تأخذك دارك سولز 2 إلى أرض أخرى بقصة أخرى. تحمل لعنة الموتى الأحياء وتبحث عن الملك الذي قد يعرف كيف ينهيها.',
    ],
    points: [
      ['Many weapons and styles to build', 'Dozens of bosses', 'Its own story: the first game is not needed'],
      ['أسلحة وأساليب كثيرة تبنيها', 'عشرات الزعماء', 'قصة مستقلة: لا تحتاج إلى الجزء الأول'],
    ],
    gb: 12,
    tags: [RPG],
  },
  {
    id: 2622380,
    name: ['ELDEN RING NIGHTREIGN', 'إلدن رينغ نايت رين'],
    line: ['Three days, three players and one Nightlord.', 'ثلاثة أيام وثلاثة لاعبين وسيد ليل واحد.'],
    about: [
      'NIGHTREIGN is a separate game in the world of ELDEN RING. A team of three runs across a map that gets smaller, grows strong fast and meets a great boss at the end.',
      'نايت رين لعبة منفصلة في عالم إلدن رينغ. يركض فريق من ثلاثة عبر خريطة تصغر، ويقوى بسرعة ثم يواجه زعيمًا كبيرًا في النهاية.',
    ],
    points: [
      [
        'Heroes with their own skills and stories',
        'Play with two others online, or alone',
        'Every run is different',
      ],
      ['أبطال لكل منهم مهاراته وقصته', 'العب مع اثنين أونلاين أو وحدك', 'كل جولة مختلفة'],
    ],
    gb: 30,
    arabic: true,
    adults: true,
    tags: [COOP, RPG, ARABIC],
  },
  {
    id: 47810,
    name: ['Dragon Age: Origins - Ultimate Edition', 'دراغون إيج: أوريجينز'],
    line: ['Become a Grey Warden and unite a divided land.', 'كن حارسًا رماديًا ووحّد أرضًا منقسمة.'],
    about: [
      'Dragon Age: Origins is a classic fantasy role-playing game by BioWare. An army of monsters rises, and you, one of the last Grey Wardens, must bring men, elves and dwarves together.',
      'دراغون إيج: أوريجينز لعبة تقمص أدوار خيالية كلاسيكية من BioWare. ينهض جيش من الوحوش، وعليك كأحد آخر الحراس الرماديين توحيد البشر والجن والأقزام.',
    ],
    points: [
      [
        'Six beginnings, depending on who you are',
        'Choices with real weight',
        'Awakening and nine content packs are included',
      ],
      ['ست بدايات حسب من تكون', 'قرارات لها وزن حقيقي', 'تضم Awakening وتسع حزم محتوى'],
    ],
    gb: 20,
    adults: true,
    tags: [STORY, RPG],
  },
  {
    id: 1238040,
    name: ['Dragon Age II: Ultimate Edition', 'دراغون إيج 2'],
    line: ['From refugee to Champion of Kirkwall.', 'من لاجئ إلى بطل كيركوول.'],
    about: [
      'Dragon Age II follows Hawke over ten years. You flee to the city of Kirkwall with nothing and rise to power while mages and templars move towards war.',
      'تتبع دراغون إيج 2 هوك على مدى عشر سنوات. تهرب إلى مدينة كيركوول بلا شيء وتصعد إلى القوة بينما يتجه السحرة وفرسان المعبد إلى الحرب.',
    ],
    points: [
      ['Faster fights than Origins', 'Companions who become friends or rivals', 'The add-ons are included'],
      ['معارك أسرع من أوريجينز', 'رفاق يصبحون أصدقاء أو خصومًا', 'الإضافات مضمّنة'],
    ],
    gb: 7,
    adults: true,
    account: 'EA',
    tags: [STORY, RPG],
  },
  {
    id: 1222690,
    name: ['Dragon Age Inquisition', 'دراغون إيج: إنكويزيشن'],
    line: ['The sky is torn open, and only you can close it.', 'السماء انشقت، وأنت وحدك تستطيع إغلاقها.'],
    about: [
      'In Dragon Age Inquisition a hole in the sky lets demons into the world. You carry the only mark that can close it and lead the Inquisition to find who is behind it.',
      'في دراغون إيج: إنكويزيشن يُدخل شق في السماء الشياطين إلى العالم. تحمل العلامة الوحيدة القادرة على إغلاقه وتقود محكمة التفتيش لتجد من وراءه.',
    ],
    points: [
      [
        'Large regions to explore',
        'Nine companions and your own castle',
        'The three story add-ons are included',
      ],
      ['مناطق كبيرة للاستكشاف', 'تسعة رفاق وقلعة خاصة بك', 'إضافات القصة الثلاث مضمّنة'],
    ],
    gb: 26,
    adults: true,
    account: 'EA',
    tags: [STORY, RPG, COOP],
  },
  {
    id: 485510,
    name: ['Nioh: Complete Edition', 'نيوه 1'],
    line: ['A lone samurai against warriors and demons.', 'ساموراي وحيد ضد المحاربين والشياطين.'],
    about: [
      'Nioh is a hard action role-playing game by Team NINJA. William, a sailor from the West, arrives in Japan at war and fights yokai and famous warriors on his search.',
      'نيوه لعبة أكشن وتقمص أدوار صعبة من Team NINJA. يصل ويليام، البحّار الغربي، إلى اليابان في زمن الحرب ويقاتل اليوكاي ومحاربين مشهورين في رحلة بحثه.',
    ],
    points: [
      [
        'Three stances for every weapon',
        'Many weapons and armour to collect',
        'The three expansions are included',
      ],
      ['ثلاث وقفات لكل سلاح', 'أسلحة ودروع كثيرة تجمعها', 'التوسعات الثلاث مضمّنة'],
    ],
    gb: 80,
    adults: true,
    tags: [RPG, COOP, ONLINE],
  },
  {
    id: 1325200,
    name: ['Nioh 2 – The Complete Edition', 'نيوه 2'],
    line: ["Half human, half demon, in Japan's age of war.", 'نصف إنسان ونصف شيطان في عصر حروب اليابان.'],
    about: [
      'Nioh 2 lets you make your own hero, who has yokai blood. The story takes place before the first game and follows the rise of a warlord who sells spirit stones.',
      'تتيح لك نيوه 2 صنع بطلك الخاص الذي يحمل دم اليوكاي. تدور القصة قبل الجزء الأول وتتبع صعود قائد حرب يبيع أحجار الأرواح.',
    ],
    points: [
      [
        'Turn into a yokai and use enemy powers',
        'Play with up to two others online',
        'The three expansions are included',
      ],
      ['تحوّل إلى يوكاي واستخدم قدرات الأعداء', 'العب مع اثنين آخرين أونلاين', 'التوسعات الثلاث مضمّنة'],
    ],
    gb: 85,
    adults: true,
    tags: [RPG, COOP],
  },
  {
    id: 3681010,
    name: ['Nioh 3', 'نيوه 3'],
    line: [
      'Fight as a samurai or a ninja, and change at any moment.',
      'قاتل كساموراي أو نينجا وبدّل في أي لحظة.',
    ],
    about: [
      'Nioh 3 is the newest game of the series. It has open areas to explore for the first time and two ways to fight: the strong samurai and the quick ninja.',
      'نيوه 3 أحدث أجزاء السلسلة. فيها لأول مرة مناطق مفتوحة للاستكشاف وأسلوبان للقتال: الساموراي القوي والنينجا السريع.',
    ],
    points: [
      ['Switch styles in the middle of a fight', 'Open areas with villages and secrets', 'Online co-op'],
      ['بدّل الأسلوب وسط المعركة', 'مناطق مفتوحة بقرى وأسرار', 'لعب تعاوني أونلاين'],
    ],
    gb: 125,
    arabic: true,
    adults: true,
    tags: [RPG, COOP, OPEN, ARABIC],
  },
  {
    id: 524220,
    name: ['NieR:Automata', 'نير أوتوماتا'],
    line: ['Androids fight for a world that people have left.', 'آليون يقاتلون من أجل عالم تركه البشر.'],
    about: [
      'NieR:Automata is an action role-playing game by PlatinumGames and Yoko Taro. 2B and 9S are sent to Earth to fight machines, and slowly begin to ask what they are fighting for.',
      'نير أوتوماتا لعبة أكشن وتقمص أدوار من PlatinumGames ويوكو تارو. تُرسل 2B و9S إلى الأرض لقتال الآلات، ثم يبدآن في السؤال عن سبب القتال.',
    ],
    points: [
      [
        'Fast swords with a robot that shoots beside you',
        'Several endings: keep playing after the first',
        'Music that people still listen to',
      ],
      [
        'سيوف سريعة وروبوت يطلق النار بجانبك',
        'نهايات متعددة: واصل اللعب بعد الأولى',
        'موسيقى ما زال الناس يستمعون إليها',
      ],
    ],
    gb: 50,
    adults: true,
    tags: [STORY, RPG, OPEN],
  },
  {
    id: 1113560,
    name: ['NieR Replicant ver.1.22474487139...', 'نير ريبليكانت'],
    line: ['A brother does everything to save his sister.', 'أخ يفعل كل شيء لينقذ أخته.'],
    about: [
      'NieR Replicant is an improved version of the game that came before NieR:Automata. A young man travels with a talking book to find a cure for his sister Yonah.',
      'نير ريبليكانت نسخة محسّنة من اللعبة التي سبقت نير أوتوماتا. يسافر شاب مع كتاب متكلم بحثًا عن علاج لأخته يوناه.',
    ],
    points: [
      [
        'Swords and magic from the book',
        'New fights, voices and an extra ending',
        'Its own story: play it before or after Automata',
      ],
      ['سيوف وسحر من الكتاب', 'قتال وأصوات جديدة ونهاية إضافية', 'قصة مستقلة: العبها قبل أوتوماتا أو بعدها'],
    ],
    gb: 26,
    adults: true,
    tags: [STORY, RPG],
  },
  {
    id: 435150,
    name: ['Divinity: Original Sin 2 - Definitive Edition', 'ديفينيتي: أوريجينال سين 2'],
    line: ['Four heroes, and only one can become a god.', 'أربعة أبطال، وواحد فقط يمكنه أن يصبح إلهًا.'],
    about: [
      "Divinity: Original Sin 2 is a role-playing game by the makers of Baldur's Gate 3. You begin as a prisoner with forbidden magic and decide how to deal with a world that fears you.",
      'ديفينيتي: أوريجينال سين 2 لعبة تقمص أدوار من صانعي بولدرز غيت 3. تبدأ سجينًا بسحر ممنوع وتقرر كيف تتعامل مع عالم يخافك.',
    ],
    points: [
      [
        'Turn-based fights with fire, water, oil and poison',
        'Up to four players, online or on one screen',
        'Talk to anyone, even animals and ghosts',
      ],
      [
        'معارك بالأدوار بالنار والماء والزيت والسم',
        'حتى أربعة لاعبين أونلاين أو على شاشة واحدة',
        'تحدّث مع أي أحد، حتى الحيوانات والأشباح',
      ],
    ],
    gb: 60,
    mac: true,
    adults: true,
    tags: [RPG, STORY, COOP, ONLINE],
  },
  {
    id: 1282100,
    name: ['REMNANT II', 'ريمننت 2'],
    line: ['Dark worlds that change for every player.', 'عوالم مظلمة تتغير لكل لاعب.'],
    about: [
      'REMNANT II is a hard shooter with role-playing parts. You travel through gates to strange worlds, alone or with two friends, and fight creatures and bosses that want to end your own.',
      'ريمننت 2 لعبة تصويب صعبة فيها عناصر تقمص أدوار. تسافر عبر بوابات إلى عوالم غريبة، وحدك أو مع صديقين، وتقاتل مخلوقات وزعماء يريدون إنهاء عالمك.',
    ],
    points: [
      [
        'Places and stories are different in each game',
        'Classes that you can mix',
        'Many secrets to find together',
      ],
      ['الأماكن والقصص تختلف في كل لعبة', 'فئات يمكنك مزجها', 'أسرار كثيرة تكتشفونها معًا'],
    ],
    gb: 80,
    adults: true,
    editions: [855020, 855022, 855024],
    tags: [RPG, COOP],
  },
  {
    id: 2138710,
    name: ['Sifu', 'سيفو'],
    line: ['Every time you fall, you stand up older.', 'كلما سقطت نهضت أكبر سنًا.'],
    about: [
      'Sifu is a kung fu game about revenge. You look for the five people who killed your father, and a charm brings you back each time you die, but with fewer years left.',
      'سيفو لعبة كونغ فو عن الانتقام. تبحث عن خمسة أشخاص قتلوا والدك، وتعيدك تميمة كلما متّ لكن بسنوات أقل.',
    ],
    points: [
      ['Real Pak Mei kung fu', 'Use bottles, sticks and chairs', 'Hard, but fair once you learn'],
      ['كونغ فو Pak Mei حقيقي', 'استخدم الزجاجات والعصي والكراسي', 'صعبة لكنها عادلة عندما تتعلم'],
    ],
    gb: 22,
    adults: true,
    tags: [FIGHT],
  },
  {
    id: 1954200,
    name: ['Kena: Bridge of Spirits', 'كينا: بريدج أوف سبيريتس'],
    line: ['A young guide helps lost spirits to rest.', 'مرشدة شابة تساعد الأرواح التائهة على الراحة.'],
    about: [
      'In Kena: Bridge of Spirits you travel to a forgotten village in a beautiful forest. Kena and her little friends called the Rot clean the land and learn what holds the spirits there.',
      'في كينا: بريدج أوف سبيريتس تسافر إلى قرية منسية في غابة جميلة. تنظف كينا وأصدقاؤها الصغار «الروت» الأرض وتعرف ما يُبقي الأرواح هناك.',
    ],
    points: [
      [
        'Looks like an animated film',
        'Combat with staff, bow and bombs',
        'Harder fights than you may expect',
      ],
      ['تبدو كفيلم رسوم متحركة', 'قتال بالعصا والقوس والقنابل', 'معارك أصعب مما تتوقع'],
    ],
    gb: 25,
    tags: [STORY],
  },
  {
    id: 1817230,
    name: ['Hi-Fi RUSH', 'هاي فاي رش'],
    line: ['The whole world moves to the beat.', 'العالم كله يتحرك على الإيقاع.'],
    about: [
      'In Hi-Fi RUSH a music player ends up in the chest of Chai, who dreams of being a rock star. Now everything around him follows the rhythm, and he fights a company of robots with a guitar.',
      'في هاي فاي رش ينتهي مشغل موسيقى في صدر تشاي الذي يحلم أن يكون نجم روك. الآن يتبع كل شيء حوله الإيقاع، ويقاتل شركة من الروبوتات بغيتار.',
    ],
    points: [
      [
        'Hit on the beat to do more damage',
        'Drawn like a cartoon, with many jokes',
        'Friendly even if you have no rhythm',
      ],
      ['اضرب على الإيقاع لضرر أكبر', 'مرسومة ككرتون وبنكات كثيرة', 'سهلة حتى لو لم يكن لديك حس إيقاع'],
    ],
    gb: 20,
    arabic: true,
    tags: [FIGHT, ARABIC],
  },
  {
    id: 1627720,
    name: ['Lies of P', 'لايز أوف بي'],
    line: ['A dark Pinocchio who may lie.', 'بينوكيو مظلم يمكنه أن يكذب.'],
    about: [
      'Lies of P turns the story of Pinocchio into a hard and dark action game. You wake up in the city of Krat, where puppets have gone mad, and look for your maker Geppetto.',
      'تحوّل لايز أوف بي قصة بينوكيو إلى لعبة أكشن صعبة ومظلمة. تستيقظ في مدينة كرات حيث جُنّت الدمى، وتبحث عن صانعك جيبيتو.',
    ],
    points: [
      [
        'Join handles and blades into new weapons',
        'Lies and truths that lead to different endings',
        'For players who like Souls games',
      ],
      ['اجمع المقابض والنصال لصنع أسلحة جديدة', 'أكاذيب وحقائق تقود إلى نهايات مختلفة', 'لمن يحب ألعاب سولز'],
    ],
    gb: 50,
    mac: true,
    adults: true,
    tags: [STORY, RPG],
  },
  {
    id: 1888160,
    name: ['ARMORED CORE VI FIRES OF RUBICON', 'آرمورد كور 6'],
    line: ['Build your machine, then fly it into war.', 'ابنِ آلتك ثم انطلق بها إلى الحرب.'],
    about: [
      'ARMORED CORE VI is a fast robot game by the makers of ELDEN RING. On the planet Rubicon companies fight over a new kind of energy, and you are a pilot who works for the one who pays.',
      'آرمورد كور 6 لعبة روبوتات سريعة من صانعي إلدن رينغ. على كوكب روبيكون تتقاتل الشركات على طاقة جديدة، وأنت طيار يعمل لمن يدفع.',
    ],
    points: [
      [
        'Change arms, legs, engine and weapons',
        'Short missions with big bosses',
        'Fights against other players online',
      ],
      ['غيّر الأذرع والأرجل والمحرك والأسلحة', 'مهام قصيرة بزعماء كبار', 'قتال ضد لاعبين آخرين أونلاين'],
    ],
    gb: 60,
    tags: [ONLINE],
  },
  {
    id: 3357650,
    name: ['PRAGMATA', 'براغماتا'],
    line: ['A man and an android girl, alone on the Moon.', 'رجل وفتاة آلية وحدهما على القمر.'],
    about: [
      'PRAGMATA is a new adventure by Capcom. Hugh is stuck in a moon base ruled by a computer that has turned on people, and he and Diana look for a way back to Earth.',
      'براغماتا مغامرة جديدة من Capcom. هيو عالق في قاعدة قمرية يحكمها كمبيوتر انقلب على البشر، ويبحث مع ديانا عن طريق العودة إلى الأرض.',
    ],
    points: [
      [
        'Diana hacks the enemy while Hugh shoots',
        'Fly for a moment with your suit',
        'A story about trust between two strangers',
      ],
      ['ديانا تخترق العدو بينما يصوّب هيو', 'حلّق للحظات ببدلتك', 'قصة عن الثقة بين غريبين'],
    ],
    gb: 40,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 3489700,
    name: ['Stellar Blade', 'ستيلار بليد'],
    line: ['Take the Earth back from the Naytiba.', 'استعد الأرض من النايتيبا.'],
    about: [
      'In Stellar Blade people have fled into space, and monsters called Naytiba rule the Earth. Eve comes down with her team to win it back and learns that the truth is different.',
      'في ستيلار بليد هرب البشر إلى الفضاء وتحكم الأرض وحوش اسمها نايتيبا. تنزل إيف مع فريقها لاستعادتها وتكتشف أن الحقيقة مختلفة.',
    ],
    points: [
      [
        'Block and dodge at the right moment',
        'Large bosses with great detail',
        'Two wide open areas between the stories',
      ],
      ['صد وتفادَ في اللحظة المناسبة', 'زعماء كبار بتفاصيل رائعة', 'منطقتان واسعتان مفتوحتان بين القصص'],
    ],
    gb: 75,
    arabic: true,
    adults: true,
    tags: [STORY, FIGHT, ARABIC],
  },
  {
    id: 3321460,
    name: ['Crimson Desert Enhanced', 'كريمسون ديزرت'],
    line: ['A lost group of fighters and a very large land.', 'جماعة مقاتلين مشتتة وأرض شاسعة جدًا.'],
    about: [
      'Crimson Desert is an open-world adventure on the continent of Pywel. Kliff brings his scattered companions, the Greymanes, together again and finds a danger that is bigger than their war.',
      'كريمسون ديزرت مغامرة في عالم مفتوح في قارة بايويل. يجمع كليف رفاقه المشتتين «غراي مينز» من جديد ويكتشف خطرًا أكبر من حربهم.',
    ],
    points: [
      [
        'Fight with swords, fists and wrestling moves',
        'Climb, glide and ride horses',
        'Cities, ruins and the mysterious Abyss',
      ],
      ['قاتل بالسيوف والقبضات وحركات المصارعة', 'تسلّق وحلّق واركب الخيول', 'مدن وأطلال و«الهاوية» الغامضة'],
    ],
    gb: 180,
    mac: true,
    arabic: true,
    adults: true,
    tags: [OPEN, STORY, RPG, ARABIC],
  },
  {
    id: 4115450,
    name: ['Phantom Blade Zero', 'فانتوم بليد زيرو'],
    line: ['Sixty-six days to live, and a name to clear.', 'ستة وستون يومًا للعيش واسم عليه تبرئته.'],
    about: [
      'In Phantom Blade Zero the fighter Soul is blamed for the death of his master. He is badly hurt and has only sixty-six days to find who is behind it.',
      'في فانتوم بليد زيرو يُتهم المقاتل سول بموت سيده. إصابته خطيرة ولديه ستة وستون يومًا فقط ليعرف من وراء ذلك.',
    ],
    points: [
      [
        'Sword fights in the style of Chinese films',
        'Two weapons that you can change in a fight',
        'A dark world of martial arts and machines',
      ],
      [
        'قتال سيوف بأسلوب الأفلام الصينية',
        'سلاحان تبدّلهما أثناء القتال',
        'عالم مظلم من الفنون القتالية والآلات',
      ],
    ],
    gb: 145,
    tags: [STORY, FIGHT],
  },
  {
    id: 3751260,
    name: ['The Blood of Dawnwalker', 'ذا بلود أوف داون ووكر'],
    line: ['Human by day, vampire by night.', 'إنسان في النهار ومصاص دماء في الليل.'],
    about: [
      'The Blood of Dawnwalker takes place in Europe in the 14th century, where vampires have come out of the dark. You are Coen, half in each world, and you must save your family.',
      'تدور ذا بلود أوف داون ووكر في أوروبا في القرن الرابع عشر بعد أن خرج مصاصو الدماء من الظلام. أنت كوين، نصفك في كل عالم، وعليك إنقاذ عائلتك.',
    ],
    points: [
      [
        'Different powers by day and by night',
        'A story that follows your decisions',
        'An open world to play alone',
      ],
      ['قدرات مختلفة في النهار والليل', 'قصة تتبع قراراتك', 'عالم مفتوح تلعبه وحدك'],
    ],
    gb: 60,
    adults: true,
    tags: [RPG, OPEN, STORY],
  },
  {
    id: 1716740,
    name: ['Starfield', 'ستارفيلد'],
    line: ['A whole galaxy, and no fixed road.', 'مجرة كاملة بلا طريق محدد.'],
    about: [
      'Starfield is a space role-playing game from the makers of Skyrim and Fallout 4. Create your hero, build your ship and travel between the stars to find out what is hidden there.',
      'ستارفيلد لعبة تقمص أدوار في الفضاء من صنّاع سكايرم وفولاوت 4. اصنع بطلك، وابنِ سفينتك، وسافر بين النجوم لتكتشف ما تخفيه.',
    ],
    points: [
      [
        'Build and change your own spaceship',
        'Many groups to join, or to fight',
        'A long story to play alone',
      ],
      ['ابنِ سفينتك وعدّلها', 'جماعات كثيرة تنضم إليها أو تقاتلها', 'قصة طويلة تلعبها وحدك'],
    ],
    gb: 125,
    adults: true,
    editions: [614726, 882249],
    tags: [RPG, OPEN, STORY],
  },
  {
    id: 2054970,
    name: ["Dragon's Dogma 2", 'دراغونز دوغما 2'],
    line: ['Climb the monster and hold on.', 'تسلّق الوحش وتمسّك جيدًا.'],
    about: [
      "In Dragon's Dogma 2 a dragon has taken your heart, and you go after it. Three helpers called Pawns walk and fight beside you, and every trip can turn into an adventure.",
      'في دراغونز دوغما 2 أخذ تنين قلبك فتخرج في أثره. يسير ويقاتل معك ثلاثة رفاق يُسمّون البيادق، وكل رحلة قد تتحول إلى مغامرة.',
    ],
    points: [
      ['Climb on huge monsters in the fight', 'Fighter, archer, wizard and more', 'Arabic is supported'],
      ['تسلّق الوحوش الضخمة أثناء القتال', 'مقاتل ورامي سهام وساحر وغيرهم', 'تدعم اللغة العربية'],
    ],
    arabic: true,
    adults: true,
    tags: [RPG, OPEN, STORY, ARABIC],
  },
  {
    id: 1449110,
    name: ['The Outer Worlds 2', 'ذي أوتر وورلدز 2'],
    line: ['Save the galaxy, or make a joke of it.', 'أنقذ المجرة، أو اسخر منها.'],
    about: [
      'The Outer Worlds 2 is a funny space role-playing game by Obsidian. You are an agent in the colony of Arcadia, where three sides fight and strange rifts eat the world.',
      'ذي أوتر وورلدز 2 لعبة تقمص أدوار فضائية ساخرة من Obsidian. أنت عميل في مستعمرة أركاديا حيث تتصارع الأطراف وتلتهم تصدعات غريبة العالم.',
    ],
    points: [
      [
        'Your strengths and also your flaws matter',
        'A crew with its own opinions',
        'Your decisions change the colony',
      ],
      ['نقاط قوتك وعيوبك أيضًا لها أثر', 'طاقم له آراؤه', 'قراراتك تغيّر المستعمرة'],
    ],
    gb: 110,
    adults: true,
    tags: [RPG, STORY],
  },
  {
    id: 1297900,
    name: ['Gothic 1 Remake', 'غوثيك 1 ريميك'],
    line: ['A prison with no walls, and no way out.', 'سجن بلا جدران ولا مخرج.'],
    about: [
      'Gothic 1 Remake builds the old role-playing classic again. A magic barrier has closed over a mining colony, and the prisoners now rule it. You enter as a nobody.',
      'تعيد غوثيك 1 ريميك بناء لعبة تقمص الأدوار الكلاسيكية. أُغلق حاجز سحري على مستعمرة مناجم وصار السجناء يحكمونها، وأنت تدخلها بلا اسم ولا مكانة.',
    ],
    points: [
      [
        'A world that answers what you do',
        'Choose which camp to join',
        'Nobody holds your hand: explore freely',
      ],
      ['عالم يتفاعل مع ما تفعله', 'اختر المعسكر الذي تنضم إليه', 'لا أحد يمسك بيدك: استكشف بحرية'],
    ],
    gb: 60,
    adults: true,
    tags: [RPG, OPEN],
  },
  {
    id: 1371980,
    name: ['No Rest for the Wicked', 'نو ريست فور ذا ويكد'],
    line: ['Every strike has weight, every mistake too.', 'لكل ضربة وزنها ولكل خطأ أيضًا.'],
    about: [
      'No Rest for the Wicked is a role-playing game by the makers of Ori. It looks like a painting, but the fights are heavy and hard, on an island hit by a plague.',
      'نو ريست فور ذا ويكد لعبة تقمص أدوار من صنّاع Ori. تبدو كلوحة مرسومة، لكن قتالها ثقيل وصعب، على جزيرة أصابها الوباء.',
    ],
    points: [
      [
        'More than one difficulty to choose from',
        'Build and furnish your own house',
        'Alone or up to four players online',
        'Still in early access: the makers keep adding to it',
      ],
      [
        'أكثر من مستوى صعوبة',
        'ابنِ بيتك وأثّثه',
        'وحدك أو حتى أربعة لاعبين أونلاين',
        'ما زالت في الوصول المبكر: يواصل صنّاعها الإضافة إليها',
      ],
    ],
    gb: 46,
    adults: true,
    tags: [RPG, COOP],
  },
  {
    id: 1671210,
    name: ['DELTARUNE', 'ديلتارون'],
    line: ['Fight your enemies, or make them your friends.', 'قاتل أعداءك أو اجعلهم أصدقاءك.'],
    about: [
      'DELTARUNE is a parallel story to UNDERTALE. You fall into a dark world with funny and strange people, and every enemy can be spared if you find out how.',
      'ديلتارون قصة موازية لـUNDERTALE. تسقط في عالم مظلم مليء بشخصيات مضحكة وغريبة، ويمكنك أن تعفو عن كل عدو إن عرفت كيف.',
    ],
    points: [
      [
        'Chapters 1 to 5 are ready, and more come free',
        'Music that stays in your head',
        'Runs on simple computers',
      ],
      ['الفصول من 1 إلى 5 جاهزة، والمزيد يأتي مجانًا', 'موسيقى تبقى في رأسك', 'تعمل على الأجهزة البسيطة'],
    ],
    mac: true,
    tags: [RPG, STORY],
  },
];
