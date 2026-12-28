import { ARABIC, HORROR, OPEN, RPG, STORY, SURVIVAL, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const STORY_GAMES: WrittenGame[] = [
  {
    id: 752590,
    name: ['A Plague Tale: Innocence', 'بليج تيل: إينوسنس'],
    line: [
      'A girl and her little brother against rats and soldiers.',
      'فتاة وأخوها الصغير ضد الفئران والجنود.',
    ],
    about: [
      'A Plague Tale: Innocence takes place in France in 1348. Amicia and her sick brother Hugo run from the Inquisition through a land covered by the plague and millions of rats.',
      'تدور بليج تيل: إينوسنس في فرنسا عام 1348. تهرب أميسيا وأخوها المريض هوغو من محاكم التفتيش عبر أرض يغطيها الطاعون وملايين الفئران.',
    ],
    points: [
      ['Light keeps the rats away', 'Sneak and use your sling', 'A moving story about two children'],
      ['الضوء يُبعد الفئران', 'تسلّل واستخدم مقلاعك', 'قصة مؤثرة عن طفلين'],
    ],
    gb: 50,
    adults: true,
    editions: [340715],
    tags: [STORY],
  },
  {
    id: 1182900,
    name: ['A Plague Tale: Requiem', 'بليج تيل: ريكويم'],
    line: ['Amicia and Hugo look for a cure in the south.', 'أميسيا وهوغو يبحثان عن علاج في الجنوب.'],
    about: [
      'A Plague Tale: Requiem continues six months after the first game. The two children travel to an island that Hugo sees in his dreams and hope to end his curse.',
      'تكمل بليج تيل: ريكويم بعد ستة أشهر من الجزء الأول. يسافر الطفلان إلى جزيرة يراها هوغو في أحلامه على أمل إنهاء لعنته.',
    ],
    points: [
      [
        'More weapons and more ways to pass',
        'Huge waves of rats',
        'Play Innocence first to follow the story',
      ],
      ['أسلحة أكثر وطرق أكثر للمرور', 'أمواج ضخمة من الفئران', 'العب إينوسنس أولًا لتتابع القصة'],
    ],
    gb: 55,
    arabic: true,
    adults: true,
    editions: [780486],
    tags: [STORY, ARABIC],
  },
  {
    id: 2713000,
    name: ['Resonance: A Plague Tale Legacy', 'ريزونانس: بليج تيل ليجاسي'],
    line: ["Sophia's story on the island of the Minotaur.", 'قصة صوفيا على جزيرة المينوتور.'],
    about: [
      "Resonance is a new story in the world of A Plague Tale, set before the other games. Sophia travels to the Minotaur's Island and faces old secrets and a terrible curse.",
      'ريزونانس قصة جديدة في عالم بليج تيل تدور قبل بقية الأجزاء. تسافر صوفيا إلى جزيرة المينوتور وتواجه أسرارًا قديمة ولعنة رهيبة.',
    ],
    points: [
      [
        'A new hero: the first games are not needed',
        'Fight and outsmart your enemies',
        'Puzzles from an ancient world',
      ],
      ['بطلة جديدة: لا تحتاج إلى الأجزاء السابقة', 'قاتل أعداءك وتفوّق عليهم بالحيلة', 'ألغاز من عالم قديم'],
    ],
    gb: 75,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 319630,
    name: ['Life is Strange', 'لايف إز سترينج 1'],
    line: ['Max can turn back time, but not without a price.', 'ماكس تستطيع إعادة الزمن، لكن ليس بلا ثمن.'],
    about: [
      'Life is Strange is a story game in five episodes. Max Caulfield, a photography student, finds that she can rewind time and saves her old friend Chloe, and then a storm comes closer.',
      'لايف إز سترينج لعبة قصصية في خمس حلقات. تكتشف ماكس كولفيلد، طالبة التصوير، أنها تستطيع إعادة الزمن فتنقذ صديقتها القديمة كلوي، ثم تقترب عاصفة.',
    ],
    points: [
      ['Change your choices by rewinding', 'All five episodes are included', 'Calm play, strong feelings'],
      ['غيّر قراراتك بإعادة الزمن', 'الحلقات الخمس كلها مضمّنة', 'لعب هادئ ومشاعر قوية'],
    ],
    gb: 5,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 554620,
    name: ['Life is Strange: Before the Storm', 'لايف إز سترينج: بيفور ذا ستورم'],
    line: ["Chloe's story, three years before.", 'قصة كلوي قبل ثلاث سنوات.'],
    about: [
      'Before the Storm takes place before the first Life is Strange. Chloe Price is sixteen and angry, and an unexpected friendship with Rachel Amber changes her life.',
      'تدور بيفور ذا ستورم قبل أحداث لايف إز سترينج الأولى. كلوي برايس في السادسة عشرة وغاضبة، وتغيّر صداقة غير متوقعة مع ريتشل آمبر حياتها.',
    ],
    points: [
      [
        'No time powers: only your words',
        'Three episodes with choices',
        'Can be played before or after the first game',
      ],
      ['لا قدرات زمن: فقط كلماتك', 'ثلاث حلقات فيها قرارات', 'يمكن لعبها قبل الجزء الأول أو بعده'],
    ],
    gb: 14,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 936790,
    name: ['Life is Strange: True Colors', 'لايف إز سترينج: ترو كولورز'],
    line: [
      'Alex feels what others feel, and looks for the truth.',
      'أليكس تشعر بما يشعر به الآخرون وتبحث عن الحقيقة.',
    ],
    about: [
      'In True Colors Alex Chen comes to a small mountain town to live with her brother. He dies in what people call an accident, and she uses her power over feelings to learn what happened.',
      'في ترو كولورز تأتي أليكس تشين إلى بلدة جبلية صغيرة لتعيش مع أخيها. يموت فيما يسميه الناس حادثًا، فتستخدم قدرتها على المشاعر لتعرف ما حدث.',
    ],
    points: [
      [
        'See the feelings of people as colours',
        'A town you can walk through freely',
        'A new story: no other part is needed',
      ],
      ['شاهد مشاعر الناس كألوان', 'بلدة تتجول فيها بحرية', 'قصة جديدة: لا تحتاج إلى أي جزء آخر'],
    ],
    gb: 30,
    adults: true,
    tags: [STORY],
  },
  {
    id: 2531310,
    name: ['The Last of Us Part II Remastered', 'ذا لاست أوف أس 2 ريماسترد'],
    line: ["Ellie's revenge, and what it costs.", 'انتقام إيلي وثمنه.'],
    about: [
      'The Last of Us Part II takes place some years after the first game. Something terrible breaks the quiet life in Jackson, and Ellie travels to Seattle to find those who did it.',
      'تدور ذا لاست أوف أس 2 بعد سنوات من الجزء الأول. يكسر حدث رهيب الحياة الهادئة في جاكسون، فتسافر إيلي إلى سياتل لتجد من فعله.',
    ],
    points: [
      [
        'Tense fights where you hide, craft and strike',
        'Two sides of one story',
        'No Return: a survival mode with random fights',
      ],
      ['معارك متوترة تختبئ فيها وتصنع وتضرب', 'جانبان لقصة واحدة', 'طور No Return للبقاء بمعارك عشوائية'],
    ],
    gb: 150,
    adults: true,
    tags: [STORY],
  },
  {
    id: 2561580,
    name: ['Horizon Zero Dawn Remastered', 'هورايزن زيرو داون ريماسترد'],
    line: ['Hunt machines in a world that forgot us.', 'اصطد الآلات في عالم نسينا.'],
    about: [
      'Horizon Zero Dawn is set far in the future, where machines shaped like animals rule the wild. Aloy, a hunter without a tribe, looks for her mother and learns how the old world ended.',
      'تدور هورايزن زيرو داون في مستقبل بعيد تسيطر فيه آلات تشبه الحيوانات على البرية. تبحث ألوي، صيادة بلا قبيلة، عن أمها وتعرف كيف انتهى العالم القديم.',
    ],
    points: [
      [
        'Shoot parts off the machines with your bow',
        'Mountains, jungle and desert to explore',
        'The Frozen Wilds is included, with better graphics',
      ],
      ['أسقط أجزاء الآلات بقوسك', 'جبال وغابات وصحراء للاستكشاف', 'تضم The Frozen Wilds برسومات أفضل'],
    ],
    gb: 135,
    arabic: true,
    tags: [OPEN, STORY, RPG, ARABIC],
  },
  {
    id: 1850570,
    name: ["DEATH STRANDING DIRECTOR'S CUT", 'ديث ستراندينج'],
    line: ['Connect a broken America, one delivery at a time.', 'اربط أمريكا المحطمة، توصيلة بعد أخرى.'],
    about: [
      'Death Stranding is a game by Hideo Kojima unlike any other. Sam Bridges carries goods between lonely cities over mountains and rivers, in a land where ghosts appear with the rain.',
      'ديث ستراندينج لعبة من هيديو كوجيما لا تشبه غيرها. ينقل سام بريدجز البضائع بين مدن معزولة عبر الجبال والأنهار، في أرض تظهر فيها الأشباح مع المطر.',
    ],
    points: [
      [
        'Build bridges and roads that help other players',
        'A long story with famous actors',
        "More missions and tools in the Director's Cut",
      ],
      ['ابنِ جسورًا وطرقًا تفيد لاعبين آخرين', 'قصة طويلة بممثلين مشهورين', 'مهام وأدوات أكثر في نسخة المخرج'],
    ],
    gb: 80,
    arabic: true,
    tags: [OPEN, STORY, ARABIC],
  },
  {
    id: 3280350,
    name: ['DEATH STRANDING 2: ON THE BEACH', 'ديث ستراندينج 2'],
    line: ['Sam travels again, this time not alone.', 'سام يسافر من جديد، وهذه المرة ليس وحده.'],
    about: [
      'Death Stranding 2 sends Sam and his new companions beyond America, to Mexico and Australia. They connect people again and ask whether it was right to do so.',
      'ترسل ديث ستراندينج 2 سام ورفاقه الجدد خارج أمريكا، إلى المكسيك وأستراليا. يربطون الناس من جديد ويتساءلون إن كان ذلك صحيحًا.',
    ],
    points: [
      [
        'Floods, earthquakes and sandstorms change your way',
        'More weapons and freer fights than before',
        'A ship that follows you as your base',
      ],
      [
        'فيضانات وزلازل وعواصف رملية تغيّر طريقك',
        'أسلحة أكثر وقتال أكثر حرية من قبل',
        'سفينة ترافقك كقاعدة لك',
      ],
    ],
    gb: 150,
    arabic: true,
    adults: true,
    tags: [OPEN, STORY, ARABIC],
  },
  {
    id: 414340,
    name: ["Hellblade: Senua's Sacrifice", 'هيلبليد: سينواز ساكريفايس'],
    line: [
      'A warrior enters the Viking underworld with voices in her head.',
      'محاربة تدخل عالم الموتى لدى الفايكنغ وفي رأسها أصوات.',
    ],
    about: [
      'Hellblade follows Senua, a Celtic warrior who wants to bring back the soul of the man she loved. The game shows psychosis from the inside and was made with the help of doctors and patients.',
      'تتبع هيلبليد سينوا، محاربة كلتية تريد استعادة روح الرجل الذي أحبته. تعرض اللعبة الذهان من الداخل وصُنعت بمساعدة أطباء ومرضى.',
    ],
    points: [
      [
        'Best with headphones: the voices are all around you',
        'Heavy one-on-one sword fights',
        'A short game that you will not forget',
      ],
      ['الأفضل بسماعات: الأصوات تحيط بك', 'معارك سيوف قوية وجهًا لوجه', 'لعبة قصيرة لا تُنسى'],
    ],
    gb: 30,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 2461850,
    name: ["Hellblade II: Senua's Saga", 'هيلبليد 2: سينواز ساجا'],
    line: [
      'Senua goes to Iceland to stop the slavers and giants.',
      'سينوا تذهب إلى آيسلندا لإيقاف تجار العبيد والعمالقة.',
    ],
    about: [
      'Hellblade II continues the story of Senua. She lets herself be taken to Viking Iceland to end the attacks on her people, and finds something bigger than men.',
      'تكمل هيلبليد 2 قصة سينوا. تترك نفسها تُؤخذ إلى آيسلندا الفايكنغ لتنهي الهجمات على شعبها، فتجد ما هو أكبر من البشر.',
    ],
    points: [
      [
        'Some of the most realistic graphics on the PC',
        'Sound that you should hear with headphones',
        'A story to finish in a few evenings',
      ],
      ['من أكثر الرسومات واقعية على الكمبيوتر', 'صوت يستحق السماعات', 'قصة تنهيها في بضع أمسيات'],
    ],
    gb: 70,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 234140,
    name: ['Mad Max', 'ماد ماكس'],
    line: ['A desert, a car and nothing left to lose.', 'صحراء وسيارة ولا شيء تخسره.'],
    about: [
      'In Mad Max you cross a dead land in the world of the films. Max has lost his car, and he builds a new one, the Magnum Opus, to reach the Plains of Silence.',
      'في ماد ماكس تعبر أرضًا ميتة في عالم الأفلام. فقد ماكس سيارته، فيبني واحدة جديدة هي «ماغنوم أوبوس» ليصل إلى سهول الصمت.',
    ],
    points: [
      ['Car fights with harpoons and fire', 'Heavy fist fights', 'Storms that change everything'],
      ['قتال بالسيارات برماح ونار', 'قتال قوي بالأيدي', 'عواصف تغيّر كل شيء'],
    ],
    gb: 32,
    adults: true,
    tags: [OPEN, STORY],
  },
  {
    id: 307690,
    name: ['Sleeping Dogs: Definitive Edition', 'سليبنغ دوغز'],
    line: ['A policeman deep inside the gangs of Hong Kong.', 'شرطي في قلب عصابات هونغ كونغ.'],
    about: [
      'In Sleeping Dogs Wei Shen joins the Sun On Yee triad as a secret police officer. The longer he stays, the harder it is to know which side is his.',
      'في سليبنغ دوغز ينضم وي شين إلى عصابة سون أون يي كشرطي سري. وكلما بقي أطول أصبح من الأصعب معرفة أي جانب هو جانبه.',
    ],
    points: [
      [
        'Kung fu fights that use the things around you',
        'Markets, neon streets and karaoke',
        'All the earlier add-ons are included',
      ],
      ['قتال كونغ فو يستخدم ما حولك', 'أسواق وشوارع نيون وكاريوكي', 'كل الإضافات السابقة مضمّنة'],
    ],
    gb: 20,
    mac: true,
    adults: true,
    tags: [OPEN, STORY],
  },
  {
    id: 12200,
    name: ['Bully: Scholarship Edition', 'بولي'],
    line: ['A new boy in the worst school in the country.', 'طالب جديد في أسوأ مدرسة في البلاد.'],
    about: [
      "Bully is Rockstar's game about school life. Jimmy Hopkins, fifteen years old, is left at Bullworth Academy and has to deal with jocks, nerds, preppies and teachers.",
      'بولي هي لعبة روكستار عن الحياة المدرسية. يُترك جيمي هوبكنز ذو الخمسة عشر عامًا في أكاديمية بولورث وعليه التعامل مع الرياضيين والعباقرة والأثرياء والمعلمين.',
    ],
    points: [
      [
        'Go to class, or skip it and get caught',
        'Slingshots, firecrackers and a skateboard',
        'More classes and missions in this edition',
      ],
      ['احضر الدروس أو اهرب منها وقد يُقبض عليك', 'مقلاع ومفرقعات ولوح تزلج', 'دروس ومهام أكثر في هذه النسخة'],
    ],
    gb: 5,
    account: 'Rockstar Games',
    tags: [OPEN, STORY],
  },
  {
    id: 110800,
    name: ['L.A. Noire', 'إل إيه نوار'],
    line: ['Look at the face: is this person lying?', 'انظر إلى الوجه: هل يكذب هذا الشخص؟'],
    about: [
      'L.A. Noire is a detective story in Los Angeles in 1947. Cole Phelps searches crime scenes and asks people questions, and the faces of real actors show who is hiding something.',
      'إل إيه نوار قصة تحقيق في لوس أنجلوس عام 1947. يفتش كول فيلبس مسارح الجريمة ويستجوب الناس، وتكشف وجوه ممثلين حقيقيين من يخفي شيئًا.',
    ],
    points: [
      [
        'Cases inspired by real crimes',
        'Find clues and choose what to believe',
        'A city of the 1940s to drive through',
      ],
      [
        'قضايا مستوحاة من جرائم حقيقية',
        'اعثر على الأدلة واختر ما تصدقه',
        'مدينة من الأربعينيات تتجول فيها بسيارتك',
      ],
    ],
    gb: 16,
    adults: true,
    account: 'Rockstar Games',
    tags: [OPEN, STORY],
  },
  {
    id: 960910,
    name: ['Heavy Rain', 'هيفي رين'],
    line: ['How far would you go to save someone you love?', 'إلى أي مدى تذهب لتنقذ من تحب؟'],
    about: [
      'Heavy Rain is a dark story for adults that you steer with your choices. A father looks for his son, who was taken by the Origami Killer, and three other people follow the same trail.',
      'هيفي رين قصة مظلمة للكبار توجهها بقراراتك. يبحث أب عن ابنه الذي خطفه قاتل الأوريغامي، ويتبع ثلاثة أشخاص آخرين الأثر نفسه.',
    ],
    points: [
      [
        'Any of the four heroes can die, and the story goes on',
        'Many endings',
        'Calm to play, hard to decide',
      ],
      ['قد يموت أي من الأبطال الأربعة وتستمر القصة', 'نهايات كثيرة', 'سهلة اللعب وصعبة القرار'],
    ],
    gb: 35,
    adults: true,
    tags: [STORY],
  },
  {
    id: 960990,
    name: ['Beyond: Two Souls', 'بيوند: تو سولز'],
    line: ['A girl joined to a spirit since she was born.', 'فتاة مرتبطة بروح منذ ولادتها.'],
    about: [
      'Beyond: Two Souls follows fifteen years in the life of Jodie Holmes, played by Elliot Page. An invisible being called Aiden is always with her, and you play them both.',
      'تتبع بيوند: تو سولز خمسة عشر عامًا من حياة جودي هولمز، بأداء إليوت بيج. كائن غير مرئي اسمه آيدن معها دائمًا، وأنت تلعب بالاثنين.',
    ],
    points: [
      [
        'Fly through walls as Aiden',
        'Play with a second person on one screen',
        'Watch it in order or as it was told',
      ],
      ['مُر عبر الجدران بشخصية آيدن', 'العب مع شخص ثانٍ على شاشة واحدة', 'شاهدها بترتيب الأحداث أو كما رُويت'],
    ],
    gb: 49,
    adults: true,
    tags: [STORY],
  },
  {
    id: 870780,
    name: ['CONTROL Ultimate Edition', 'كونترول'],
    line: ['A secret building in New York that moves by itself.', 'مبنى سري في نيويورك يتحرك وحده.'],
    about: [
      'In CONTROL Jesse Faden looks for her brother in the Federal Bureau of Control. The director is dead, a strange force has taken the building, and she is suddenly in charge.',
      'في كونترول تبحث جيسي فايدن عن أخيها في المكتب الفيدرالي للسيطرة. مات المدير واحتلت قوة غريبة المبنى، وأصبحت هي المسؤولة فجأة.',
    ],
    points: [
      [
        'Fly and throw furniture with your mind',
        'Walls and rooms that break and change',
        'Both story expansions are included',
      ],
      ['طر وارمِ الأثاث بعقلك', 'جدران وغرف تتحطم وتتغير', 'توسعتا القصة مضمّنتان'],
    ],
    gb: 42,
    mac: true,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 1681430,
    name: ['RoboCop: Rogue City', 'روبوكوب: روغ سيتي'],
    line: ['Part man, part machine, all cop.', 'نصف رجل ونصف آلة وشرطي بالكامل.'],
    about: [
      'RoboCop: Rogue City puts you in the armour of Alex Murphy, with the voice of Peter Weller from the films. You keep the streets of Old Detroit safe and slowly remember who you were.',
      'تضعك روبوكوب: روغ سيتي داخل درع أليكس مورفي بصوت بيتر ويلر من الأفلام. تحمي شوارع ديترويت القديمة وتتذكر ببطء من كنت.',
    ],
    points: [
      [
        'The famous Auto-9 pistol',
        'Help people, write fines and solve cases',
        'Slow, strong and hard to stop',
      ],
      ['مسدس Auto-9 الشهير', 'ساعد الناس واكتب المخالفات وحل القضايا', 'بطيء وقوي ويصعب إيقافه'],
    ],
    gb: 51,
    mac: true,
    adults: true,
    tags: [STORY],
  },
  {
    id: 480490,
    name: ['Prey', 'براي'],
    line: ['Anything in the room may be alive.', 'أي شيء في الغرفة قد يكون حيًا.'],
    about: [
      'In Prey you wake up on the space station Talos I in 2032. Aliens called Typhon have broken out, and some of them can look like a cup or a chair.',
      'في براي تستيقظ على محطة تالوس 1 الفضائية في 2032. هربت كائنات فضائية اسمها تايفون، ويستطيع بعضها أن يبدو ككوب أو كرسي.',
    ],
    points: [
      [
        'Turn into objects yourself',
        'A gun that shoots glue to climb on',
        'A station you can explore freely',
      ],
      ['تحوّل أنت أيضًا إلى أشياء', 'مسدس يطلق غراءً لتتسلق عليه', 'محطة تستكشفها بحرية'],
    ],
    gb: 20,
    adults: true,
    tags: [STORY],
  },
  {
    id: 501300,
    name: ['What Remains of Edith Finch', 'وات ريمينز أوف إيديث فينش'],
    line: ['A strange house, and a story behind each door.', 'منزل غريب وقصة خلف كل باب.'],
    about: [
      'What Remains of Edith Finch is a short and moving game. Edith returns to the house of her family and lives the last day of each of its members, one room at a time.',
      'وات ريمينز أوف إيديث فينش لعبة قصيرة ومؤثرة. تعود إيديث إلى منزل عائلتها وتعيش آخر يوم لكل فرد فيها، غرفة بعد غرفة.',
    ],
    points: [
      ['Every story is played in another way', 'About two hours, like a film', 'No fights and no difficulty'],
      ['كل قصة تُلعب بطريقة مختلفة', 'نحو ساعتين كفيلم', 'لا قتال ولا صعوبة'],
    ],
    gb: 5,
    tags: [STORY],
  },
  {
    id: 214490,
    name: ['Alien: Isolation', 'إيليَن: آيسوليشن'],
    line: ['One alien, and it is always near.', 'كائن فضائي واحد، وهو دائمًا قريب.'],
    about: [
      'Alien: Isolation takes place fifteen years after the first film. Amanda Ripley looks for news of her mother on the station Sevastopol, where a single creature hunts everyone.',
      'تدور إيليَن: آيسوليشن بعد الفيلم الأول بخمسة عشر عامًا. تبحث أماندا ريبلي عن أخبار أمها على محطة سيفاستوبول حيث يطارد مخلوق واحد الجميع.',
    ],
    points: [
      [
        'It hears, looks and learns: hide well',
        'Build small tools from what you find',
        'Looks and sounds just like the film',
      ],
      ['يسمع ويبحث ويتعلم: اختبئ جيدًا', 'اصنع أدوات صغيرة مما تجده', 'تبدو وتُسمع كالفيلم تمامًا'],
    ],
    gb: 35,
    mac: true,
    adults: true,
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 1328670,
    name: ['Mass Effect Legendary Edition', 'ماس إفكت: الثلاثية'],
    line: ['Three great space adventures in one package.', 'ثلاث مغامرات فضاء كبيرة في حزمة واحدة.'],
    about: [
      'The Legendary Edition has all three Mass Effect games with better graphics. You are Commander Shepard, you gather a crew and decide the fate of the galaxy, and the games remember each choice.',
      'تضم النسخة الأسطورية أجزاء ماس إفكت الثلاثة برسومات أفضل. أنت القائد شيبرد، تجمع طاقمًا وتقرر مصير المجرة، وتتذكر الأجزاء كل قرار.',
    ],
    points: [
      [
        'Three full games with more than 40 add-ons',
        'Choices that follow you from game to game',
        'Friends and love on your ship',
      ],
      ['ثلاث ألعاب كاملة مع أكثر من 40 إضافة', 'قرارات ترافقك من جزء إلى آخر', 'صداقات وحب على سفينتك'],
    ],
    gb: 120,
    adults: true,
    account: 'EA',
    tags: [RPG, STORY],
  },
  {
    id: 1088850,
    name: ["Marvel's Guardians of the Galaxy", 'مارفل غارديانز أوف ذا غالاكسي'],
    line: ['Lead a team that never listens.', 'قد فريقًا لا يستمع إليك أبدًا.'],
    about: [
      "In Marvel's Guardians of the Galaxy you are Star-Lord. Rocket, Groot, Gamora and Drax talk, argue and fight beside you, and one bad idea puts the whole galaxy in danger.",
      'في مارفل غارديانز أوف ذا غالاكسي أنت ستار لورد. يتحدث روكيت وغروت وغامورا ودراكس ويتجادلون ويقاتلون بجانبك، وتضع فكرة سيئة المجرة كلها في خطر.',
    ],
    points: [
      [
        'Tell each Guardian what to do in fights',
        'Very funny talks with choices',
        'A new story with great 80s songs',
      ],
      [
        'وجّه كل فرد من الفريق أثناء القتال',
        'حوارات مضحكة جدًا فيها اختيارات',
        'قصة جديدة بأغانٍ رائعة من الثمانينيات',
      ],
    ],
    gb: 80,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 1332010,
    name: ['Stray', 'ستراي'],
    line: ['Be a cat in a city of robots.', 'كن قطة في مدينة روبوتات.'],
    about: [
      'In Stray you are a cat that has fallen into a closed city under the ground. People are gone, robots live there, and with a small drone you look for the way back to your family.',
      'في ستراي أنت قطة سقطت في مدينة مغلقة تحت الأرض. رحل البشر وتعيش فيها روبوتات، ومع طائرة صغيرة تبحث عن طريق العودة إلى عائلتك.',
    ],
    points: [
      ['Jump, scratch, sleep and meow', 'Puzzles and a few chases', 'A short and warm story'],
      ['اقفز واخدش ونم وموء', 'ألغاز وبعض المطاردات', 'قصة قصيرة ودافئة'],
    ],
    gb: 10,
    mac: true,
    tags: [STORY],
  },
  {
    id: 1259420,
    name: ['Days Gone', 'دايز غون'],
    line: ['A biker, a broken road and thousands of Freakers.', 'سائق دراجة وطريق محطم وآلاف المصابين.'],
    about: [
      'Days Gone takes place in Oregon two years after a disease changed most people. Deacon St. John lives from hunting and small jobs, and still hopes that his wife is alive.',
      'تدور دايز غون في أوريغون بعد عامين من مرض غيّر معظم الناس. يعيش ديكون سانت جون على الصيد والمهام الصغيرة، وما زال يأمل أن زوجته حية.',
    ],
    points: [
      [
        'Hordes of hundreds that run after you',
        'Your motorcycle: fuel it, repair it, improve it',
        'Snow, rain and night change the danger',
      ],
      ['حشود من المئات تركض خلفك', 'دراجتك: املأها وأصلحها وطوّرها', 'الثلج والمطر والليل يغيّرون الخطر'],
    ],
    gb: 70,
    adults: true,
    tags: [OPEN, STORY, SURVIVAL],
  },
  {
    id: 2592160,
    name: ['Dispatch', 'ديسباتش'],
    line: ['Superheroes need a boss, and it is you.', 'الأبطال الخارقون يحتاجون إلى مدير، وهو أنت.'],
    about: [
      'In Dispatch Robert Robertson, once the hero Mecha Man, loses his suit and takes a desk job. He sends a team of former villains to emergencies and tries to hold them together.',
      'في ديسباتش يفقد روبرت روبرتسون، البطل السابق ميكا مان، بدلته ويأخذ وظيفة مكتبية. يرسل فريقًا من أشرار سابقين إلى حالات الطوارئ ويحاول إبقاءهم معًا.',
    ],
    points: [
      ['Choose who goes to each call', 'A funny series with your choices', 'All episodes are out'],
      ['اختر من يذهب إلى كل بلاغ', 'مسلسل مضحك بقراراتك', 'كل الحلقات متاحة'],
    ],
    gb: 15,
    adults: true,
    tags: [STORY],
  },
  {
    id: 1659420,
    name: ['UNCHARTED: Legacy of Thieves Collection', 'أنشارتد: ليجاسي أوف ثيفز'],
    line: ['Two treasure hunts, from Madagascar to India.', 'رحلتان للبحث عن كنز من مدغشقر إلى الهند.'],
    about: [
      "This collection has UNCHARTED 4: A Thief's End and The Lost Legacy. Nathan Drake returns for one last treasure with his brother, and Chloe Frazer looks for the Tusk of Ganesh.",
      'تضم هذه المجموعة أنشارتد 4: نهاية لص والإرث المفقود. يعود ناثان دريك من أجل كنز أخير مع أخيه، وتبحث كلوي فريزر عن ناب غانيش.',
    ],
    points: [
      [
        'Two full stories like action films',
        'Climb, swing, shoot and escape',
        'You can start here without the older games',
      ],
      ['قصتان كاملتان كأفلام الأكشن', 'تسلّق وتأرجح وصوّب واهرب', 'يمكنك البدء هنا دون الأجزاء القديمة'],
    ],
    gb: 126,
    tags: [STORY],
  },
  {
    id: 3768760,
    name: ['007 First Light', '007 فيرست لايت'],
    line: ['How a young man became James Bond.', 'كيف أصبح شاب جيمس بوند.'],
    about: [
      '007 First Light is a new story by the makers of HITMAN. A young Bond is brave and sometimes careless, trains at MI6 and has to earn his number.',
      '007 فيرست لايت قصة جديدة من صانعي هيتمان. بوند شاب شجاع ومتهور أحيانًا، يتدرب في MI6 وعليه أن يستحق رقمه.',
    ],
    points: [
      [
        'Talk your way in, sneak or fight',
        "Q's gadgets and fast cars",
        'A story of its own, not from a film',
      ],
      ['ادخل بالكلام أو التسلل أو القتال', 'أدوات Q وسيارات سريعة', 'قصة خاصة ليست من فيلم'],
    ],
    gb: 80,
    tags: [STORY],
  },
  {
    id: 2677660,
    name: ['Indiana Jones and the Great Circle', 'إنديانا جونز آند ذا غريت سيركل'],
    line: ['A stolen object, and a secret that circles the Earth.', 'قطعة مسروقة وسر يلتف حول الأرض.'],
    about: [
      'Indiana Jones and the Great Circle takes place in 1937, between the first and the third film. A theft in his museum sends Indy to the Vatican, the pyramids of Giza, the Himalayas and more.',
      'تدور إنديانا جونز آند ذا غريت سيركل في 1937 بين الفيلمين الأول والثالث. ترسل سرقة في متحفه إندي إلى الفاتيكان وأهرامات الجيزة والهيمالايا وغيرها.',
    ],
    points: [
      ['The whip: to fight, climb and swing', 'Old temples full of puzzles', 'Seen through the eyes of Indy'],
      ['السوط: للقتال والتسلق والتأرجح', 'معابد قديمة مليئة بالألغاز', 'من منظور عيني إندي'],
    ],
    gb: 120,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 3669870,
    name: ['CONTROL Resonant', 'كونترول ريزونانت'],
    line: ['New York is bending, and you bend it back.', 'نيويورك تنثني، وأنت تعيدها.'],
    about: [
      'CONTROL Resonant is the second part of CONTROL. You are Dylan Faden, free after years in a cell, and you fight strange powers in a Manhattan that no longer follows the rules.',
      'كونترول ريزونانت هي الجزء الثاني من CONTROL. أنت ديلان فيدن الذي خرج بعد سنوات من الحبس، وتقاتل قوى غريبة في مانهاتن لم تعد تتبع قواعد الواقع.',
    ],
    points: [
      ['Powers that grow with you', 'Large areas of a broken city', 'A story to play alone'],
      ['قدرات تنمو معك', 'مناطق واسعة من مدينة محطمة', 'قصة تلعبها وحدك'],
    ],
    gb: 120,
    tags: [STORY, RPG],
  },
];
