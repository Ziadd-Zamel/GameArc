import { ARABIC, COOP, ONLINE, OPEN, RPG, STORY, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const INDIE_GAMES: WrittenGame[] = [
  {
    id: 1118200,
    name: ['People Playground', 'بيبول بلاي غراوند'],
    line: ['A box of dolls, tools and strange machines.', 'صندوق من الدمى والأدوات والآلات الغريبة.'],
    about: [
      'People Playground is a free sandbox for adults with ragdoll figures. You put together machines, weapons and electricity and see what happens to the dolls.',
      'بيبول بلاي غراوند ساحة تجارب حرة للكبار بدمى متحركة. تركّب الآلات والأسلحة والكهرباء وترى ما يحدث للدمى.',
    ],
    points: [
      ['No goals: only your ideas', 'Many things made by other players', 'Violent: for adults only'],
      ['لا أهداف: فقط أفكارك', 'أشياء كثيرة من صنع لاعبين آخرين', 'عنيفة: للكبار فقط'],
    ],
    tags: [],
  },
  {
    id: 240720,
    name: ['Getting Over It with Bennett Foddy', 'غيتينغ أوفر إت'],
    line: ['One man, one hammer and a mountain that laughs at you.', 'رجل ومطرقة وجبل يضحك عليك.'],
    about: [
      'In Getting Over It a man sits in a pot and climbs a mountain with only a hammer. There are no saves: one wrong move can take you all the way back to the start.',
      'في غيتينغ أوفر إت يجلس رجل في قدر ويتسلق جبلًا بمطرقة فقط. لا حفظ فيها: حركة خاطئة واحدة قد تعيدك إلى البداية تمامًا.',
    ],
    points: [
      ['Only the mouse is needed', 'A calm voice speaks while you fail', 'Runs on almost any computer'],
      ['تحتاج إلى الفأرة فقط', 'صوت هادئ يحدثك بينما تفشل', 'تعمل على أي جهاز تقريبًا'],
    ],
    gb: 2,
    mac: true,
    tags: [],
  },
  {
    id: 48000,
    name: ['LIMBO', 'ليمبو'],
    line: ['A boy walks through a black and white world.', 'ولد يمشي في عالم بالأبيض والأسود.'],
    about: [
      'LIMBO is a short puzzle adventure without words. A boy looks for his sister in a dark forest, where every shadow can be a trap.',
      'ليمبو مغامرة ألغاز قصيرة بلا كلمات. يبحث ولد عن أخته في غابة مظلمة قد يكون كل ظل فيها فخًا.',
    ],
    points: [
      [
        'Clever puzzles with simple controls',
        'A few hours that you will remember',
        'Runs on almost any computer',
      ],
      ['ألغاز ذكية بتحكم بسيط', 'بضع ساعات لن تنساها', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 391540,
    name: ['Undertale', 'أندرتيل'],
    line: ['A game where nobody has to die.', 'لعبة لا يجب أن يموت فيها أحد.'],
    about: [
      'In Undertale a child falls into the land of the monsters under the ground. You can fight them, or talk, joke and make friends, and the game remembers which one you chose.',
      'في أندرتيل يسقط طفل في أرض الوحوش تحت الأرض. يمكنك قتالهم أو الحديث والمزاح وتكوين صداقات، وتتذكر اللعبة ما اخترته.',
    ],
    points: [
      ['Very different endings', 'Funny and moving, with loved music', 'Runs on almost any computer'],
      ['نهايات مختلفة جدًا', 'مضحكة ومؤثرة وبموسيقى محبوبة', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [RPG, STORY],
  },
  {
    id: 304430,
    name: ['INSIDE', 'إنسايد'],
    line: ['A boy runs, and you do not know from what.', 'ولد يهرب، ولا تعرف ممَّ.'],
    about: [
      'INSIDE is by the makers of LIMBO. A boy moves through forests, farms and laboratories where people are controlled, and the story is told without a single word.',
      'إنسايد من صانعي ليمبو. يتحرك ولد عبر غابات ومزارع ومختبرات يُتحكم فيها بالبشر، وتُحكى القصة دون كلمة واحدة.',
    ],
    points: [
      ['Puzzles that never repeat', 'An ending people still talk about', 'About four hours long'],
      ['ألغاز لا تتكرر', 'نهاية ما زال الناس يتحدثون عنها', 'نحو أربع ساعات'],
    ],
    gb: 3,
    adults: true,
    tags: [STORY],
  },
  {
    id: 322170,
    name: ['Geometry Dash', 'جيومتري داش'],
    line: ['Jump to the beat. Fail. Try again.', 'اقفز على الإيقاع. افشل. حاول من جديد.'],
    about: [
      'Geometry Dash is a simple and very hard rhythm game. Your cube runs by itself, and you only choose when to jump, fly or turn, in time with the music.',
      'جيومتري داش لعبة إيقاع بسيطة وصعبة جدًا. يجري المكعب وحده وأنت تختار فقط متى يقفز أو يطير أو ينقلب مع الموسيقى.',
    ],
    points: [
      ['Millions of levels made by players', 'Build your own levels', 'Runs on almost any computer'],
      ['ملايين المراحل من صنع اللاعبين', 'اصنع مراحلك', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 1794680,
    name: ['Vampire Survivors', 'فامباير سرفايفرز'],
    line: ['Thirty minutes against an endless night.', 'ثلاثون دقيقة ضد ليل بلا نهاية.'],
    about: [
      'In Vampire Survivors you only move: the weapons attack by themselves. You begin weak, choose an upgrade at each level and end with a screen full of light and thousands of monsters.',
      'في فامباير سرفايفرز تتحرك فقط: الأسلحة تهاجم وحدها. تبدأ ضعيفًا وتختار تطويرًا في كل مستوى وتنتهي بشاشة مليئة بالضوء وآلاف الوحوش.',
    ],
    points: [
      [
        'Learn it in a minute, play it for weeks',
        'Many characters and secrets',
        'Runs on almost any computer',
      ],
      ['تتعلمها في دقيقة وتلعبها لأسابيع', 'شخصيات وأسرار كثيرة', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [COOP],
  },
  {
    id: 960090,
    name: ['Bloons TD 6', 'بلونز تي دي 6'],
    line: ['Monkeys against balloons.', 'قرود ضد بالونات.'],
    about: [
      'Bloons TD 6 is a colourful tower defense game. You place monkeys with darts, cannons and magic along the way and pop every balloon before it gets out.',
      'بلونز تي دي 6 لعبة دفاع أبراج ملونة. تضع قرودًا بسهام ومدافع وسحر على الطريق وتفجّر كل بالون قبل أن يخرج.',
    ],
    points: [
      [
        'More than 20 kinds of monkeys and many heroes',
        'Up to four players online',
        'New maps and events all the time',
      ],
      ['أكثر من 20 نوعًا من القرود وأبطال كثيرون', 'حتى أربعة لاعبين أونلاين', 'خرائط وأحداث جديدة باستمرار'],
    ],
    mac: true,
    arabic: true,
    tags: [COOP, ARABIC],
  },
  {
    id: 246620,
    name: ['Plague Inc: Evolved', 'بليغ إنك: إيفولفد'],
    line: ['Can a disease beat the whole world?', 'هل يستطيع مرض أن يهزم العالم كله؟'],
    about: [
      'In Plague Inc: Evolved you guide a disease from its first patient. It has to spread without being noticed while the countries close their borders and look for a cure.',
      'في بليغ إنك: إيفولفد توجّه مرضًا من أول مصاب. عليه الانتشار دون أن يُلاحظ بينما تغلق الدول حدودها وتبحث عن علاج.',
    ],
    points: [
      [
        'Ten kinds of disease with their own rules',
        'Special stories, even a zombie one',
        'Against or with another player online',
      ],
      ['عشرة أنواع من الأمراض بقواعد خاصة', 'سيناريوهات خاصة حتى مع الزومبي', 'ضد لاعب آخر أو معه أونلاين'],
    ],
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 262060,
    name: ['Darkest Dungeon', 'داركست دنجن 1'],
    line: ['Heroes are strong, until fear gets into them.', 'الأبطال أقوياء، حتى يدخلهم الخوف.'],
    about: [
      'In Darkest Dungeon you send small groups of heroes under an old family house. They fight in turns and suffer from stress, and a frightened hero may refuse, steal or lose control.',
      'في داركست دنجن ترسل مجموعات صغيرة من الأبطال تحت منزل عائلة قديم. يقاتلون بالأدوار ويعانون من الضغط، والبطل الخائف قد يرفض أو يسرق أو يفقد السيطرة.',
    ],
    points: [
      ['A hero who dies is gone', 'Build up the town between trips', 'Hard and dark, with a famous narrator'],
      ['البطل الذي يموت لا يعود', 'طوّر البلدة بين الرحلات', 'صعبة ومظلمة وبراوٍ شهير'],
    ],
    gb: 2,
    mac: true,
    tags: [RPG],
  },
  {
    id: 250900,
    name: ['The Binding of Isaac: Rebirth', 'ذا بايندينغ أوف آيزك: ريبيرث'],
    line: ['A crying child in a basement full of monsters.', 'طفل يبكي في قبو مليء بالوحوش.'],
    about: [
      'In The Binding of Isaac: Rebirth a boy hides from his mother in the basement and fights with his tears. Rooms, enemies and objects are different every time.',
      'في ذا بايندينغ أوف آيزك: ريبيرث يختبئ ولد من أمه في القبو ويقاتل بدموعه. الغرف والأعداء والأشياء مختلفة كل مرة.',
    ],
    points: [
      [
        'Hundreds of objects that change your attack',
        'Runs of about an hour, for years',
        'Dark themes: for adults',
      ],
      ['مئات الأشياء التي تغيّر هجومك', 'جولات من نحو ساعة، لسنوات', 'موضوعات مظلمة: للكبار'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 632470,
    name: ['Disco Elysium - The Final Cut', 'ديسكو إليزيوم'],
    line: ['A detective who does not remember his own name.', 'محقق لا يتذكر اسمه.'],
    about: [
      'Disco Elysium is a role-playing game made of talks and thoughts. You wake up in a hotel with a murder to solve, no memory and twenty-four voices in your head that want to help.',
      'ديسكو إليزيوم لعبة تقمص أدوار من الحوارات والأفكار. تستيقظ في فندق ولديك جريمة قتل لتحلها وبلا ذاكرة وأربعة وعشرون صوتًا في رأسك تريد المساعدة.',
    ],
    points: [
      [
        'No normal fights: words are the weapon',
        'One of the best written games ever',
        'A lot of reading in English',
      ],
      [
        'لا قتال عادي: الكلمات هي السلاح',
        'من أفضل الألعاب كتابة على الإطلاق',
        'فيها قراءة كثيرة بالإنجليزية',
      ],
    ],
    gb: 20,
    mac: true,
    arabic: true,
    tags: [RPG, STORY, ARABIC],
  },
  {
    id: 504230,
    name: ['Celeste', 'سيليست'],
    line: ['Climb the mountain, and be kind to yourself.', 'تسلّق الجبل وكن لطيفًا مع نفسك.'],
    about: [
      'Celeste is a platform game about Madeline, who wants to reach the top of a mountain and meets her own fears on the way. It is hard, but each fall costs only a second.',
      'سيليست لعبة منصات عن مادلين التي تريد الوصول إلى قمة جبل وتقابل مخاوفها في الطريق. إنها صعبة، لكن كل سقطة تكلّف ثانية فقط.',
    ],
    points: [
      [
        'More than 700 small rooms to pass',
        'Help options for anybody who needs them',
        'Beautiful music and an honest story',
      ],
      ['أكثر من 700 غرفة صغيرة تجتازها', 'خيارات مساعدة لمن يحتاجها', 'موسيقى جميلة وقصة صادقة'],
    ],
    mac: true,
    tags: [STORY],
  },
  {
    id: 646570,
    name: ['Slay the Spire', 'سلاي ذا سباير 1'],
    line: ['Build a deck of cards and climb the tower.', 'كوّن مجموعة بطاقات وتسلّق البرج.'],
    about: [
      'Slay the Spire mixes card games with a tower that changes every time. After each fight you choose a new card, and good choices matter more than luck.',
      'تمزج سلاي ذا سباير ألعاب البطاقات مع برج يتغير كل مرة. بعد كل معركة تختار بطاقة جديدة، والاختيار الجيد أهم من الحظ.',
    ],
    points: [
      [
        'Four characters with their own cards',
        'You always see what the enemy will do',
        'Runs on simple computers',
      ],
      ['أربع شخصيات لكل منها بطاقاتها', 'ترى دائمًا ما سيفعله العدو', 'تعمل على الأجهزة البسيطة'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 508440,
    name: ['Totally Accurate Battle Simulator', 'توتالي أكيوريت باتل سيميولاتور'],
    line: ['Silly armies, very serious battles.', 'جيوش مضحكة ومعارك جادة جدًا.'],
    about: [
      'In Totally Accurate Battle Simulator you place wobbly soldiers from many times on a field and press start. Vikings, mammoths, ninjas and gods fall over each other, and you see who wins.',
      'في توتالي أكيوريت باتل سيميولاتور تضع جنودًا مترنحين من أزمنة كثيرة في ساحة وتضغط ابدأ. يتساقط الفايكنغ والماموث والنينجا والآلهة فوق بعضهم وترى من يفوز.',
    ],
    points: [
      ['Make your own soldiers', 'Walk in the battle as one of them', 'Play against a friend online'],
      ['اصنع جنودك', 'سر في المعركة كواحد منهم', 'العب ضد صديق أونلاين'],
    ],
    gb: 4,
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 588650,
    name: ['Dead Cells', 'ديد سيلز'],
    line: ['Die, learn, and run back in faster.', 'مُت وتعلّم وعُد أسرع.'],
    about: [
      'Dead Cells is a quick 2D action game in a castle that changes all the time. When you die you begin again, but new weapons and powers stay with you.',
      'ديد سيلز لعبة أكشن سريعة ثنائية الأبعاد في قلعة تتغير باستمرار. عندما تموت تبدأ من جديد، لكن الأسلحة والقدرات الجديدة تبقى معك.',
    ],
    points: [
      ['Very smooth fights', 'Many ways through the castle', 'More than 100 weapons and skills'],
      ['قتال سلس جدًا', 'طرق كثيرة عبر القلعة', 'أكثر من 100 سلاح ومهارة'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 1313140,
    name: ['Cult of the Lamb', 'كولت أوف ذا لامب'],
    line: ['A sweet little lamb with a dark plan.', 'حمل صغير لطيف بخطة مظلمة.'],
    about: [
      'In Cult of the Lamb a lamb is saved by a strange power and starts a group in its name. You fight through dark forests and then cook, clean and care for your followers.',
      'في كولت أوف ذا لامب تنقذ قوة غريبة حملًا فيؤسس جماعة باسمها. تقاتل عبر غابات مظلمة ثم تطبخ وتنظف وتعتني بأتباعك.',
    ],
    points: [
      [
        'Half action, half village building',
        'A second player on the same screen',
        'Cute to look at, dark in its story',
      ],
      ['نصفها أكشن ونصفها بناء قرية', 'لاعب ثانٍ على نفس الشاشة', 'لطيفة الشكل ومظلمة القصة'],
    ],
    gb: 4,
    mac: true,
    arabic: true,
    tags: [ARABIC],
  },
  {
    id: 1868140,
    name: ['DAVE THE DIVER', 'ديف ذا دايفر'],
    line: ['Fish by day, sushi by night.', 'صيد في النهار وسوشي في الليل.'],
    about: [
      'In DAVE THE DIVER you dive in the mysterious Blue Hole and catch fish. In the evening you serve them in a small sushi restaurant, and the story grows stranger every day.',
      'في ديف ذا دايفر تغوص في «الحفرة الزرقاء» الغامضة وتصطاد السمك. وفي المساء تقدمه في مطعم سوشي صغير، وتزداد القصة غرابة كل يوم.',
    ],
    points: [
      ['Always something new to do', 'Funny people and big sea creatures', 'Calm and full of surprises'],
      ['هناك دائمًا شيء جديد تفعله', 'شخصيات مضحكة ومخلوقات بحرية كبيرة', 'هادئة ومليئة بالمفاجآت'],
    ],
    gb: 10,
    mac: true,
    tags: [STORY],
  },
  {
    id: 753640,
    name: ['Outer Wilds', 'آوتر وايلدز'],
    line: [
      'You have twenty-two minutes before the sun explodes.',
      'لديك اثنتان وعشرون دقيقة قبل أن تنفجر الشمس.',
    ],
    about: [
      'In Outer Wilds you fly a small wooden ship through a tiny solar system. The sun explodes, you wake up again, and only what you have learned stays with you.',
      'في آوتر وايلدز تطير بسفينة خشبية صغيرة في نظام شمسي صغير. تنفجر الشمس وتستيقظ من جديد، ولا يبقى معك إلا ما تعلمته.',
    ],
    points: [
      [
        'No fights: curiosity leads you',
        'Planets that change while you watch',
        'Read nothing about it before you play',
      ],
      ['لا قتال: الفضول يقودك', 'كواكب تتغير أمام عينيك', 'لا تقرأ عنها شيئًا قبل أن تلعب'],
    ],
    gb: 8,
    tags: [OPEN, STORY],
  },
  {
    id: 2379780,
    name: ['Balatro', 'بالاترو'],
    line: ['Poker cards, crazy jokers and very large numbers.', 'ورق بوكر وجوكرات مجنونة وأرقام كبيرة جدًا.'],
    about: [
      'Balatro uses the hands of poker for a clever card game without real money. Jokers change the rules and lift your points, and you try to beat a higher number each round.',
      'تستخدم بالاترو توزيعات البوكر في لعبة بطاقات ذكية بلا مال حقيقي. تغيّر الجوكرات القواعد وترفع نقاطك، وتحاول تجاوز رقم أعلى في كل جولة.',
    ],
    points: [
      ['150 jokers to discover', 'You do not need to know poker', 'Runs on almost any computer'],
      ['150 جوكر تكتشفها', 'لا تحتاج إلى معرفة البوكر', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 2868840,
    name: ['Slay the Spire 2', 'سلاي ذا سباير 2'],
    line: ['The Spire is open again, and hungrier.', 'فُتح البرج من جديد، وهو أشد جوعًا.'],
    about: [
      'Slay the Spire 2 is the second part of the famous card game. Build a deck, climb a tower that is never the same twice, and this time you can bring friends.',
      'سلاي ذا سباير 2 هي الجزء الثاني من لعبة البطاقات الشهيرة. كوّن مجموعتك وتسلّق برجًا لا يتكرر أبدًا، وهذه المرة يمكنك أن تصحب أصدقاءك.',
    ],
    points: [
      [
        'New characters beside the ones you know',
        'Climb alone or with friends online',
        'New cards, relics and enemies',
        'Still in early access: the makers keep adding to it',
      ],
      [
        'شخصيات جديدة بجانب التي تعرفها',
        'تسلّق وحدك أو مع أصدقائك أونلاين',
        'بطاقات وآثار وأعداء جدد',
        'ما زالت في الوصول المبكر: يواصل صنّاعها الإضافة إليها',
      ],
    ],
    gb: 4,
    mac: true,
    tags: [COOP],
  },
];
