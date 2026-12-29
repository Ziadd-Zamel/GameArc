import { ARABIC, COOP, HORROR, ONLINE, OPEN, RPG, STORY, SURVIVAL, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const SURVIVAL_AND_FRIENDS_GAMES: WrittenGame[] = [
  {
    id: 264710,
    name: ['Subnautica', 'سبنوتيكا 1'],
    line: ['Survive on a planet covered by an ocean.', 'انجُ على كوكب يغطيه المحيط.'],
    about: [
      'In Subnautica your ship crashes on an alien ocean planet. You dive for food and materials, build bases and submarines under the water and go deeper to find a way home.',
      'في سبنوتيكا تتحطم سفينتك على كوكب محيطي غريب. تغوص بحثًا عن الطعام والمواد، وتبني القواعد والغواصات تحت الماء وتنزل أعمق لتجد طريق العودة.',
    ],
    points: [
      [
        'Beautiful above, frightening below',
        'A mystery that you find yourself',
        'Four modes, with or without hunger and death',
      ],
      ['جميلة في الأعلى ومخيفة في الأسفل', 'لغز تكتشفه بنفسك', 'أربعة أطوار بالجوع والموت أو بدونهما'],
    ],
    gb: 20,
    mac: true,
    tags: [SURVIVAL, OPEN, STORY],
  },
  {
    id: 848450,
    name: ['Subnautica: Below Zero', 'سبنوتيكا: بيلو زيرو'],
    line: ['Back to the planet, this time under the ice.', 'العودة إلى الكوكب، وهذه المرة تحت الجليد.'],
    about: [
      'Subnautica: Below Zero takes place two years later in a frozen part of the planet. Robin Ayou comes to find out what happened to her sister.',
      'تدور سبنوتيكا: بيلو زيرو بعد عامين في منطقة متجمدة من الكوكب. تأتي روبن أيو لتعرف ما حدث لأختها.',
    ],
    points: [
      [
        'Caves of ice and life on land too',
        'A new submarine made of parts',
        'More story than the first game',
      ],
      ['كهوف جليدية وحياة على اليابسة أيضًا', 'غواصة جديدة من أجزاء', 'قصة أكثر من الجزء الأول'],
    ],
    gb: 15,
    mac: true,
    tags: [SURVIVAL, OPEN, STORY],
  },
  {
    id: 1962700,
    name: ['Subnautica 2', 'سبنوتيكا 2'],
    line: ['A new ocean, and now with friends.', 'محيط جديد، والآن مع أصدقائك.'],
    about: [
      'Subnautica 2 takes the series to another alien world. For the first time up to four players can dive, build and explore together, or you can go alone as before.',
      'تأخذ سبنوتيكا 2 السلسلة إلى عالم غريب آخر. ولأول مرة يستطيع حتى أربعة لاعبين الغوص والبناء والاستكشاف معًا، أو يمكنك اللعب وحدك كما كان.',
    ],
    points: [
      ['Online co-op for up to four', 'Build bases in any shape', 'New creatures and deeper secrets'],
      ['لعب تعاوني أونلاين حتى أربعة', 'ابنِ القواعد بأي شكل', 'مخلوقات جديدة وأسرار أعمق'],
    ],
    gb: 50,
    tags: [SURVIVAL, OPEN, COOP],
  },
  {
    id: 448510,
    name: ['Overcooked', 'أوفركوكد 1'],
    line: ['Cook together, shout together.', 'اطبخوا معًا واصرخوا معًا.'],
    about: [
      'In Overcooked up to four cooks work in one very strange kitchen. You cut, cook, serve and wash while the floor moves or the kitchen catches fire.',
      'في أوفركوكد يعمل حتى أربعة طهاة في مطبخ غريب جدًا. تقطعون وتطبخون وتقدمون وتغسلون بينما تتحرك الأرض أو يحترق المطبخ.',
    ],
    points: [
      ['For one to four players on the same screen', 'Simple controls, hard teamwork', 'Great for families'],
      ['من لاعب إلى أربعة على نفس الشاشة', 'تحكم بسيط وعمل جماعي صعب', 'رائعة للعائلة'],
    ],
    tags: [],
  },
  {
    id: 728880,
    name: ['Overcooked! 2', 'أوفركوكد 2'],
    line: ['More kitchens, more recipes, and now online.', 'مطابخ ووصفات أكثر، والآن أونلاين.'],
    about: [
      'Overcooked! 2 returns to the Onion Kingdom, where hungry bread zombies need food. You can throw ingredients to each other now, over rivers, balloons and holes in the floor.',
      'تعود أوفركوكد 2 إلى مملكة البصل حيث يحتاج زومبي الخبز إلى الطعام. يمكنكم الآن رمي المكونات لبعضكم فوق الأنهار والمناطيد والفجوات.',
    ],
    points: [
      [
        'Up to four players, online or on one screen',
        'Sushi, pizza, burgers and more',
        'Short levels that are easy to restart',
      ],
      ['حتى أربعة لاعبين أونلاين أو على شاشة واحدة', 'سوشي وبيتزا وبرغر وغيرها', 'مراحل قصيرة سهلة الإعادة'],
    ],
    gb: 3,
    mac: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 219740,
    name: ["Don't Starve", 'دونت ستارف'],
    line: ['Eat, stay warm and keep your mind.', 'كُل وابقَ دافئًا وحافظ على عقلك.'],
    about: [
      "In Don't Starve the scientist Wilson is taken to a dark world by a demon. You gather, craft and build a camp, and every night the dark is waiting outside your fire.",
      'في دونت ستارف يأخذ شيطان العالِم ويلسون إلى عالم مظلم. تجمع وتصنع وتبني معسكرًا، وفي كل ليلة ينتظرك الظلام خارج نارك.',
    ],
    points: [
      ['Drawn like a strange old storybook', 'A different world each time', 'If you die, you begin again'],
      ['مرسومة ككتاب قصص قديم وغريب', 'عالم مختلف كل مرة', 'إذا متّ تبدأ من جديد'],
    ],
    mac: true,
    tags: [SURVIVAL, OPEN],
  },
  {
    id: 322330,
    name: ["Don't Starve Together", 'دونت ستارف توجيذر'],
    line: ['The same hunger, shared with friends.', 'الجوع نفسه، لكن مع أصدقائك.'],
    about: [
      "Don't Starve Together is the version made for several players. You survive the seasons as a group, each with a character that has other strengths and needs.",
      'دونت ستارف توجيذر هي النسخة المصممة لعدة لاعبين. تنجون من الفصول كمجموعة، ولكل منكم شخصية بقدرات واحتياجات مختلفة.',
    ],
    points: [
      [
        'Private worlds with friends or open ones',
        'Giants that come with the seasons',
        'Dead friends can be brought back',
      ],
      ['عوالم خاصة مع أصدقائك أو مفتوحة للجميع', 'عمالقة يأتون مع الفصول', 'يمكن إعادة الأصدقاء إلى الحياة'],
    ],
    gb: 3,
    mac: true,
    tags: [SURVIVAL, OPEN, COOP, ONLINE],
  },
  {
    id: 433340,
    name: ['Slime Rancher', 'سلايم رانشر 1'],
    line: [
      'A farm of smiling slimes, a thousand light years away.',
      'مزرعة سلايم مبتسم على بعد ألف سنة ضوئية.',
    ],
    about: [
      'In Slime Rancher you are Beatrix LeBeau, who moves to a far planet to raise slimes. You catch them with a vacuum, feed them, mix them and sell what they leave behind.',
      'في سلايم رانشر أنت بياتريكس لوبو التي تنتقل إلى كوكب بعيد لتربية السلايم. تجمعهم بمكنسة وتطعمهم وتخلط أنواعهم وتبيع ما يتركونه.',
    ],
    points: [
      ['Cute, colourful and calm', 'Explore for new kinds of slimes', 'Good for children and adults'],
      ['لطيفة وملونة وهادئة', 'استكشف بحثًا عن أنواع جديدة', 'مناسبة للصغار والكبار'],
    ],
    mac: true,
    tags: [OPEN],
  },
  {
    id: 1657630,
    name: ['Slime Rancher 2', 'سلايم رانشر 2'],
    line: ['Beatrix finds an island full of colours.', 'بياتريكس تجد جزيرة مليئة بالألوان.'],
    about: [
      'Slime Rancher 2 takes Beatrix across the Slime Sea to Rainbow Island. She lives in a glass house, finds new slimes and learns the secrets of the island.',
      'تأخذ سلايم رانشر 2 بياتريكس عبر بحر السلايم إلى جزيرة قوس قزح. تعيش في بيت زجاجي وتجد أنواعًا جديدة وتعرف أسرار الجزيرة.',
    ],
    points: [
      ['New slimes such as cotton and angler', 'A larger and prettier world', 'Good for children and adults'],
      ['سلايم جديد مثل القطني والصياد', 'عالم أكبر وأجمل', 'مناسبة للصغار والكبار'],
    ],
    gb: 8,
    tags: [OPEN],
  },
  {
    id: 548430,
    name: ['Deep Rock Galactic', 'ديب روك غالاكتيك'],
    line: ['Four dwarves, dark caves and a lot of gold.', 'أربعة أقزام وكهوف مظلمة وكثير من الذهب.'],
    about: [
      'Deep Rock Galactic is a co-op shooter for one to four players. You land on a dangerous planet, dig through caves that change every time, collect minerals and run back before the ship leaves.',
      'ديب روك غالاكتيك لعبة تصويب تعاونية من لاعب إلى أربعة. تهبطون على كوكب خطير وتحفرون في كهوف تتغير كل مرة وتجمعون المعادن وتعودون قبل رحيل السفينة.',
    ],
    points: [
      [
        'Four classes that need each other',
        'Everything around you can be dug',
        'A friendly community and free seasons',
      ],
      ['أربع فئات تحتاج إلى بعضها', 'كل ما حولك يمكن حفره', 'مجتمع ودود ومواسم مجانية'],
    ],
    gb: 3,
    tags: [COOP],
  },
  {
    id: 2321470,
    name: ['Deep Rock Galactic: Survivor', 'ديب روك غالاكتيك: سرفايفر'],
    line: ['One dwarf against the whole planet.', 'قزم واحد ضد الكوكب كله.'],
    about: [
      'Deep Rock Galactic: Survivor is a single-player game seen from above. Your weapons shoot by themselves while you move, mine and choose upgrades, and the number of aliens keeps growing.',
      'ديب روك غالاكتيك: سرفايفر لعبة للاعب واحد بمنظور من أعلى. تطلق أسلحتك النار وحدها بينما تتحرك وتحفر وتختار التطويرات، ويزداد عدد المخلوقات باستمرار.',
    ],
    points: [
      ['Dig your own way out of trouble', 'Short runs, always different', 'Runs on simple computers'],
      ['احفر طريقك للخروج من المأزق', 'جولات قصيرة مختلفة دائمًا', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 2,
    tags: [],
  },
  {
    id: 248820,
    name: ['Risk of Rain (2013)', 'ريسك أوف رين 1'],
    line: ['The longer you stay, the harder it gets.', 'كلما بقيت أطول أصبحت أصعب.'],
    about: [
      'Risk of Rain is a 2D action game with pixel graphics. Your ship crashes on a strange planet and you look for the way out, while time itself makes the enemies stronger.',
      'ريسك أوف رين لعبة أكشن ثنائية الأبعاد برسومات بكسل. تتحطم سفينتك على كوكب غريب وتبحث عن المخرج، بينما يجعل الوقت نفسه الأعداء أقوى.',
    ],
    points: [
      [
        'More than 100 items that work together',
        'Alone or with up to three friends',
        'Runs on almost any computer',
      ],
      ['أكثر من 100 عنصر تعمل معًا', 'وحدك أو مع حتى ثلاثة أصدقاء', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [COOP],
  },
  {
    id: 632360,
    name: ['Risk of Rain 2', 'ريسك أوف رين 2'],
    line: ['The same storm, now in three dimensions.', 'العاصفة نفسها، والآن بثلاثة أبعاد.'],
    about: [
      'Risk of Rain 2 moves the series to a 3D world. You fight waves of monsters, collect items without limit and become so strong that the screen fills with light.',
      'تنقل ريسك أوف رين 2 السلسلة إلى عالم ثلاثي الأبعاد. تقاتل أمواجًا من الوحوش وتجمع العناصر بلا حد وتصبح قويًا حتى تمتلئ الشاشة بالضوء.',
    ],
    points: [
      ['Up to four players online', 'Characters who play in very different ways', 'No two runs are the same'],
      ['حتى أربعة لاعبين أونلاين', 'شخصيات بأساليب لعب مختلفة جدًا', 'لا تتشابه جولتان'],
    ],
    gb: 4,
    tags: [COOP],
  },
  {
    id: 1337520,
    name: ['Risk of Rain Returns', 'ريسك أوف رين ريتيرنز'],
    line: ['The first game, made again with love.', 'الجزء الأول معادًا بعناية.'],
    about: [
      'Risk of Rain Returns is a new version of the 2013 game. The pixel art is drawn again, there are more characters and items, and playing online is much easier.',
      'ريسك أوف رين ريتيرنز نسخة جديدة من لعبة 2013. أُعيد رسم البكسل، وفيها شخصيات وعناصر أكثر، واللعب أونلاين أسهل بكثير.',
    ],
    points: [
      ['15 survivors to play', 'Short trials that teach and reward', 'Play online or on the same screen'],
      ['15 شخصية تلعب بها', 'تحديات قصيرة تعلّم وتكافئ', 'العب أونلاين أو على نفس الشاشة'],
    ],
    tags: [COOP],
  },
  {
    id: 945360,
    name: ['Among Us', 'أمونج أس'],
    line: ['One of your friends is lying.', 'أحد أصدقائك يكذب.'],
    about: [
      'In Among Us 4 to 15 players repair a spaceship while one or more of them secretly kill the others. When a body is found everybody talks, and the group votes someone out.',
      'في أمونج أس يصلح من 4 إلى 15 لاعبًا سفينة فضاء بينما يقتل واحد أو أكثر منهم الآخرين سرًا. وعند العثور على جثة يتحدث الجميع ويصوّتون لطرد أحدهم.',
    ],
    points: [
      [
        'Online or in the same room',
        'Play with friends on phones and consoles',
        'Runs on almost any computer',
      ],
      ['أونلاين أو في نفس الغرفة', 'العب مع أصدقاء على الهواتف والأجهزة', 'تعمل على أي جهاز تقريبًا'],
    ],
    tags: [ONLINE],
  },
  {
    id: 218620,
    name: ['PAYDAY 2', 'باي داي 2'],
    line: [
      'Put on the mask and rob the bank with three friends.',
      'ارتدِ القناع واسرق البنك مع ثلاثة أصدقاء.',
    ],
    about: [
      'PAYDAY 2 is a co-op shooter about big robberies. A team of four plans the job, tries to do it quietly, and fights the police when it goes wrong.',
      'باي داي 2 لعبة تصويب تعاونية عن السرقات الكبيرة. يخطط فريق من أربعة للمهمة ويحاول تنفيذها بهدوء ويقاتل الشرطة إذا فشل.',
    ],
    points: [
      [
        'Loud with guns or silent without a trace',
        'Many skills, masks and weapons',
        'Banks, jewellers, casinos and more',
      ],
      ['بصخب الأسلحة أو بصمت دون أثر', 'مهارات وأقنعة وأسلحة كثيرة', 'بنوك ومحلات مجوهرات وكازينوهات وغيرها'],
    ],
    gb: 32,
    adults: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 477160,
    name: ['Human Fall Flat', 'هيومن فول فلات'],
    line: ['A soft little man, and nothing goes to plan.', 'رجل صغير رخو ولا شيء يسير كما خُطط له.'],
    about: [
      'Human Fall Flat is a funny puzzle game. Your character walks like rubber and grabs with two clumsy hands, and you use them to climb, swing and move things.',
      'هيومن فول فلات لعبة ألغاز مضحكة. تمشي شخصيتك كالمطاط وتمسك بيدين خرقاوين، وتستخدمهما للتسلق والتأرجح وتحريك الأشياء.',
    ],
    points: [
      ['Up to eight players online', 'Two players on the same screen', 'New free levels'],
      ['حتى ثمانية لاعبين أونلاين', 'لاعبان على نفس الشاشة', 'مراحل مجانية جديدة'],
    ],
    mac: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 1222700,
    name: ['A Way Out', 'أ واي آوت'],
    line: ['Two prisoners, one plan, and you need a friend.', 'سجينان وخطة واحدة، وتحتاج إلى صديق.'],
    about: [
      'A Way Out can only be played by two. Leo and Vincent break out of prison and run together, and the screen shows both of them at the same time.',
      'لا يمكن لعب أ واي آوت إلا بلاعبين اثنين. يهرب ليو وفينسنت من السجن ويفرّان معًا، وتعرض الشاشة الاثنين في الوقت نفسه.',
    ],
    points: [
      [
        'For two players only, online or on one screen',
        'Your friend does not need to buy it to play online',
        'By the maker of It Takes Two',
      ],
      [
        'للاعبين اثنين فقط أونلاين أو على شاشة واحدة',
        'صديقك لا يحتاج إلى شرائها للعب أونلاين',
        'من مبتكر It Takes Two',
      ],
    ],
    gb: 25,
    adults: true,
    account: 'EA',
    tags: [STORY, COOP],
  },
  {
    id: 2567870,
    name: ['Chained Together', 'تشيند توجيذر'],
    line: ['Climb out of Hell, tied to your friends.', 'اصعد من الجحيم مقيدًا بأصدقائك.'],
    about: [
      'In Chained Together a chain connects you to your friends. If one falls, all may fall, so you climb and jump in the same rhythm from the bottom of Hell to the sky.',
      'في تشيند توجيذر تربطك سلسلة بأصدقائك. إذا سقط واحد فقد يسقط الجميع، فتتسلقون وتقفزون بإيقاع واحد من قاع الجحيم إلى السماء.',
    ],
    points: [
      ['One to four players', 'Online or on the same screen', 'With or without checkpoints'],
      ['من لاعب إلى أربعة', 'أونلاين أو على نفس الشاشة', 'بنقاط حفظ أو بدونها'],
    ],
    gb: 8,
    tags: [COOP],
  },
  {
    id: 1943950,
    name: ['Escape the Backrooms', 'إسكيب ذا باك رومز'],
    line: ['Empty yellow rooms that never seem to end.', 'غرف صفراء فارغة لا يبدو أن لها نهاية.'],
    about: [
      'Escape the Backrooms is based on the internet legend of the same name. Alone or with friends you walk through more than thirty strange levels and avoid what lives in them.',
      'إسكيب ذا باك رومز مبنية على أسطورة الإنترنت الشهيرة. وحدك أو مع أصدقائك تسير في أكثر من ثلاثين مستوى غريبًا وتتجنب ما يعيش فيها.',
    ],
    points: [
      [
        'Up to four players, with voice that fades by distance',
        'Each level has its own rules',
        'Puzzles, hiding and running',
      ],
      ['حتى أربعة لاعبين بصوت يخفت مع المسافة', 'لكل مستوى قواعده', 'ألغاز واختباء وركض'],
    ],
    gb: 25,
    tags: [HORROR, COOP],
  },
  {
    id: 2881650,
    name: ['Content Warning', 'كونتنت وورنينغ'],
    line: ['Film something scary, become famous.', 'صوّر شيئًا مخيفًا وكن مشهورًا.'],
    about: [
      'In Content Warning you and your friends go down into the Old World with one camera. You film monsters and each other, come back alive and watch how many views you get.',
      'في كونتنت وورنينغ تنزل مع أصدقائك إلى العالم القديم بكاميرا واحدة. تصورون الوحوش وبعضكم وتعودون أحياء وترون عدد المشاهدات.',
    ],
    points: [
      [
        'Watch your own films together',
        'Buy lights and strange tools with your earnings',
        'Made to be played with friends',
      ],
      ['شاهدوا أفلامكم معًا', 'اشتروا أضواء وأدوات غريبة بأرباحكم', 'مصممة للعب مع الأصدقاء'],
    ],
    gb: 4,
    tags: [HORROR, COOP],
  },
  {
    id: 3949040,
    name: ['RV There Yet?', 'آر في ذير يت'],
    line: ['Get the camper home, whatever it takes.', 'أعيدوا عربة التخييم إلى المنزل مهما كلّف الأمر.'],
    about: [
      'In RV There Yet? up to four friends drive an old camper through a wild valley. The road is broken, so you pull, push and lift the van with a winch.',
      'في آر في ذير يت يقود حتى أربعة أصدقاء عربة تخييم قديمة عبر وادٍ بري. الطريق مكسور، فتسحبون العربة وتدفعونها وترفعونها بالونش.',
    ],
    points: [
      ['Funny physics and bad ideas', 'Bears, cliffs and mud', 'Good for one long evening with friends'],
      ['فيزياء مضحكة وأفكار سيئة', 'دببة ومنحدرات ووحل', 'مناسبة لأمسية طويلة مع الأصدقاء'],
    ],
    tags: [COOP],
  },
  {
    id: 3097560,
    name: ["Liar's Bar", 'لايرز بار'],
    line: ['Lie well, or pay for it.', 'اكذب جيدًا أو ادفع الثمن.'],
    about: [
      "Liar's Bar is an online table game for four animal characters in a dark bar. You play cards or dice, say what you have, and the others decide whether they believe you.",
      'لايرز بار لعبة طاولة أونلاين لأربع شخصيات حيوانية في بار مظلم. تلعبون الورق أو النرد وتقول ما لديك ويقرر الآخرون إن كانوا يصدقونك.',
    ],
    points: [
      ['Rules that you learn in a minute', 'Best with friends and a microphone', 'For adults'],
      ['قواعد تتعلمها في دقيقة', 'الأفضل مع أصدقاء وميكروفون', 'للكبار'],
    ],
    gb: 15,
    tags: [ONLINE],
  },
  {
    id: 285900,
    name: ['Gang Beasts', 'غانغ بيستس'],
    line: ['Soft jelly fighters on dangerous roofs.', 'مقاتلون من الجيلي على أسطح خطيرة.'],
    about: [
      'Gang Beasts is a party game where jelly people push, hold and throw each other. The last one still in the arena wins, and most fights end with a laugh.',
      'غانغ بيستس لعبة حفلات يدفع فيها أشخاص من الجيلي بعضهم ويمسكون ويرمون. ويفوز آخر من يبقى في الساحة، وتنتهي معظم المعارك بالضحك.',
    ],
    points: [
      ['Trains, lifts, wheels and fire', 'Online or on the same screen', 'Strange costumes'],
      ['قطارات ومصاعد وعجلات ونار', 'أونلاين أو على نفس الشاشة', 'أزياء غريبة'],
    ],
    gb: 2,
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 204360,
    name: ['Castle Crashers', 'كاسل كراشرز'],
    line: ['Four knights, one princess and very many enemies.', 'أربعة فرسان وأميرة وأعداء كثيرون جدًا.'],
    about: [
      'Castle Crashers is a side-view fighting adventure drawn like a cartoon. Up to four knights beat their way through armies, ogres and stranger things to save the princesses.',
      'كاسل كراشرز مغامرة قتال جانبية مرسومة كالكرتون. يشق حتى أربعة فرسان طريقهم عبر الجيوش والغيلان وأشياء أغرب لينقذوا الأميرات.',
    ],
    points: [
      ['Many characters, weapons and pets', 'Online or on the same screen', 'Runs on almost any computer'],
      ['شخصيات وأسلحة وحيوانات أليفة كثيرة', 'أونلاين أو على نفس الشاشة', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    editions: [16675],
    tags: [COOP, ONLINE],
  },
  {
    id: 1599600,
    name: ['PlateUp!', 'بليت أب'],
    line: ['Cook, serve, and build a restaurant that runs itself.', 'اطبخ وقدّم وابنِ مطعمًا يعمل وحده.'],
    about: [
      'In PlateUp! you open a restaurant and choose its dishes. After each day you buy equipment and change the kitchen, and with time machines can do the work for you.',
      'في بليت أب تفتح مطعمًا وتختار أطباقه. بعد كل يوم تشتري المعدات وتغيّر المطبخ، ومع الوقت تستطيع الآلات العمل بدلًا منك.',
    ],
    points: [
      [
        'One to four players, online or on one screen',
        'A new building every time',
        'Lose one customer and you start again',
      ],
      ['من لاعب إلى أربعة أونلاين أو على شاشة واحدة', 'مبنى جديد كل مرة', 'اخسر زبونًا واحدًا فتبدأ من جديد'],
    ],
    gb: 2,
    tags: [COOP],
  },
  {
    id: 2835570,
    name: ['Buckshot Roulette', 'باكشوت روليت'],
    line: ['A dark room, a table and a very dangerous game.', 'غرفة مظلمة وطاولة ولعبة خطيرة جدًا.'],
    about: [
      'Buckshot Roulette is a short horror game about chance. You sit opposite the Dealer, count the shells and use objects such as a magnifying glass to turn luck to your side.',
      'باكشوت روليت لعبة رعب قصيرة عن الحظ. تجلس أمام الموزّع وتعدّ الطلقات وتستخدم أدوات مثل العدسة المكبرة لتقلب الحظ لصالحك.',
    ],
    points: [
      ['Rounds of about fifteen minutes', 'Online tables for up to four', 'For adults only'],
      ['جولات من نحو خمس عشرة دقيقة', 'طاولات أونلاين حتى أربعة', 'للكبار فقط'],
    ],
    tags: [HORROR, ONLINE],
  },
  {
    id: 962130,
    name: ['Grounded', 'غراوندد'],
    line: ['As small as an ant, in your own garden.', 'بحجم نملة في حديقة منزلك.'],
    about: [
      'In Grounded four teenagers wake up tiny in a back garden. Grass is a forest, spiders are monsters, and you build a base from leaves while you look for a way to grow again.',
      'في غراوندد يستيقظ أربعة مراهقين بحجم صغير جدًا في حديقة منزل. العشب غابة والعناكب وحوش، وتبني قاعدة من الأوراق بينما تبحث عن طريقة لتكبر من جديد.',
    ],
    points: [
      [
        'One to four players online',
        'Armour made from the insects you defeat',
        'A mode that makes spiders less scary',
      ],
      ['من لاعب إلى أربعة أونلاين', 'دروع من الحشرات التي تهزمها', 'طور يجعل العناكب أقل رعبًا'],
    ],
    gb: 8,
    arabic: true,
    tags: [SURVIVAL, COOP, OPEN, ARABIC],
  },
  {
    id: 1172620,
    name: ['Sea of Thieves: 2026 Edition', 'سي أوف ثيفز'],
    line: ["Your ship, your crew and someone else's treasure.", 'سفينتك وطاقمك وكنز شخص آخر.'],
    about: [
      'Sea of Thieves is an online pirate game. You sail with friends, follow maps to treasure and meet other crews, who may help you or sink you.',
      'سي أوف ثيفز لعبة قراصنة أونلاين. تبحر مع أصدقائك وتتبع الخرائط إلى الكنوز وتقابل أطقمًا أخرى قد تساعدك أو تغرقك.',
    ],
    points: [
      [
        'Steer, repair and fire the cannons together',
        'Stories with skeletons, krakens and curses',
        'It needs an internet connection to play',
      ],
      [
        'قودوا السفينة وأصلحوها وأطلقوا المدافع معًا',
        'قصص بهياكل عظمية وكراكن ولعنات',
        'تحتاج إلى الإنترنت للعب',
      ],
    ],
    gb: 100,
    account: 'Microsoft',
    tags: [OPEN, ONLINE, COOP],
  },
  {
    id: 648800,
    name: ['Raft', 'رافت'],
    line: ['A few planks, a hook and a hungry shark.', 'بضعة ألواح وخطاف وقرش جائع.'],
    about: [
      'Raft begins on a tiny raft in the middle of the ocean. You pull wood and plastic from the water, make drinking water, grow food and build your raft into a floating house.',
      'تبدأ رافت على طوف صغير جدًا وسط المحيط. تسحب الخشب والبلاستيك من الماء وتحلّي الماء وتزرع الطعام وتبني طوفك حتى يصبح منزلًا عائمًا.',
    ],
    points: [
      [
        'Alone or with friends online',
        'Islands and places with a story',
        'The shark eats your raft: be ready',
      ],
      ['وحدك أو مع أصدقائك أونلاين', 'جزر وأماكن لها قصة', 'القرش يأكل طوفك: كن مستعدًا'],
    ],
    gb: 10,
    tags: [SURVIVAL, COOP, OPEN],
  },
  {
    id: 1260320,
    name: ['Party Animals', 'بارتي أنيملز'],
    line: ['Puppies and kittens who fight like champions.', 'جراء وقطط صغيرة تقاتل كالأبطال.'],
    about: [
      'Party Animals is a funny party game with soft animals. You punch, throw and carry each other out of the arena in short team matches with real-looking physics.',
      'بارتي أنيملز لعبة حفلات مضحكة بحيوانات ناعمة. تضربون وترمون وتحملون بعضكم خارج الساحة في مباريات جماعية قصيرة بفيزياء واقعية.',
    ],
    points: [
      ['Dogs, cats, ducks, dinosaurs and more', 'Online or on the same screen', 'Good for all ages'],
      ['كلاب وقطط وبط وديناصورات وغيرها', 'أونلاين أو على نفس الشاشة', 'مناسبة لكل الأعمار'],
    ],
    gb: 12,
    tags: [ONLINE, COOP],
  },
  {
    id: 892970,
    name: ['Valheim', 'فالهايم'],
    line: ['Prove yourself in the land after death.', 'أثبت نفسك في أرض ما بعد الموت.'],
    about: [
      'Valheim is a survival game for one to ten players inspired by the Vikings. You build houses and ships, sail to new lands and defeat great beasts for Odin.',
      'فالهايم لعبة بقاء من لاعب إلى عشرة مستوحاة من الفايكنغ. تبنون المنازل والسفن وتبحرون إلى أراضٍ جديدة وتهزمون وحوشًا عظيمة من أجل أودين.',
    ],
    points: [
      [
        'A huge world, different for each group',
        'Building with real weight and support',
        'Small download and simple graphics with beautiful light',
      ],
      ['عالم ضخم مختلف لكل مجموعة', 'بناء بوزن ودعامات حقيقية', 'حجم صغير ورسومات بسيطة بإضاءة جميلة'],
    ],
    mac: true,
    tags: [SURVIVAL, COOP, OPEN],
  },
  {
    id: 1478500,
    name: ['Big Walk', 'بيغ ووك'],
    line: ['Get lost with your best friends.', 'تُه مع أفضل أصدقائك.'],
    about: [
      "Big Walk is a funny online walk with friends from the makers of Untitled Goose Game. Find your way through a wide world, solve puzzles together and talk, until you suddenly can't.",
      'بيغ ووك نزهة أونلاين مضحكة مع الأصدقاء من صنّاع Untitled Goose Game. اعثروا على طريقكم في عالم واسع، وحلّوا الألغاز معًا وتحدثوا، إلى أن تعجزوا فجأة عن الكلام.',
    ],
    points: [
      [
        'Voices get quieter with distance',
        'Point and wave when you cannot speak',
        'You need friends: it is made only for playing online',
      ],
      [
        'الأصوات تخفت مع المسافة',
        'أشر ولوّح عندما لا تستطيع الكلام',
        'تحتاج إلى أصدقاء: صُممت للعب أونلاين فقط',
      ],
    ],
    mac: true,
    tags: [OPEN, COOP],
  },
  {
    id: 815370,
    name: ['Green Hell', 'غرين هيل'],
    line: ['Alone in the Amazon, with only what you know.', 'وحدك في الأمازون بما تعرفه فقط.'],
    about: [
      'Green Hell is a survival game with real methods. You make fire, look for wounds on your body, find the right plants and keep your mind healthy in the rainforest.',
      'غرين هيل لعبة بقاء بطرق حقيقية. تشعل النار وتفحص جسمك بحثًا عن الجروح وتجد النباتات المناسبة وتحافظ على عقلك سليمًا في الغابة.',
    ],
    points: [
      ['A story about a man looking for his wife', 'Up to four players online', 'Jaguars, snakes and tribes'],
      ['قصة رجل يبحث عن زوجته', 'حتى أربعة لاعبين أونلاين', 'نمور وثعابين وقبائل'],
    ],
    gb: 8,
    tags: [SURVIVAL, COOP, OPEN, STORY],
  },
  {
    id: 282070,
    name: ['This War of Mine', 'ذيس وور أوف ماين'],
    line: ['War from the side of those who do not fight.', 'الحرب من جانب من لا يقاتلون.'],
    about: [
      'In This War of Mine you take care of a few ordinary people in a city at war. By day you cook and repair, and by night one of them goes out to find food, and maybe to steal it.',
      'في ذيس وور أوف ماين تعتني ببضعة أشخاص عاديين في مدينة في حرب. نهارًا تطبخ وتصلح، وليلًا يخرج أحدهم ليجد الطعام وربما ليسرقه.',
    ],
    points: [
      [
        'Choices that stay in your mind',
        'Each person feels guilt, hunger and fear',
        'Runs on simple computers',
      ],
      ['قرارات تبقى في ذهنك', 'كل شخص يشعر بالذنب والجوع والخوف', 'تعمل على الأجهزة البسيطة'],
    ],
    tags: [SURVIVAL, STORY],
  },
  {
    id: 323190,
    name: ['Frostpunk', 'فروست بنك'],
    line: ['The last city on Earth, around one great fire.', 'آخر مدينة على الأرض حول نار واحدة كبيرة.'],
    about: [
      'In Frostpunk the world has frozen, and you lead the last people around a giant heater. You need coal, food and hope, and the laws you make show who you are.',
      'في فروست بنك تجمّد العالم، وأنت تقود آخر الناس حول مدفأة عملاقة. تحتاج إلى الفحم والطعام والأمل، والقوانين التي تضعها تكشف من تكون.',
    ],
    points: [
      [
        'Build the city in a ring',
        'Send people out into the snow',
        'Hard decisions about work, food and children',
      ],
      ['ابنِ المدينة في حلقة', 'أرسل الناس إلى الثلوج', 'قرارات صعبة عن العمل والطعام والأطفال'],
    ],
    gb: 8,
    adults: true,
    tags: [SURVIVAL],
  },
  {
    id: 305620,
    name: ['The Long Dark', 'ذا لونغ دارك'],
    line: ['No zombies. Only you and the cold.', 'لا زومبي. أنت والبرد فقط.'],
    about: [
      'The Long Dark is a quiet survival game in the north of Canada. All electricity has stopped, and you look for warmth, food and a way through a silent land with wolves and bears.',
      'ذا لونغ دارك لعبة بقاء هادئة في شمال كندا. توقفت الكهرباء كلها، وتبحث عن الدفء والطعام وطريق عبر أرض صامتة فيها ذئاب ودببة.',
    ],
    points: [
      ['Weather and time are your real enemies', 'Drawn like a painting', 'Survive as long as you can'],
      ['الطقس والوقت عدوّاك الحقيقيان', 'مرسومة كلوحة', 'ابقَ حيًا أطول وقت ممكن'],
    ],
    gb: 7,
    mac: true,
    editions: [54332],
    tags: [SURVIVAL, OPEN, STORY],
  },
  {
    id: 346110,
    name: ['ARK: Survival Evolved', 'آرك: سرفايفل إيفولفد'],
    line: ['Tame a dinosaur, then ride it.', 'روّض ديناصورًا ثم اركبه.'],
    about: [
      'In ARK: Survival Evolved you wake up on the beach of an island full of dinosaurs. You gather, build and tame more than a hundred kinds of creatures, alone or with a tribe online.',
      'في آرك: سرفايفل إيفولفد تستيقظ على شاطئ جزيرة مليئة بالديناصورات. تجمع وتبني وتروّض أكثر من مئة نوع من المخلوقات، وحدك أو مع قبيلة أونلاين.',
    ],
    points: [
      [
        'Fly, swim and fight on your animals',
        'From a stone axe to a space-age rifle',
        'Needs a lot of free space',
      ],
      ['طر واسبح وقاتل على حيواناتك', 'من الفأس الحجري إلى أسلحة المستقبل', 'تحتاج إلى مساحة كبيرة'],
    ],
    gb: 60,
    mac: true,
    tags: [SURVIVAL, OPEN, ONLINE, COOP],
  },
  {
    id: 255710,
    name: ['Cities: Skylines', 'سيتيز: سكاي لاينز 1'],
    line: ['Build the city you would like to live in.', 'ابنِ المدينة التي تحب أن تعيش فيها.'],
    about: [
      'In Cities: Skylines you plan roads, water, power, schools and buses. Every citizen has a home and a job, and a single bad crossroad can stop the whole city.',
      'في سيتيز: سكاي لاينز تخطط الطرق والماء والكهرباء والمدارس والحافلات. لكل مواطن منزل ووظيفة، وتقاطع سيئ واحد قد يوقف المدينة كلها.',
    ],
    points: [
      [
        'From a small village to a very large city',
        'Rules for each part of the city',
        'Thousands of free buildings and mods',
      ],
      ['من قرية صغيرة إلى مدينة كبيرة جدًا', 'قوانين لكل حي في المدينة', 'آلاف المباني والتعديلات المجانية'],
    ],
    gb: 4,
    mac: true,
    tags: [],
  },
  {
    id: 427520,
    name: ['Factorio', 'فاكتوريو'],
    line: ['The factory must grow.', 'المصنع يجب أن يكبر.'],
    about: [
      'In Factorio you land on a strange planet and need a rocket to leave. You begin with a pickaxe and end with trains, robots and a factory that covers the land.',
      'في فاكتوريو تهبط على كوكب غريب وتحتاج إلى صاروخ لترحل. تبدأ بفأس وتنتهي بقطارات وروبوتات ومصنع يغطي الأرض.',
    ],
    points: [
      [
        'Belts, arms and machines that work together',
        'Build with friends online',
        'One of the best rated games on Steam',
      ],
      ['سيور وأذرع وآلات تعمل معًا', 'ابنِ مع أصدقائك أونلاين', 'من أعلى الألعاب تقييمًا على ستيم'],
    ],
    gb: 5,
    mac: true,
    tags: [COOP],
  },
  {
    id: 108600,
    name: ['Project Zomboid', 'بروجكت زومبويد'],
    line: ['This is how you died.', 'هكذا متّ.'],
    about: [
      'Project Zomboid is a very detailed zombie survival game. You look through houses in Kentucky, close windows, cook, treat wounds and learn skills, and one bite is the end.',
      'بروجكت زومبويد لعبة بقاء من الزومبي بتفاصيل كثيرة جدًا. تفتش المنازل في كنتاكي وتغلق النوافذ وتطبخ وتعالج الجروح وتتعلم المهارات، وعضة واحدة هي النهاية.',
    ],
    points: [
      [
        'A huge map with towns, farms and forests',
        'Alone, on one screen or online',
        'Change every rule of your world',
      ],
      ['خريطة ضخمة ببلدات ومزارع وغابات', 'وحدك أو على شاشة واحدة أو أونلاين', 'غيّر كل قاعدة في عالمك'],
    ],
    gb: 10,
    mac: true,
    editions: [34371],
    tags: [SURVIVAL, OPEN, COOP, ONLINE],
  },
  {
    id: 294100,
    name: ['RimWorld', 'ريم وورلد'],
    line: [
      'Three people crash on a planet. What happens next?',
      'ثلاثة أشخاص يسقطون على كوكب. ماذا يحدث بعد ذلك؟',
    ],
    about: [
      'RimWorld is a game that writes stories. You lead a small colony, and a storyteller sends storms, visitors, raids and love affairs, so that no two colonies are alike.',
      'ريم وورلد لعبة تكتب القصص. تقود مستعمرة صغيرة ويرسل لك «راوٍ» العواصف والزوار والغارات وقصص الحب، فلا تتشابه مستعمرتان.',
    ],
    points: [
      ['Each person has a past, skills and moods', 'Build, farm, research and defend', 'Thousands of mods'],
      ['لكل شخص ماضٍ ومهارات ومزاج', 'ابنِ وازرع وابحث ودافع', 'آلاف التعديلات'],
    ],
    mac: true,
    tags: [SURVIVAL],
  },
  {
    id: 275850,
    name: ["No Man's Sky", 'نو مانز سكاي'],
    line: ['More planets than you could ever visit.', 'كواكب أكثر مما يمكنك زيارته.'],
    about: [
      "No Man's Sky lets you fly from the ground of a planet into space and on to the next star without a break. You explore, trade, build bases and meet others.",
      'تتيح لك نو مانز سكاي الطيران من أرض كوكب إلى الفضاء ثم إلى النجم التالي دون توقف. تستكشف وتتاجر وتبني القواعد وتلتقي بآخرين.',
    ],
    points: [
      [
        'Your own ships, vehicles and animals',
        'Large free updates for years',
        'Play alone or with friends online',
      ],
      ['سفن ومركبات وحيوانات خاصة بك', 'تحديثات مجانية كبيرة منذ سنوات', 'العب وحدك أو مع أصدقائك أونلاين'],
    ],
    gb: 15,
    mac: true,
    tags: [SURVIVAL, OPEN, COOP, ONLINE],
  },
  {
    id: 251570,
    name: ['7 Days to Die', 'سفن دايز تو داي'],
    line: ['Every seventh night, they all come.', 'كل ليلة سابعة يأتون جميعًا.'],
    about: [
      'In 7 Days to Die you have a week to prepare. You search houses, dig, build a fortress and make weapons, because on the seventh night a huge horde of zombies attacks.',
      'في سفن دايز تو داي لديك أسبوع للاستعداد. تفتش المنازل وتحفر وتبني حصنًا وتصنع الأسلحة، لأن حشدًا ضخمًا من الزومبي يهاجم في الليلة السابعة.',
    ],
    points: [
      ['Everything can be built and broken', 'Alone or with friends online', 'Skills, quests and traders'],
      ['كل شيء يمكن بناؤه وتحطيمه', 'وحدك أو مع أصدقائك أونلاين', 'مهارات ومهام وتجار'],
    ],
    gb: 15,
    mac: true,
    tags: [SURVIVAL, OPEN, COOP, ONLINE, HORROR],
  },
  {
    id: 526870,
    name: ['Satisfactory', 'ساتيسفاكتوري'],
    line: ['Build a factory as big as a mountain.', 'ابنِ مصنعًا بحجم جبل.'],
    about: [
      'Satisfactory is a factory game that you walk through yourself. On a beautiful alien planet you build machines, belts and trains and send parts up into space.',
      'ساتيسفاكتوري لعبة مصانع تمشي فيها بنفسك. على كوكب غريب جميل تبني الآلات والسيور والقطارات وترسل القطع إلى الفضاء.',
    ],
    points: [
      [
        'Build upwards, not only to the side',
        'Up to four players online',
        'Explore caves, forests and deserts',
      ],
      ['ابنِ إلى الأعلى وليس إلى الجانب فقط', 'حتى أربعة لاعبين أونلاين', 'استكشف كهوفًا وغابات وصحارٍ'],
    ],
    gb: 20,
    tags: [OPEN, COOP],
  },
  {
    id: 1203620,
    name: ['Enshrouded', 'إنشراودد'],
    line: ['A kingdom under the fog, and you to free it.', 'مملكة تحت الضباب وأنت من يحررها.'],
    about: [
      'Enshrouded is a survival role-playing game for one to sixteen players. A deadly fog covers the land of Embervale, and you build, craft and fight to push it back.',
      'إنشراودد لعبة بقاء وتقمص أدوار من لاعب إلى ستة عشر. يغطي ضباب قاتل أرض إمبرفيل، وتبني وتصنع وتقاتل لتدفعه بعيدًا.',
    ],
    points: [
      ['Build houses block by block', 'Glide and use a grapple', 'Warrior, archer, mage or a mix'],
      ['ابنِ المنازل قطعة بقطعة', 'حلّق واستخدم الخطاف', 'محارب أو رامٍ أو ساحر أو مزيج'],
    ],
    gb: 60,
    tags: [SURVIVAL, OPEN, COOP, RPG],
  },
  {
    id: 2399830,
    name: ['ARK: Survival Ascended', 'آرك: سرفايفل أسيندد'],
    line: ['Tame dinosaurs in a world that wants to eat you.', 'روّض الديناصورات في عالم يريد أن يأكلك.'],
    about: [
      'ARK: Survival Ascended is ARK made again with much better pictures. You wake up on an island with nothing, then build, hunt and tame hundreds of dinosaurs and other creatures.',
      'آرك: سرفايفل أسيندد هي ARK مصنوعة من جديد برسوم أجمل بكثير. تستيقظ على جزيرة بلا شيء، ثم تبني وتصطاد وتروّض مئات الديناصورات والمخلوقات.',
    ],
    points: [
      [
        'Ride the animals you tame, on land or in the air',
        'Build a tribe with friends',
        'Alone, on the same screen or online',
        'Still in early access: the makers keep adding to it',
      ],
      [
        'اركب ما تروّضه على الأرض أو في الجو',
        'كوّن قبيلة مع أصدقائك',
        'وحدك أو على نفس الشاشة أو أونلاين',
        'ما زالت في الوصول المبكر: يواصل صنّاعها الإضافة إليها',
      ],
    ],
    gb: 180,
    tags: [SURVIVAL, OPEN, ONLINE, COOP],
  },
  {
    id: 1149460,
    name: ['ICARUS', 'إيكاروس'],
    line: ['A beautiful planet that wants you gone.', 'كوكب جميل يريد التخلص منك.'],
    about: [
      'In ICARUS you drop from a space station to a wild planet where even the air is dangerous. Hunt, build and get through storms and fires, alone or with up to eight players.',
      'في إيكاروس تهبط من محطة فضائية إلى كوكب بري حتى هواؤه خطر. اصطد وابنِ واصمد أمام العواصف والحرائق، وحدك أو حتى ثمانية لاعبين.',
    ],
    points: [
      [
        'Short missions or one long open world',
        'Wild animals, storms and forest fires',
        'Better tools and skills with time',
      ],
      ['مهام قصيرة أو عالم مفتوح طويل', 'حيوانات مفترسة وعواصف وحرائق غابات', 'أدوات ومهارات أفضل مع الوقت'],
    ],
    gb: 70,
    tags: [SURVIVAL, OPEN, COOP],
  },
  {
    id: 1172710,
    name: ['Dune: Awakening', 'ديون: أويكنينغ'],
    line: ['Survive the desert, and never wake the sandworm.', 'انجُ في الصحراء ولا توقظ دودة الرمل.'],
    about: [
      'Dune: Awakening takes you to the desert planet Arrakis from the books and films. Find water, build a home, fly an ornithopter and follow a story where Paul Atreides was never born.',
      'تأخذك ديون: أويكنينغ إلى كوكب أراكيس الصحراوي من الكتب والأفلام. ابحث عن الماء، وابنِ بيتًا، وقُد الأورنيثوبتر، وتابع قصة لم يولد فيها بول أتريدس.',
    ],
    points: [
      [
        'Huge sandworms that hear your steps',
        'Learn from Swordmasters and the Bene Gesserit',
        'Alone or with friends',
      ],
      ['ديدان رمل ضخمة تسمع خطواتك', 'تعلّم من سادة السيف والبيني جيسيريت', 'وحدك أو مع أصدقائك'],
    ],
    gb: 60,
    adults: true,
    tags: [SURVIVAL, OPEN, COOP],
  },
  {
    id: 2661300,
    name: ['Grounded 2', 'غراوندد 2'],
    line: ['Small as an ant, in a park full of monsters.', 'صغير كنملة في حديقة مليئة بالوحوش.'],
    about: [
      'In Grounded 2 you are shrunk again, and this time the world is a whole park. Make weapons from what you find, build a base and ride friendly insects.',
      'في غراوندد 2 تتقلص من جديد، وهذه المرة العالم حديقة كاملة. اصنع أسلحة مما تجده، وابنِ قاعدة، واركب حشرات صديقة.',
    ],
    points: [
      [
        'Buggies: insects that carry you and fight with you',
        'Alone or with friends online',
        'Secrets hidden under the grass',
        'Still in early access: the makers keep adding to it',
      ],
      [
        'حشرات تحملك وتقاتل معك',
        'وحدك أو مع أصدقائك أونلاين',
        'أسرار مخبأة تحت العشب',
        'ما زالت في الوصول المبكر: يواصل صنّاعها الإضافة إليها',
      ],
    ],
    gb: 40,
    tags: [SURVIVAL, OPEN, COOP],
  },
  {
    id: 361420,
    name: ['ASTRONEER', 'أسترونير'],
    line: ['Shape whole planets with your own hands.', 'شكّل كواكب كاملة بيديك.'],
    about: [
      'ASTRONEER is a calm and colourful space game. Dig and shape the ground like clay, build your base and machines, and travel from planet to planet.',
      'أسترونير لعبة فضاء هادئة وملونة. احفر الأرض وشكّلها كالطين، وابنِ قاعدتك وآلاتك، وسافر من كوكب إلى آخر.',
    ],
    points: [
      [
        'Several planets, each with its own look',
        'Machines that do the work for you',
        'Alone or with friends online',
      ],
      ['عدة كواكب لكل منها شكله', 'آلات تعمل بدلًا منك', 'وحدك أو مع أصدقائك أونلاين'],
    ],
    gb: 2,
    tags: [SURVIVAL, OPEN, COOP],
  },
];
