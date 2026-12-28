import { ARABIC, COOP, ONLINE, OPEN, STORY, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const FAMILY_GAMES: WrittenGame[] = [
  {
    id: 213330,
    name: ['LEGO Batman 2: DC Super Heroes', 'ليجو باتمان 2'],
    line: ['Batman gets help from Superman and the rest.', 'باتمان يحصل على مساعدة سوبرمان والبقية.'],
    about: [
      'In LEGO Batman 2 the Joker and Lex Luthor join forces to take Gotham. Batman and Robin team up with Superman, Wonder Woman and Green Lantern to stop them.',
      'في ليجو باتمان 2 يتحد الجوكر وليكس لوثر للسيطرة على جوثام. فيتعاون باتمان وروبن مع سوبرمان ووندر وومان وجرين لانترن لإيقافهما.',
    ],
    points: [
      ['An open Gotham City made of LEGO', 'Fly with Superman', 'A second player on the same screen'],
      ['مدينة جوثام مفتوحة من مكعبات ليجو', 'طر مع سوبرمان', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 10,
    editions: [15135],
    tags: [OPEN],
  },
  {
    id: 313690,
    name: ['LEGO Batman 3: Beyond Gotham', 'ليجو باتمان 3'],
    line: ['Batman leaves Gotham and goes to space.', 'باتمان يترك جوثام ويذهب إلى الفضاء.'],
    about: [
      'In LEGO Batman 3 the alien Brainiac wants to shrink whole worlds for his collection. Heroes and villains must work together to save the Earth.',
      'في ليجو باتمان 3 يريد برينياك الفضائي تصغير عوالم كاملة ليضمها إلى مجموعته. وعلى الأبطال والأشرار العمل معًا لإنقاذ الأرض.',
    ],
    points: [
      ['More than 150 characters', 'Suits that give new powers', 'A second player on the same screen'],
      ['أكثر من 150 شخصية', 'بدلات تمنح قدرات جديدة', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 10,
    editions: [47491, 52852],
    tags: [],
  },
  {
    id: 2215200,
    name: ['LEGO Batman: Legacy of the Dark Knight', 'ليجو باتمان: ليجاسي أوف ذا دارك نايت'],
    line: [
      "All of Batman's story, in LEGO and in an open Gotham.",
      'قصة باتمان كلها، بمكعبات ليجو وفي جوثام مفتوحة.',
    ],
    about: [
      "Legacy of the Dark Knight is the newest LEGO Batman game. It follows Bruce Wayne from his training to becoming Gotham's hero, with ideas from many films, series and comics.",
      'ليجاسي أوف ذا دارك نايت أحدث ألعاب ليجو باتمان. تتبع بروس واين من تدريبه حتى يصبح بطل جوثام، بأفكار من أفلام ومسلسلات وقصص كثيرة.',
    ],
    points: [
      [
        'An open Gotham City to explore',
        'Stronger combat than older LEGO games',
        'Two players on a split screen',
      ],
      ['مدينة جوثام مفتوحة للاستكشاف', 'قتال أقوى من ألعاب ليجو القديمة', 'لاعبان على شاشة مقسومة'],
    ],
    gb: 50,
    arabic: true,
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 21000,
    name: ['LEGO Batman: The Videogame', 'ليجو باتمان 1'],
    line: ['Catch the villains who escaped from Arkham.', 'اقبض على الأشرار الهاربين من أركام.'],
    about: [
      "In the first LEGO Batman the villains break out of Arkham Asylum all at once. Batman and Robin go after them, and afterwards you can play the same story from the villains' side.",
      'في أول ليجو باتمان يهرب الأشرار من مصحة أركام دفعة واحدة. يلاحقهم باتمان وروبن، وبعدها يمكنك لعب القصة نفسها من جانب الأشرار.',
    ],
    points: [
      [
        'Play as heroes and then as villains',
        'Easy fights and simple puzzles for children',
        'A second player on the same screen',
      ],
      ['العب بالأبطال ثم بالأشرار', 'معارك سهلة وألغاز بسيطة للأطفال', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    editions: [1016],
    tags: [],
  },
  {
    id: 1898290,
    name: ['LEGO Bricktales', 'ليجو بريكتيلز'],
    line: ['Build with real LEGO bricks to solve every puzzle.', 'ابنِ بمكعبات ليجو حقيقية لتحل كل لغز.'],
    about: [
      'In LEGO Bricktales you help your grandfather save his amusement park. You visit small LEGO worlds and build what people need, brick by brick.',
      'في ليجو بريكتيلز تساعد جدك على إنقاذ مدينة ملاهيه. تزور عوالم ليجو صغيرة وتبني ما يحتاجه الناس مكعبًا بعد مكعب.',
    ],
    points: [
      [
        'Your bridges and machines must really work',
        'Worlds from the jungle to the desert',
        'Free building after each puzzle',
      ],
      ['الجسور والآلات التي تبنيها يجب أن تعمل فعلًا', 'عوالم من الغابة إلى الصحراء', 'بناء حر بعد كل لغز'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 1544360,
    name: ["LEGO Builder's Journey", 'ليجو بيلدرز جيرني'],
    line: ['A quiet puzzle game about a parent and a child.', 'لعبة ألغاز هادئة عن أب وطفله.'],
    about: [
      "LEGO Builder's Journey is a short and calm game. You place bricks on small, beautiful scenes to make a path, and a story without words grows from them.",
      'ليجو بيلدرز جيرني لعبة قصيرة وهادئة. تضع المكعبات في مشاهد صغيرة جميلة لتصنع طريقًا، وتظهر منها قصة بلا كلمات.',
    ],
    points: [
      [
        'Puzzles that you solve in your own way',
        'Beautiful light and calm music',
        'A creative mode to build freely',
      ],
      ['ألغاز تحلها بطريقتك', 'إضاءة جميلة وموسيقى هادئة', 'طور إبداعي للبناء بحرية'],
    ],
    gb: 5,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 829110,
    name: ['LEGO DC Super-Villains', 'ليجو دي سي سوبر فيلينز'],
    line: ['This time you are the bad guy.', 'هذه المرة أنت الشرير.'],
    about: [
      'In LEGO DC Super-Villains the heroes disappear and strange new ones take their place. The Joker, Harley Quinn and a villain you create yourself have to find out what is going on.',
      'في ليجو دي سي سوبر فيلينز يختفي الأبطال ويحل محلهم أبطال غرباء. على الجوكر وهارلي كوين وشرير تصنعه بنفسك أن يكتشفوا ما يحدث.',
    ],
    points: [
      [
        'Create your own villain and choose the powers',
        'An open world with famous DC cities',
        'Two players on a split screen',
      ],
      ['اصنع شريرك واختر قدراته', 'عالم مفتوح بمدن DC الشهيرة', 'لاعبان على شاشة مقسومة'],
    ],
    gb: 16,
    mac: true,
    arabic: true,
    editions: [269254, 269255],
    tags: [OPEN, ARABIC],
  },
  {
    id: 21130,
    name: ['LEGO Harry Potter: Years 1-4', 'ليجو هاري بوتر 1-4'],
    line: ['The first four years at Hogwarts, in LEGO.', 'السنوات الأربع الأولى في هوجورتس بمكعبات ليجو.'],
    about: [
      'This game follows the first four Harry Potter stories, from the house on Privet Drive to the Triwizard Tournament, with a lot of humour.',
      'تتبع هذه اللعبة أول أربع قصص لهاري بوتر، من المنزل في بريفت درايف إلى بطولة السحرة الثلاثية، بكثير من المرح.',
    ],
    points: [
      [
        'Go to lessons, learn spells and brew potions',
        'Explore Hogwarts and its secrets',
        'A second player on the same screen',
      ],
      ['احضر الدروس وتعلّم التعاويذ وحضّر الجرعات', 'استكشف هوجورتس وأسرارها', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    tags: [],
  },
  {
    id: 2950340,
    name: ['LEGO Harry Potter Collection', 'ليجو هاري بوتر: المجموعة الكاملة'],
    line: ['All seven years of Harry Potter in one game.', 'سنوات هاري بوتر السبع كلها في لعبة واحدة.'],
    about: [
      'The collection brings together LEGO Harry Potter: Years 1-4 and Years 5-7 with better graphics. If you want the whole story, this is the one to choose.',
      'تجمع هذه المجموعة ليجو هاري بوتر للسنوات 1-4 و5-7 برسومات أفضل. إذا أردت القصة كاملة فهذه هي النسخة المناسبة.',
    ],
    points: [
      ['Two full games in one', 'Magic, duels and flying on brooms', 'A second player on the same screen'],
      ['لعبتان كاملتان في واحدة', 'سحر ومبارزات وطيران بالمكانس', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 14,
    tags: [],
  },
  {
    id: 2428810,
    name: ['LEGO Horizon Adventures', 'ليجو هورايزن أدفنتشرز'],
    line: ["Aloy's story, lighter and made of bricks.", 'قصة ألوي بشكل أخف ومن مكعبات ليجو.'],
    about: [
      'LEGO Horizon Adventures tells the story of Horizon Zero Dawn for all ages. Aloy and her friends fight machine animals in a bright world and learn where she came from.',
      'تحكي ليجو هورايزن أدفنتشرز قصة هورايزن زيرو داون لكل الأعمار. تقاتل ألوي وأصدقاؤها حيوانات آلية في عالم ملوّن وتعرف من أين جاءت.',
    ],
    points: [
      [
        'Two players online or on the same screen',
        'Four heroes, each with other weapons',
        'Decorate your village',
      ],
      ['لاعبان أونلاين أو على نفس الشاشة', 'أربعة أبطال لكل منهم أسلحته', 'زيّن قريتك'],
    ],
    gb: 30,
    arabic: true,
    account: 'PlayStation',
    tags: [COOP, ARABIC],
  },
  {
    id: 647830,
    name: ['LEGO Marvel Super Heroes 2', 'ليجو مارفل سوبر هيروز 2'],
    line: ['Heroes from every time against Kang.', 'أبطال من كل الأزمنة ضد كانغ.'],
    about: [
      'In LEGO Marvel Super Heroes 2 Kang the Conqueror steals cities from different times and joins them together. Heroes from all of them unite to stop him.',
      'في ليجو مارفل سوبر هيروز 2 يسرق كانغ الفاتح مدنًا من أزمنة مختلفة ويجمعها معًا. فيتحد أبطالها جميعًا لإيقافه.',
    ],
    points: [
      [
        'Spider-Man, Thor, Captain Marvel and many more',
        'Chronopolis, a city made of many worlds',
        'A second player on the same screen',
      ],
      [
        'سبايدر مان وثور وكابتن مارفل وكثيرون غيرهم',
        'كرونوبوليس، مدينة من عوالم كثيرة',
        'لاعب ثانٍ على نفس الشاشة',
      ],
    ],
    gb: 16,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 405310,
    name: ["LEGO Marvel's Avengers", 'ليجو مارفل أفنجرز'],
    line: ['The Avengers films as a LEGO game.', 'أفلام الأفنجرز كلعبة ليجو.'],
    about: [
      "LEGO Marvel's Avengers follows the first two Avengers films and scenes from others in the series, with the usual LEGO jokes in between.",
      'تتبع ليجو مارفل أفنجرز أول فيلمين للأفنجرز ومشاهد من أفلام أخرى في السلسلة، مع نكات ليجو المعتادة.',
    ],
    points: [
      [
        'Team attacks with two heroes together',
        'New York and other places to explore freely',
        'A second player on the same screen',
      ],
      ['هجمات مشتركة ببطلين معًا', 'نيويورك وأماكن أخرى تستكشفها بحرية', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 14,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 1969370,
    name: ['LEGO Party!', 'ليجو بارتي'],
    line: ['A board, sixty mini-games and three friends.', 'لوحة وستون لعبة صغيرة وثلاثة أصدقاء.'],
    about: [
      'LEGO Party! is a party game for up to four players. You move over a board and compete in short, funny games between turns.',
      'ليجو بارتي لعبة حفلات حتى أربعة لاعبين. تتحرك على لوحة وتتنافس في ألعاب قصيرة ومضحكة بين الأدوار.',
    ],
    points: [
      [
        '60 different mini-games',
        'Play at home on one screen, or online',
        'Play with friends on other devices',
      ],
      ['60 لعبة صغيرة مختلفة', 'العب في المنزل على شاشة واحدة أو أونلاين', 'العب مع أصدقاء على أجهزة أخرى'],
    ],
    gb: 10,
    tags: [COOP, ONLINE],
  },
  {
    id: 32440,
    name: ['LEGO Star Wars - The Complete Saga', 'ليجو ستار وورز: المجموعة الكاملة'],
    line: ['The first six Star Wars films, brick by brick.', 'أول ستة أفلام ستار وورز، مكعبًا بعد مكعب.'],
    about: [
      'The Complete Saga joins the first two LEGO Star Wars games. You play through Episodes I to VI, with no words and many jokes.',
      'تجمع هذه اللعبة أول جزأين من ليجو ستار وورز. تلعب أحداث الحلقات من الأولى إلى السادسة، بلا كلام وبكثير من النكات.',
    ],
    points: [
      [
        'More than 100 characters to unlock',
        'Lightsabers, blasters and the Force',
        'A second player on the same screen',
      ],
      ['أكثر من 100 شخصية تفتحها', 'سيوف ضوئية ومسدسات وقدرات القوة', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 5,
    tags: [],
  },
  {
    id: 438640,
    name: ['LEGO STAR WARS: The Force Awakens', 'ليجو ستار وورز: ذا فورس أويكنز'],
    line: ['Rey, Finn and BB-8 in LEGO.', 'راي وفين وBB-8 بمكعبات ليجو.'],
    about: [
      'This LEGO game follows the film The Force Awakens and adds new short stories about what happened before it.',
      'تتبع هذه اللعبة فيلم The Force Awakens وتضيف قصصًا قصيرة جديدة عما حدث قبله.',
    ],
    points: [
      [
        'Shoot from behind cover in big battles',
        'Build different things from the same bricks',
        'A second player on the same screen',
      ],
      ['صوّب من خلف السواتر في معارك كبيرة', 'ابنِ أشياء مختلفة من المكعبات نفسها', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 14,
    tags: [],
  },
  {
    id: 920210,
    name: ['LEGO Star Wars: The Skywalker Saga', 'ليجو ستار وورز: سكاي ووكر ساجا'],
    line: ['All nine films in one huge LEGO game.', 'الأفلام التسعة كلها في لعبة ليجو ضخمة واحدة.'],
    about: [
      'The Skywalker Saga is the biggest LEGO Star Wars game. You can start with any of the three trilogies and fly between planets whenever you like.',
      'سكاي ووكر ساجا أكبر ألعاب ليجو ستار وورز. يمكنك البدء بأي من الثلاثيات الثلاث والطيران بين الكواكب متى أردت.',
    ],
    points: [
      ['More than 300 characters and 100 vehicles', '23 planets to explore', 'Two players on a split screen'],
      ['أكثر من 300 شخصية و100 مركبة', '23 كوكبًا للاستكشاف', 'لاعبان على شاشة مقسومة'],
    ],
    gb: 40,
    arabic: true,
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 285160,
    name: ['LEGO The Hobbit', 'ليجو ذا هوبيت'],
    line: ["Bilbo's adventure with the dwarves.", 'مغامرة بيلبو مع الأقزام.'],
    about: [
      'LEGO The Hobbit follows Bilbo Baggins, Gandalf and thirteen dwarves on their way to the Lonely Mountain. The game covers the first two films.',
      'تتبع ليجو ذا هوبيت بيلبو باجنز وجاندالف وثلاثة عشر قزمًا في طريقهم إلى الجبل الوحيد. وتغطي اللعبة أول فيلمين.',
    ],
    points: [
      [
        'Middle-earth to explore between missions',
        'Mine, craft and collect treasure',
        'A second player on the same screen',
      ],
      ['الأرض الوسطى تستكشفها بين المهام', 'نقّب واصنع واجمع الكنوز', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 10,
    tags: [OPEN],
  },
  {
    id: 214510,
    name: ['LEGO The Lord of the Rings', 'ليجو سيد الخواتم'],
    line: ['Take the ring to Mordor, in LEGO.', 'احمل الخاتم إلى موردور بمكعبات ليجو.'],
    about: [
      'LEGO The Lord of the Rings follows all three films, from the Shire to Mount Doom, with the real voices of the actors and a lot of fun.',
      'تتبع ليجو سيد الخواتم الأفلام الثلاثة من المقاطعة إلى جبل الهلاك، بأصوات الممثلين الحقيقية وكثير من المرح.',
    ],
    points: [
      [
        'One open Middle-earth to walk through',
        'Each hero has a skill the others need',
        'A second player on the same screen',
      ],
      ['أرض وسطى مفتوحة تتجول فيها', 'لكل بطل مهارة يحتاجها الآخرون', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 8,
    tags: [OPEN],
  },
  {
    id: 332310,
    name: ['LEGO Worlds', 'ليجو وورلدز'],
    line: ['A whole world of bricks to build and change.', 'عالم كامل من المكعبات تبنيه وتغيّره.'],
    about: [
      'LEGO Worlds is a free building game. You travel between worlds made by the computer, find new pieces and build anything you can think of.',
      'ليجو وورلدز لعبة بناء حر. تسافر بين عوالم يصنعها الكمبيوتر، وتجد قطعًا جديدة وتبني أي شيء يخطر ببالك.',
    ],
    points: [
      [
        'Build brick by brick or place whole houses',
        'Cars, helicopters and dragons to ride',
        'Play online or on the same screen',
      ],
      [
        'ابنِ مكعبًا بمكعب أو ضع منازل كاملة',
        'سيارات ومروحيات وتنانين تركبها',
        'العب أونلاين أو على نفس الشاشة',
      ],
    ],
    gb: 10,
    arabic: true,
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 584400,
    name: ['Sonic Mania', 'سونيك مانيا'],
    line: ['The Sonic of your childhood, better than ever.', 'سونيك طفولتك، أفضل من أي وقت.'],
    about: [
      'Sonic Mania is a 2D game in the style of the Mega Drive days. You run through old places that have been changed and completely new ones to stop Dr. Eggman and his robots.',
      'سونيك مانيا لعبة ثنائية الأبعاد بأسلوب أيام الميجا درايف. تركض في أماكن قديمة تغيّرت وأخرى جديدة تمامًا لتوقف الدكتور إيغمان وروبوتاته.',
    ],
    points: [
      ['Play as Sonic, Tails or Knuckles', 'A second player on the same screen', 'Runs on simple computers'],
      ['العب بسونيك أو تيلز أو ناكلز', 'لاعب ثانٍ على نفس الشاشة', 'تعمل على الأجهزة البسيطة'],
    ],
    tags: [],
  },
  {
    id: 213610,
    name: ['Sonic Adventure 2', 'سونيك أدفنتشر 2'],
    line: ['Hero or dark: play both sides of the story.', 'بطل أو شرير: العب جانبي القصة.'],
    about: [
      'Sonic Adventure 2 is the classic from 2001 that introduced Shadow. You play the hero story with Sonic, Tails and Knuckles, and the dark one with Shadow, Eggman and Rouge.',
      'سونيك أدفنتشر 2 هي كلاسيكية 2001 التي قدّمت شادو. تلعب قصة الأبطال مع سونيك وتيلز وناكلز، وقصة الأشرار مع شادو وإيغمان وروج.',
    ],
    points: [
      ['Speed, shooting and treasure levels', 'Raise small Chao creatures', 'Runs on simple computers'],
      ['مراحل سرعة وتصويب وبحث عن الكنوز', 'ربِّ مخلوقات تشاو الصغيرة', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 3,
    tags: [STORY],
  },
  {
    id: 1237320,
    name: ['Sonic Frontiers', 'سونيك فرونتيرز'],
    line: ['Sonic runs free on open islands.', 'سونيك يركض بحرية في جزر مفتوحة.'],
    about: [
      'Sonic Frontiers gives Sonic large islands to explore in any direction. His friends are lost between two worlds, and he fights giants to bring them back.',
      'تمنح سونيك فرونتيرز سونيك جزرًا كبيرة يستكشفها في أي اتجاه. أصدقاؤه ضائعون بين عالمين، وهو يقاتل عمالقة ليعيدهم.',
    ],
    points: [
      ['Fight giants as Super Sonic', 'New combat with combos', 'Short classic levels between the islands'],
      ['قاتل العمالقة بسوبر سونيك', 'قتال جديد بضربات متتالية', 'مراحل كلاسيكية قصيرة بين الجزر'],
    ],
    gb: 30,
    tags: [OPEN, STORY],
  },
  {
    id: 2513280,
    name: ['SONIC X SHADOW GENERATIONS', 'سونيك إكس شادو جينيريشنز'],
    line: ["Two games: Sonic's past and Shadow's new story.", 'لعبتان: ماضي سونيك وقصة شادو الجديدة.'],
    about: [
      'This package has Sonic Generations with better graphics and a new game with Shadow. Shadow faces Black Doom again and learns powers that he does not want.',
      'تضم هذه الحزمة سونيك جينيريشنز برسومات أفضل ولعبة جديدة مع شادو. يواجه شادو بلاك دوم من جديد ويتعلم قدرات لا يريدها.',
    ],
    points: [
      [
        'Classic Sonic in 2D and modern Sonic in 3D',
        'Shadow stops time and rides monsters',
        'Famous levels from many Sonic games',
      ],
      [
        'سونيك الكلاسيكي ثنائي الأبعاد والحديث ثلاثي الأبعاد',
        'شادو يوقف الزمن ويركب الوحوش',
        'مراحل شهيرة من ألعاب سونيك كثيرة',
      ],
    ],
    gb: 35,
    tags: [STORY],
  },
  {
    id: 2486820,
    name: ['Sonic Racing: CrossWorlds', 'سونيك ريسينغ: كروس وورلدز'],
    line: ['Races that jump from one world to another.', 'سباقات تقفز من عالم إلى آخر.'],
    about: [
      'In Sonic Racing: CrossWorlds large rings throw the race into a different world in the middle of a lap. Your car becomes a boat or a plane when the track needs it.',
      'في سونيك ريسينغ: كروس وورلدز ترمي حلقات كبيرة السباق إلى عالم آخر في منتصف اللفة. وتصبح سيارتك قاربًا أو طائرة عندما يحتاج المضمار.',
    ],
    points: [
      [
        'Characters from Sonic and other SEGA games',
        'Build cars from parts and gadgets',
        'Race on a split screen or online',
      ],
      ['شخصيات من سونيك وألعاب SEGA أخرى', 'ابنِ السيارات من قطع وأدوات', 'تسابق على شاشة مقسومة أو أونلاين'],
    ],
    gb: 20,
    arabic: true,
    tags: [ONLINE, ARABIC],
  },
  {
    id: 996580,
    name: ['Spyro Reignited Trilogy', 'سبايرو: ريإغنايتد تريلوجي'],
    line: ['Three adventures of the little purple dragon.', 'ثلاث مغامرات للتنين البنفسجي الصغير.'],
    about: [
      'Spyro Reignited Trilogy has the first three Spyro games, made again with beautiful new pictures. Glide, breathe fire and collect gems in bright, happy worlds.',
      'تضم سبايرو: ريإغنايتد تريلوجي أول ثلاث ألعاب من سبايرو برسوم جديدة جميلة. حلّق وانفث النار واجمع الجواهر في عوالم ملونة ومرحة.',
    ],
    points: [
      ['Three full games in one', 'Easy to begin, good for children and adults', 'Arabic is supported'],
      ['ثلاث ألعاب كاملة في واحدة', 'سهلة البداية ومناسبة للصغار والكبار', 'تدعم اللغة العربية'],
    ],
    gb: 40,
    arabic: true,
    tags: [ARABIC],
  },
  {
    id: 1401590,
    name: ['Disney Dreamlight Valley', 'ديزني دريملايت فالي'],
    line: ['Live beside the heroes of Disney and Pixar.', 'عِش بجوار أبطال ديزني وبيكسار.'],
    about: [
      'Disney Dreamlight Valley is a calm life game. Plant, cook, fish and decorate your valley, and help more than 50 Disney and Pixar characters who live in it.',
      'ديزني دريملايت فالي لعبة حياة هادئة. ازرع واطبخ واصطد وزيّن واديك، وساعد أكثر من 50 شخصية من ديزني وبيكسار تعيش فيه.',
    ],
    points: [
      [
        'Stories with the characters you know',
        'Decorate the valley and your house your way',
        'A relaxing game with no hurry',
      ],
      ['قصص مع الشخصيات التي تعرفها', 'زيّن الوادي وبيتك على ذوقك', 'لعبة مريحة بلا استعجال'],
    ],
    gb: 26,
    tags: [STORY],
  },
  {
    id: 3590,
    name: ['Plants vs. Zombies GOTY Edition', 'بلانتس ضد زومبيز 1'],
    line: ['Plants on your lawn against zombies at your door.', 'نباتات في حديقتك ضد زومبي على بابك.'],
    about: [
      'Plants vs. Zombies is the classic that everybody can play. You collect sunlight, plant peashooters and wall-nuts, and stop funny zombies before they reach the house.',
      'بلانتس ضد زومبيز كلاسيكية يستطيع الجميع لعبها. تجمع ضوء الشمس وتزرع البازلاء والجوز وتوقف زومبي مضحكين قبل وصولهم إلى المنزل.',
    ],
    points: [
      [
        '50 levels: day, night, pool, fog and roof',
        'Small extra games and puzzles',
        'Runs on almost any computer',
      ],
      ['50 مرحلة: نهار وليل ومسبح وضباب وسطح', 'ألعاب إضافية صغيرة وألغاز', 'تعمل على أي جهاز تقريبًا'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 1922560,
    name: ['Plants vs. Zombies Garden Warfare 2: Deluxe Edition', 'بلانتس ضد زومبيز: غاردن وورفير 2'],
    line: ['Now you are the plant, or the zombie.', 'الآن أنت النبتة أو الزومبي.'],
    about: [
      'Garden Warfare 2 is a colourful shooter where plants and zombies fight for a town. You run and shoot yourself, online with others or alone from your own base.',
      'غاردن وورفير 2 لعبة تصويب ملونة تتقاتل فيها النباتات والزومبي على بلدة. تركض وتصوّب بنفسك، أونلاين مع آخرين أو وحدك من قاعدتك.',
    ],
    points: [
      ['Fourteen classes and more than 100 characters', 'Matches of up to 24 players', 'Fun without blood'],
      ['أربع عشرة فئة وأكثر من 100 شخصية', 'مباريات حتى 24 لاعبًا', 'مرح بلا دماء'],
    ],
    gb: 40,
    account: 'EA',
    tags: [ONLINE, COOP],
  },
  {
    id: 265930,
    name: ['Goat Simulator', 'غوت سيميولاتور 1'],
    line: ['You are a goat. Break everything.', 'أنت ماعز. حطّم كل شيء.'],
    about: [
      'Goat Simulator is a joke that became a game. You run through a town as a goat, jump on people, lick things and carry them away, and the game gives you points for the chaos.',
      'غوت سيميولاتور نكتة أصبحت لعبة. تركض في بلدة كماعز وتقفز على الناس وتلعق الأشياء وتجرّها، وتمنحك اللعبة نقاطًا على الفوضى.',
    ],
    points: [
      [
        'Bugs were left in because they are funny',
        'Hidden secrets everywhere',
        'A second player on the same screen',
      ],
      ['تُركت الأخطاء لأنها مضحكة', 'أسرار مخفية في كل مكان', 'لاعب ثانٍ على نفس الشاشة'],
    ],
    gb: 2,
    mac: true,
    arabic: true,
    tags: [OPEN, ARABIC],
  },
  {
    id: 850190,
    name: ['Goat Simulator 3', 'غوت سيميولاتور 3'],
    line: ['More goats, a bigger island and no sense at all.', 'ماعز أكثر وجزيرة أكبر وبلا أي منطق.'],
    about: [
      'There is no Goat Simulator 2: this is the second game. Pilgor explores a large island, dresses in strange clothes and ruins the day of everybody in it, alone or with friends.',
      'لا يوجد غوت سيميولاتور 2: هذه هي اللعبة الثانية. يستكشف بيلغور جزيرة كبيرة ويرتدي ملابس غريبة ويفسد يوم كل من فيها، وحده أو مع أصدقاء.',
    ],
    points: [
      [
        'Up to four goats, online or on one screen',
        'Small games to play against friends',
        'Drive cars, ride bikes and fly',
      ],
      [
        'حتى أربعة ماعز أونلاين أو على شاشة واحدة',
        'ألعاب صغيرة ضد أصدقائك',
        'قد السيارات واركب الدراجات وطر',
      ],
    ],
    gb: 12,
    tags: [OPEN, COOP],
  },
  {
    id: 648350,
    name: ['Jurassic World Evolution', 'جوراسيك وورلد إيفولوشن 1'],
    line: ['Build the park, and hope the fences hold.', 'ابنِ الحديقة وتمنَّ أن تصمد الأسوار.'],
    about: [
      'In Jurassic World Evolution you run dinosaur parks on the islands of the films. You find fossils, bring dinosaurs to life and keep both them and the visitors happy.',
      'في جوراسيك وورلد إيفولوشن تدير حدائق ديناصورات على جزر الأفلام. تجد الأحافير وتعيد الديناصورات إلى الحياة وتُبقيها هي والزوار سعداء.',
    ],
    points: [
      [
        'More than 40 kinds of dinosaurs',
        'Storms and dinosaurs that escape',
        'Drive the jeep and fly the helicopter',
      ],
      ['أكثر من 40 نوعًا من الديناصورات', 'عواصف وديناصورات تهرب', 'قد الجيب وطر بالمروحية'],
    ],
    gb: 8,
    tags: [],
  },
  {
    id: 1244460,
    name: ['Jurassic World Evolution 2', 'جوراسيك وورلد إيفولوشن 2'],
    line: ['Dinosaurs on land, in the sea and in the air.', 'ديناصورات على الأرض وفي البحر والجو.'],
    about: [
      'Jurassic World Evolution 2 has a new story after the film Fallen Kingdom, and many more animals. You can also play scenes of the films as they might have been.',
      'في جوراسيك وورلد إيفولوشن 2 قصة جديدة بعد فيلم Fallen Kingdom وحيوانات أكثر بكثير. ويمكنك أيضًا لعب أحداث الأفلام كما كان يمكن أن تحدث.',
    ],
    points: [
      [
        'More than 75 species, with flying and sea ones',
        'Dinosaurs that hunt and make groups',
        'Forests, deserts and snow',
      ],
      ['أكثر من 75 نوعًا منها الطائر والبحري', 'ديناصورات تصطاد وتكوّن مجموعات', 'غابات وصحارٍ وثلوج'],
    ],
    gb: 14,
    tags: [],
  },
  {
    id: 2958130,
    name: ['Jurassic World Evolution 3', 'جوراسيك وورلد إيفولوشن 3'],
    line: ['Now the dinosaurs have young.', 'الآن للديناصورات صغار.'],
    about: [
      'In Jurassic World Evolution 3 dinosaurs have families for the first time, and you raise them from birth. You build parks around the world and shape the land and buildings yourself.',
      'في جوراسيك وورلد إيفولوشن 3 للديناصورات عائلات لأول مرة، وتربيها منذ الولادة. تبني حدائق حول العالم وتشكّل الأرض والمباني بنفسك.',
    ],
    points: [
      ['Young dinosaurs that grow up', 'Build freely, piece by piece', 'Share your parks with other players'],
      ['ديناصورات صغيرة تكبر', 'ابنِ بحرية قطعة بقطعة', 'شارك حدائقك مع لاعبين آخرين'],
    ],
    gb: 25,
    tags: [],
  },
  {
    id: 731490,
    name: ['Crash Bandicoot N. Sane Trilogy', 'كراش بانديكوت: الثلاثية'],
    line: ['The first three Crash games with new graphics.', 'أول ثلاثة أجزاء من كراش برسومات جديدة.'],
    about: [
      'The N. Sane Trilogy has Crash Bandicoot, Cortex Strikes Back and Warped, all made again. You run, jump and spin through more than a hundred levels to stop Dr. Neo Cortex.',
      'تضم الثلاثية كراش بانديكوت وCortex Strikes Back وWarped، وكلها أُعيد صنعها. تركض وتقفز وتدور في أكثر من مئة مرحلة لتوقف الدكتور نيو كورتكس.',
    ],
    points: [
      ['Three full games in one purchase', 'Also play as his sister Coco', 'As hard as you remember'],
      ['ثلاث ألعاب كاملة في شراء واحد', 'العب أيضًا بأخته كوكو', 'صعبة كما تتذكرها'],
    ],
    gb: 30,
    tags: [],
  },
  {
    id: 1378990,
    name: ["Crash Bandicoot 4: It's About Time", 'كراش بانديكوت 4'],
    line: ['Crash and Coco save time itself.', 'كراش وكوكو ينقذان الزمن نفسه.'],
    about: [
      'Crash Bandicoot 4 follows straight after the third game. Four masks give Crash new powers, such as turning gravity around or slowing down time, in long and beautiful levels.',
      'تأتي كراش بانديكوت 4 مباشرة بعد الجزء الثالث. تمنح أربعة أقنعة كراش قدرات جديدة مثل عكس الجاذبية أو إبطاء الزمن في مراحل طويلة وجميلة.',
    ],
    points: [
      [
        'Play as Tawna, Dingodile and even Cortex',
        'Modern lives without end, or the old rules',
        'A real challenge for those who want everything',
      ],
      [
        'العب بتاونا ودينغودايل وحتى كورتكس',
        'محاولات بلا نهاية أو القواعد القديمة',
        'تحدٍ حقيقي لمن يريد كل شيء',
      ],
    ],
    gb: 30,
    arabic: true,
    tags: [ARABIC],
  },
];
