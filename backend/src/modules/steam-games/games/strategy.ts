import { COOP, ONLINE, OPEN, RPG, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const STRATEGY_GAMES: WrittenGame[] = [
  {
    id: 1017900,
    name: ['Age of Empires: Definitive Edition', 'إيدج أوف إمبايرز 1'],
    line: ['From the Stone Age to the Iron Age, in 4K.', 'من العصر الحجري إلى الحديدي بدقة 4K.'],
    about: [
      'This is the first Age of Empires with new graphics and sound. You gather food, wood, gold and stone, build a city and lead an ancient people such as Egypt or Greece.',
      'هذه أول إيدج أوف إمبايرز برسومات وصوت جديدين. تجمع الطعام والخشب والذهب والحجر وتبني مدينة وتقود شعبًا قديمًا مثل مصر أو اليونان.',
    ],
    points: [
      ['Campaigns from Egypt to Rome', 'Matches with up to eight players', 'Runs on simple computers'],
      ['حملات من مصر إلى روما', 'مباريات حتى ثمانية لاعبين', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 20,
    tags: [ONLINE],
  },
  {
    id: 813780,
    name: ['Age of Empires II: Definitive Edition', 'إيدج أوف إمبايرز 2'],
    line: ['The Middle Ages strategy game that never got old.', 'لعبة استراتيجية العصور الوسطى التي لم تشِخ.'],
    about: [
      'Age of Empires II is still one of the most played strategy games. You build a town, gather resources and send knights, archers and siege weapons against your enemies.',
      'ما زالت إيدج أوف إمبايرز 2 من أكثر الألعاب الاستراتيجية لعبًا. تبني بلدة وتجمع الموارد وترسل الفرسان والرماة وآلات الحصار ضد أعدائك.',
    ],
    points: [
      [
        'Dozens of civilizations and campaigns',
        'Play alone, together or against others online',
        'Lessons that teach you to play well',
      ],
      ['عشرات الحضارات والحملات', 'العب وحدك أو معًا أو ضد آخرين أونلاين', 'دروس تعلّمك اللعب الجيد'],
    ],
    gb: 15,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 933110,
    name: ['Age of Empires III: Definitive Edition', 'إيدج أوف إمبايرز 3'],
    line: ['The New World, with cannons and trade.', 'العالم الجديد بالمدافع والتجارة.'],
    about: [
      'Age of Empires III takes place in the time of explorers and colonies. Your home city sends you soldiers and goods while you build in America, Asia or Africa.',
      'تدور إيدج أوف إمبايرز 3 في زمن المستكشفين والمستعمرات. ترسل لك مدينتك الأم الجنود والبضائع بينما تبني في أمريكا أو آسيا أو أفريقيا.',
    ],
    points: [
      [
        'Rifles, cannons and ships',
        'Help from your home city in every match',
        'New graphics and more civilizations',
      ],
      ['بنادق ومدافع وسفن', 'مساعدة من مدينتك الأم في كل مباراة', 'رسومات جديدة وحضارات أكثر'],
    ],
    gb: 42,
    tags: [ONLINE],
  },
  {
    id: 1466860,
    name: ['Age of Empires IV: Anniversary Edition', 'إيدج أوف إمبايرز 4'],
    line: ['The newest Age, with history told like a documentary.', 'أحدث الأجزاء بتاريخ يُروى كفيلم وثائقي.'],
    about: [
      'Age of Empires IV returns to the Middle Ages with modern graphics. Its campaigns about the Normans, the Mongols and others are told with real films of real places.',
      'تعود إيدج أوف إمبايرز 4 إلى العصور الوسطى برسومات حديثة. وتُروى حملاتها عن النورمان والمغول وغيرهم بأفلام حقيقية لأماكن حقيقية.',
    ],
    points: [
      [
        'Each civilization plays in its own way',
        'Hide soldiers in forests and fight on walls',
        'Matches online with up to eight players',
      ],
      [
        'لكل حضارة أسلوب لعب خاص',
        'أخفِ الجنود في الغابات وقاتل على الأسوار',
        'مباريات أونلاين حتى ثمانية لاعبين',
      ],
    ],
    gb: 50,
    tags: [ONLINE, COOP],
  },
  {
    id: 8930,
    name: ["Sid Meier's Civilization V", 'سيفيليزيشن 5'],
    line: ['One more turn, and then it is morning.', 'دور واحد آخر، ثم يطلع الصباح.'],
    about: [
      'In Civilization V you lead a people from the first village to the space age. You choose between war, science, culture and friendship, and every turn gives you something new to decide.',
      'في سيفيليزيشن 5 تقود شعبًا من القرية الأولى إلى عصر الفضاء. تختار بين الحرب والعلم والثقافة والصداقة، وفي كل دور قرار جديد.',
    ],
    points: [
      [
        'Famous leaders of history as rivals',
        'A map of hexagons with one army on each',
        'Runs on older computers',
      ],
      ['قادة التاريخ المشهورون كخصوم', 'خريطة سداسية بجيش واحد في كل خانة', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 8,
    mac: true,
    editions: [6146],
    tags: [ONLINE, COOP],
  },
  {
    id: 289070,
    name: ["Sid Meier's Civilization VI", 'سيفيليزيشن 6'],
    line: ['Build an empire to stand the test of time.', 'ابنِ إمبراطورية تصمد أمام الزمن.'],
    about: [
      'In Civilization VI cities grow over the map: each district has its own place, and the land around it matters. You can win by science, culture, religion, diplomacy or war.',
      'في سيفيليزيشن 6 تتوسع المدن على الخريطة: لكل حي مكانه وللأرض حوله أهمية. يمكنك الفوز بالعلم أو الثقافة أو الدين أو الدبلوماسية أو الحرب.',
    ],
    points: [
      [
        'Leaders with their own character and plans',
        'Friendly to new players',
        'Play online or in turns on one computer',
      ],
      ['قادة لكل منهم طباعه وخططه', 'سهلة على اللاعبين الجدد', 'العب أونلاين أو بالتناوب على جهاز واحد'],
    ],
    gb: 17,
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 1295660,
    name: ["Sid Meier's Civilization VII", 'سيفيليزيشن 7'],
    line: ['Lead a people through the ages of history.', 'قُد شعبًا عبر عصور التاريخ.'],
    about: [
      'In Civilization VII you choose a leader and build an empire that changes with every age. Found cities, discover, trade, make peace or go to war, one turn at a time.',
      'في سيفيليزيشن 7 تختار قائدًا وتبني إمبراطورية تتغير مع كل عصر. أسّس المدن واكتشف وتاجر واصنع السلام أو الحرب، دورًا بعد دور.',
    ],
    points: [
      [
        'Your civilization becomes a new one in each age',
        'More than one way to win',
        'Alone or against others online',
      ],
      ['تتحول حضارتك إلى أخرى جديدة في كل عصر', 'أكثر من طريقة للفوز', 'وحدك أو ضد آخرين أونلاين'],
    ],
    gb: 20,
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 325610,
    name: ['Total War: ATTILA', 'توتال وور: أتيلا'],
    line: ['The Huns are coming, and Rome is burning.', 'الهون قادمون وروما تحترق.'],
    about: [
      'Total War: ATTILA begins in the year 395. The Roman Empire is falling apart, whole peoples look for a new home, and Attila grows up. You try to survive or bring the end yourself.',
      'تبدأ توتال وور: أتيلا في عام 395. الإمبراطورية الرومانية تنهار وشعوب كاملة تبحث عن موطن جديد وأتيلا يكبر. تحاول البقاء أو تجلب النهاية بنفسك.',
    ],
    points: [
      [
        'Move your whole people across the map',
        'Cities that burn during the battle',
        'Hard, for players who like survival',
      ],
      ['انقل شعبك كله عبر الخريطة', 'مدن تحترق أثناء المعركة', 'صعبة لمن يحب الصمود'],
    ],
    gb: 35,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 10500,
    name: ['Total War: EMPIRE – Definitive Edition', 'توتال وور: إمباير'],
    line: ['Ships, rifles and colonies of the 18th century.', 'سفن وبنادق ومستعمرات القرن الثامن عشر.'],
    about: [
      'Total War: EMPIRE covers Europe, America and India in the 1700s. You trade, make alliances and lead large armies with rifles and cannons, and fight sea battles yourself.',
      'تغطي توتال وور: إمباير أوروبا وأمريكا والهند في القرن الثامن عشر. تتاجر وتعقد التحالفات وتقود جيوشًا كبيرة بالبنادق والمدافع وتخوض المعارك البحرية بنفسك.',
    ],
    points: [
      ['Sea battles with tall ships', 'Science that changes how you fight', 'The add-on packs are included'],
      ['معارك بحرية بسفن شراعية', 'علوم تغيّر طريقة قتالك', 'الحزم الإضافية مضمّنة'],
    ],
    gb: 15,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 4700,
    name: ['Total War: MEDIEVAL II – Definitive Edition', 'توتال وور: ميديفال 2'],
    line: ['Knights, castles, the Pope and the Mongols.', 'فرسان وقلاع والبابا والمغول.'],
    about: [
      'Total War: MEDIEVAL II is a favourite of many fans. You lead a kingdom through five centuries, marry your children for peace and storm castles with thousands of soldiers.',
      'توتال وور: ميديفال 2 هي المفضلة لدى كثيرين. تقود مملكة عبر خمسة قرون وتزوّج أبناءك من أجل السلام وتقتحم القلاع بآلاف الجنود.',
    ],
    points: [
      [
        'From England to Egypt and beyond',
        'The Kingdoms expansion is included',
        'Runs on older computers, with great mods',
      ],
      ['من إنجلترا إلى مصر وما بعدها', 'توسعة Kingdoms مضمّنة', 'تعمل على الأجهزة القديمة ولها تعديلات رائعة'],
    ],
    mac: true,
    tags: [],
  },
  {
    id: 34030,
    name: ['Total War: NAPOLEON – Definitive Edition', 'توتال وور: نابليون'],
    line: ['Be Napoleon, or stop him.', 'كن نابليون أو أوقفه.'],
    about: [
      'Total War: NAPOLEON follows the life of the French general in Italy, Egypt and all of Europe. You can also lead Britain, Prussia, Austria or Russia against him.',
      'تتبع توتال وور: نابليون حياة القائد الفرنسي في إيطاليا ومصر وكل أوروبا. ويمكنك أيضًا قيادة بريطانيا أو بروسيا أو النمسا أو روسيا ضده.',
    ],
    points: [
      ['The battles of Austerlitz and Waterloo', 'A campaign in Egypt', 'The add-on packs are included'],
      ['معركتا أوسترليتز وواترلو', 'حملة في مصر', 'الحزم الإضافية مضمّنة'],
    ],
    gb: 21,
    mac: true,
    tags: [],
  },
  {
    id: 214950,
    name: ['Total War: ROME II - Emperor Edition', 'توتال وور: روما 2'],
    line: ['All of the ancient world, from Rome to Egypt.', 'العالم القديم كله من روما إلى مصر.'],
    about: [
      'In Total War: ROME II you lead Rome, Carthage, Egypt and others. You rule on a large map in turns and then command each battle in real time with thousands of men.',
      'في توتال وور: روما 2 تقود روما أو قرطاج أو مصر وغيرها. تحكم بالأدوار على خريطة كبيرة ثم تقود كل معركة في الوقت الحقيقي بآلاف الجنود.',
    ],
    points: [
      [
        "Play as Cleopatra's Egypt",
        'Battles on land and sea together',
        'The Emperor Edition includes the Imperator Augustus campaign',
      ],
      ['العب بمصر في عهد كليوباترا', 'معارك برية وبحرية معًا', 'نسخة Emperor تضم حملة Imperator Augustus'],
    ],
    gb: 35,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 779340,
    name: ['Total War: THREE KINGDOMS', 'توتال وور: ثري كينغدومز'],
    line: ['Heroes and betrayal in ancient China.', 'أبطال وخيانة في الصين القديمة.'],
    about: [
      'Total War: THREE KINGDOMS takes place in China in the year 190. The empire breaks apart, and warlords such as Cao Cao and Liu Bei fight, make friends and betray each other.',
      'تدور توتال وور: ثري كينغدومز في الصين عام 190. تنهار الإمبراطورية، ويتقاتل قادة الحرب مثل تساو تساو وليو باي ويتحالفون ويخونون بعضهم.',
    ],
    points: [
      [
        'Generals who love, hate and leave you',
        'Duels between heroes in the battle',
        'Play like the legend or like real history',
      ],
      [
        'قادة يحبونك أو يكرهونك أو يتركونك',
        'مبارزات بين الأبطال وسط المعركة',
        'العب كالأسطورة أو كالتاريخ الحقيقي',
      ],
    ],
    gb: 60,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 364360,
    name: ['Total War: WARHAMMER', 'توتال وور: وارهامر 1'],
    line: ['Total War with monsters, magic and dragons.', 'توتال وور بالوحوش والسحر والتنانين.'],
    about: [
      'Total War: WARHAMMER is the first fantasy game of the series. You lead the Empire, the dwarfs, the greenskins or the vampires, each with other armies and plans.',
      'توتال وور: وارهامر أول جزء خيالي في السلسلة. تقود الإمبراطورية أو الأقزام أو الأورك أو مصاصي الدماء، ولكل منهم جيوش وخطط مختلفة.',
    ],
    points: [
      [
        'Heroes who grow and use magic',
        'Giants and flying monsters in the battle',
        'The first part of a trilogy',
      ],
      ['أبطال يتطورون ويستخدمون السحر', 'عمالقة ووحوش طائرة في المعركة', 'الجزء الأول من ثلاثية'],
    ],
    gb: 35,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 594570,
    name: ['Total War: WARHAMMER II', 'توتال وور: وارهامر 2'],
    line: [
      'Four old peoples race to control a magic storm.',
      'أربعة شعوب قديمة تتسابق للسيطرة على عاصفة سحرية.',
    ],
    about: [
      'WARHAMMER II takes place in new lands with lizardmen, high elves, dark elves and the ratmen called Skaven. The one who controls the Great Vortex decides the future of the world.',
      'تدور وارهامر 2 في أراضٍ جديدة مع رجال السحالي والجن وجن الظلام ورجال الجرذان. ومن يسيطر على الدوامة العظمى يحدد مستقبل العالم.',
    ],
    points: [
      [
        'Dinosaurs with riders and cannons',
        'Four races with their own rules',
        'Joins with the first game into one huge map',
      ],
      ['ديناصورات عليها محاربون ومدافع', 'أربعة أعراق لكل منها قواعده', 'تندمج مع الجزء الأول في خريطة ضخمة'],
    ],
    gb: 60,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 1142710,
    name: ['Total War: WARHAMMER III', 'توتال وور: وارهامر 3'],
    line: ['Fantasy armies at the gates of Chaos.', 'جيوش خيالية على أبواب الفوضى.'],
    about: [
      'Total War: WARHAMMER III ends the trilogy. Lead your empire on a big map, then command thousands of soldiers, monsters and wizards in the battle itself.',
      'تختم توتال وور: وارهامر 3 الثلاثية. قُد إمبراطوريتك على خريطة كبيرة، ثم وجّه آلاف الجنود والوحوش والسحرة في المعركة نفسها.',
    ],
    points: [
      [
        'Armies that play in very different ways',
        'Fight Daemons in the Realm of Chaos',
        'With friends or against them online',
      ],
      ['جيوش تختلف كثيرًا في أسلوبها', 'قاتل الشياطين في عالم الفوضى', 'مع أصدقائك أو ضدهم أونلاين'],
    ],
    gb: 120,
    mac: true,
    tags: [ONLINE, COOP],
  },
  {
    id: 394360,
    name: ['Hearts of Iron IV', 'هارتس أوف آيرن 4'],
    line: ['The Second World War, with you in command.', 'الحرب العالمية الثانية وأنت القائد.'],
    about: [
      'In Hearts of Iron IV you lead any country in the Second World War. Choose what the factories make, plan the attacks and make friends or enemies of other nations.',
      'في هارتس أوف آيرن 4 تقود أي دولة في الحرب العالمية الثانية. اختر ما تصنعه المصانع، وخطّط الهجمات، واكسب الدول أصدقاءً أو أعداءً.',
    ],
    points: [
      ['Every country can be played', 'Change history, or follow it', 'A deep game that takes time to learn'],
      ['يمكنك اللعب بأي دولة', 'غيّر التاريخ أو اتبعه', 'لعبة عميقة تحتاج وقتًا لتعلّمها'],
    ],
    gb: 2,
    mac: true,
    tags: [COOP],
  },
  {
    id: 1158310,
    name: ['Crusader Kings III', 'كروسيدر كينغز 3'],
    line: ['You are not a country. You are a family.', 'لست دولة، بل عائلة.'],
    about: [
      'In Crusader Kings III you lead a noble family in the Middle Ages. Marry, make plans, fight and leave everything to your children, who may be better than you, or much worse.',
      'في كروسيدر كينغز 3 تقود عائلة نبيلة في العصور الوسطى. تزوّج ودبّر الخطط وقاتل واترك كل شيء لأولادك، الذين قد يكونون أفضل منك أو أسوأ بكثير.',
    ],
    points: [
      [
        'A large part of the medieval world to play in',
        'A story that you write with your decisions',
        'Alone or online',
      ],
      ['جزء كبير من عالم العصور الوسطى', 'قصة تكتبها بقراراتك', 'وحدك أو أونلاين'],
    ],
    gb: 20,
    mac: true,
    tags: [ONLINE],
  },
  {
    id: 281990,
    name: ['Stellaris', 'ستيلاريس'],
    line: ['Build an empire between the stars.', 'ابنِ إمبراطورية بين النجوم.'],
    about: [
      'In Stellaris you create your own people and lead them into space. Discover strange worlds, meet other races and decide if you come as a friend or as a danger.',
      'في ستيلاريس تصنع شعبك وتقوده إلى الفضاء. اكتشف عوالم غريبة، وقابل أجناسًا أخرى، وقرر هل تأتي صديقًا أم خطرًا.',
    ],
    points: [
      ['A new galaxy every time', 'Peace, trade, science or war', 'Alone or with others online'],
      ['مجرة جديدة كل مرة', 'سلام أو تجارة أو علم أو حرب', 'وحدك أو مع آخرين أونلاين'],
    ],
    gb: 10,
    mac: true,
    tags: [COOP, ONLINE],
  },
  {
    id: 48700,
    name: ['Mount & Blade: Warband', 'ماونت آند بليد: وورباند'],
    line: ['Start with nothing and become a king.', 'ابدأ من لا شيء وكن ملكًا.'],
    about: [
      'In Mount & Blade: Warband you travel through the land of Calradia with a sword and a horse. You hire men, trade, serve a lord or fight for a crown of your own.',
      'في ماونت آند بليد: وورباند تجوب أرض كالراديا بسيف وحصان. تجنّد الرجال وتتاجر وتخدم سيدًا أو تقاتل من أجل تاجك.',
    ],
    points: [
      [
        'Fight on horseback inside large battles',
        'No fixed story: you make your own',
        'Runs on older computers, with many mods',
      ],
      [
        'قاتل على ظهر الحصان وسط معارك كبيرة',
        'لا قصة ثابتة: تصنعها بنفسك',
        'تعمل على الأجهزة القديمة ولها تعديلات كثيرة',
      ],
    ],
    mac: true,
    tags: [OPEN, RPG],
  },
  {
    id: 261550,
    name: ['Mount & Blade II: Bannerlord', 'ماونت آند بليد 2: بانرلورد'],
    line: ['Lead hundreds of men and ride in front of them.', 'قد مئات الرجال وامتطِ حصانك أمامهم.'],
    about: [
      'Bannerlord takes place two hundred years before Warband. An empire is breaking apart, and you build a family, an army and maybe a new kingdom in the middle of it.',
      'تدور بانرلورد قبل وورباند بمئتي عام. إمبراطورية تنهار، وأنت تبني عائلة وجيشًا وربما مملكة جديدة وسط ذلك.',
    ],
    points: [
      [
        'Battles with up to a thousand soldiers',
        'Make weapons, trade, marry and rule',
        'Online battles against other players',
      ],
      ['معارك حتى ألف جندي', 'اصنع الأسلحة وتاجر وتزوج واحكم', 'معارك أونلاين ضد لاعبين آخرين'],
    ],
    gb: 60,
    tags: [OPEN, RPG, ONLINE],
  },
  {
    id: 200510,
    name: ['XCOM: Enemy Unknown', 'إكس كوم: إنمي أننون'],
    line: [
      'Aliens attack, and every soldier you lose is gone.',
      'الفضائيون يهاجمون، وكل جندي تخسره لا يعود.',
    ],
    about: [
      'In XCOM: Enemy Unknown you command the last hope of the Earth. You build a base, study alien weapons and lead your soldiers in turn-based fights where one mistake costs a life.',
      'في إكس كوم: إنمي أننون تقود آخر أمل للأرض. تبني قاعدة وتدرس أسلحة الفضائيين وتقود جنودك في معارك بالأدوار يكلّف فيها الخطأ حياة.',
    ],
    points: [
      ['Name your soldiers after your friends', 'Hard choices between countries', 'Runs on older computers'],
      ['سمِّ جنودك بأسماء أصدقائك', 'قرارات صعبة بين الدول', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 20,
    adults: true,
    tags: [],
  },
  {
    id: 268500,
    name: ['XCOM 2', 'إكس كوم 2'],
    line: ['The aliens won. Now you are the resistance.', 'الفضائيون انتصروا، والآن أنت المقاومة.'],
    about: [
      'XCOM 2 takes place twenty years after the Earth has fallen. You lead a small group from a flying base and hit the aliens before they finish their secret project.',
      'تدور إكس كوم 2 بعد عشرين عامًا من سقوط الأرض. تقود مجموعة صغيرة من قاعدة طائرة وتضرب الفضائيين قبل أن يكملوا مشروعهم السري.',
    ],
    points: [
      ['Start missions hidden and set traps', 'Maps that change every time', 'Many mods made by players'],
      ['ابدأ المهام متخفيًا وانصب الكمائن', 'خرائط تتغير كل مرة', 'تعديلات كثيرة من صنع اللاعبين'],
    ],
    gb: 45,
    mac: true,
    tags: [],
  },
];
