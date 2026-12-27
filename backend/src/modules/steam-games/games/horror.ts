import { ARABIC, COOP, HORROR, ONLINE, OPEN, STORY, SURVIVAL, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const HORROR_GAMES: WrittenGame[] = [
  {
    id: 304240,
    name: ['Resident Evil', 'ريزدنت إيفل 1 ريماستر'],
    line: ['A mansion, locked doors and something moving inside.', 'قصر وأبواب مغلقة وشيء يتحرك في الداخل.'],
    about: [
      'This is the HD remaster of the first Resident Evil. A special police team hides in a mansion near Raccoon City and finds that it is full of zombies and traps.',
      'هذه نسخة HD ريماستر من أول ريزدنت إيفل. تحتمي فرقة شرطة خاصة بقصر قرب راكون سيتي فتكتشف أنه مليء بالزومبي والفخاخ.',
    ],
    points: [
      [
        'Play as Chris Redfield or Jill Valentine',
        'Few bullets, so choose when to fight',
        'Classic or modern controls',
      ],
      ['العب بكريس ريدفيلد أو جيل فالنتاين', 'الرصاص قليل، فاختر متى تقاتل', 'تحكم كلاسيكي أو حديث'],
    ],
    gb: 20,
    adults: true,
    editions: [57566],
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 339340,
    name: ['Resident Evil 0', 'ريزدنت إيفل 0'],
    line: ['What happened the night before the mansion.', 'ما حدث في الليلة التي سبقت القصر.'],
    about: [
      'Resident Evil 0 tells the beginning of the story. Police rookie Rebecca Chambers meets the escaped prisoner Billy Coen on a train full of the dead, and the two must work together.',
      'تحكي ريزدنت إيفل 0 بداية القصة. تلتقي الشرطية المبتدئة ريبيكا تشيمبرز بالسجين الهارب بيلي كوين في قطار مليء بالموتى، وعليهما العمل معًا.',
    ],
    points: [
      [
        'Switch between the two heroes to solve puzzles',
        'Improved graphics and sound',
        'Wesker Mode with special powers',
      ],
      ['بدّل بين البطلين لحل الألغاز', 'رسومات وصوت محسّنان', 'طور Wesker بقدرات خاصة'],
    ],
    gb: 13,
    adults: true,
    editions: [88042],
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 4249110,
    name: ['Resident Evil 2 (1998)', 'ريزدنت إيفل 2 الأصلية 1998'],
    line: [
      'The original night in Raccoon City, as it was in 1998.',
      'الليلة الأصلية في راكون سيتي كما كانت في 1998.',
    ],
    about: [
      'This is the classic Resident Evil 2, not the remake. Leon has his first day as a police officer and Claire looks for her brother, in a city where almost everyone is infected.',
      'هذه ريزدنت إيفل 2 الكلاسيكية وليست النسخة الحديثة. ليون في أول يوم له كشرطي وكلير تبحث عن أخيها، في مدينة أصيب كل من فيها تقريبًا.',
    ],
    points: [
      [
        'Two heroes whose stories cross',
        'Fixed cameras and puzzles of the old style',
        'Runs on simple computers',
      ],
      ['بطلان تتقاطع قصتاهما', 'كاميرات ثابتة وألغاز بالأسلوب القديم', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 4,
    adults: true,
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 952060,
    name: ['Resident Evil 3', 'ريزدنت إيفل 3'],
    line: ['Jill tries to leave the city while Nemesis hunts her.', 'جيل تحاول ترك المدينة ونيميسس يطاردها.'],
    about: [
      'Resident Evil 3 is the modern remake of the 1999 game. Jill Valentine is one of the last people in Raccoon City who know what Umbrella did, so it sends a monster that never stops.',
      'ريزدنت إيفل 3 هي النسخة الحديثة من لعبة 1999. جيل فالنتاين من آخر من يعرفون في راكون سيتي ما فعلته أمبريلا، فترسل خلفها وحشًا لا يتوقف.',
    ],
    points: [
      [
        'More action and faster than Resident Evil 2',
        'Nemesis runs, jumps and uses weapons',
        'Resident Evil Resistance, a separate online game, is included',
      ],
      [
        'أكشن أكثر وإيقاع أسرع من ريزدنت إيفل 2',
        'نيميسس يركض ويقفز ويستخدم الأسلحة',
        'تضم لعبة الأونلاين Resident Evil Resistance',
      ],
    ],
    gb: 45,
    arabic: true,
    adults: true,
    editions: [437203, 597332],
    tags: [HORROR, ONLINE, ARABIC],
  },
  {
    id: 4249120,
    name: ['Resident Evil 3 Nemesis (1999)', 'ريزدنت إيفل 3 نيميسس الأصلية 1999'],
    line: ['The classic Nemesis, from 1999.', 'نيميسس الكلاسيكي من 1999.'],
    about: [
      'This is the original Resident Evil 3, not the remake. Jill Valentine wants to leave Raccoon City after resigning from S.T.A.R.S., but the Nemesis waits for her in its streets.',
      'هذه ريزدنت إيفل 3 الأصلية وليست النسخة الحديثة. تريد جيل فالنتاين ترك راكون سيتي بعد استقالتها من S.T.A.R.S.، لكن نيميسس ينتظرها في الشوارع.',
    ],
    points: [
      [
        'Quick decisions that change what happens',
        'Make your own ammunition from powder',
        'Runs on simple computers',
      ],
      ['قرارات سريعة تغيّر ما يحدث', 'اصنع ذخيرتك من البارود', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 4,
    adults: true,
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 21690,
    name: ['Resident Evil 5', 'ريزدنت إيفل 5'],
    line: [
      'Chris Redfield and Sheva against a new infection in Africa.',
      'كريس ريدفيلد وشيفا ضد عدوى جديدة في أفريقيا.',
    ],
    about: [
      'Resident Evil 5 has more action than the older games. Chris follows a weapons dealer to an African town and, with his partner Sheva Alomar, uncovers a plan tied to his past.',
      'في ريزدنت إيفل 5 أكشن أكثر من الأجزاء القديمة. يتبع كريس تاجر أسلحة إلى بلدة أفريقية، ويكشف مع شريكته شيفا ألومار خطة مرتبطة بماضيه.',
    ],
    points: [
      [
        'A partner beside you through the whole story',
        'Upgrade guns and share ammunition',
        'The Gold Edition has the extra story chapters',
      ],
      ['شريكة بجانبك طوال القصة', 'طوّر الأسلحة وتقاسم الذخيرة', 'نسخة Gold تضم فصول القصة الإضافية'],
    ],
    gb: 15,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 221040,
    name: ['Resident Evil 6', 'ريزدنت إيفل 6'],
    line: ['Four stories of one attack that covers the world.', 'أربع قصص عن هجوم واحد يشمل العالم.'],
    about: [
      'Resident Evil 6 brings back Leon, Chris and Ada, and adds Jake Muller, the son of an old enemy. Each has a campaign of their own, and the stories meet.',
      'تعيد ريزدنت إيفل 6 ليون وكريس وآيدا، وتضيف جيك مولر ابن عدو قديم. لكل منهم قصته الخاصة، وتلتقي القصص معًا.',
    ],
    points: [
      [
        'Four long campaigns, from horror to pure action',
        'Play with a partner on the same screen',
        'The Mercenaries mode against the clock',
      ],
      ['أربع قصص طويلة من الرعب إلى الأكشن', 'العب مع شريك على نفس الشاشة', 'طور Mercenaries ضد الوقت'],
    ],
    gb: 16,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 418370,
    name: ['Resident Evil 7 Biohazard', 'ريزدنت إيفل 7'],
    line: ['A farmhouse, a strange family and no way out.', 'مزرعة وعائلة غريبة ولا طريق للخروج.'],
    about: [
      'Resident Evil 7 changed the series to a first-person view. Ethan Winters gets a message from his missing wife and follows it to a house in Louisiana where the Baker family lives.',
      'غيّرت ريزدنت إيفل 7 السلسلة إلى منظور الشخص الأول. يتلقى إيثان وينترز رسالة من زوجته المفقودة فيتبعها إلى منزل في لويزيانا تعيش فيه عائلة بيكر.',
    ],
    points: [
      [
        'Slow, close horror through your own eyes',
        'Hide, solve puzzles and save your bullets',
        'A new story: you can start the series here',
      ],
      ['رعب قريب وبطيء بعينيك أنت', 'اختبئ وحل الألغاز ووفّر رصاصك', 'قصة جديدة: يمكنك بدء السلسلة من هنا'],
    ],
    gb: 24,
    arabic: true,
    adults: true,
    editions: [131416],
    tags: [HORROR, SURVIVAL, ARABIC],
  },
  {
    id: 287290,
    name: ['Resident Evil Revelations 2', 'ريزدنت إيفل ريفيليشنز 2'],
    line: [
      'Claire Redfield and Barry Burton on a prison island.',
      'كلير ريدفيلد وباري بيرتون على جزيرة سجن.',
    ],
    about: [
      'Resident Evil Revelations 2 is told in episodes. Claire and Moira wake up in an old prison where someone tests their fear, and months later Barry comes to look for his daughter.',
      'تُحكى ريزدنت إيفل ريفيليشنز 2 على حلقات. تستيقظ كلير ومويرا في سجن قديم حيث يختبر شخص ما خوفهما، وبعد أشهر يأتي باري بحثًا عن ابنته.',
    ],
    points: [
      [
        'Two pairs of heroes with different skills',
        'Play the story with a partner on the same screen',
        'Raid Mode with hundreds of short missions',
      ],
      [
        'ثنائيان من الأبطال بمهارات مختلفة',
        'العب القصة مع شريك على نفس الشاشة',
        'طور Raid بمئات المهام القصيرة',
      ],
    ],
    gb: 23,
    adults: true,
    editions: [84647],
    tags: [HORROR, COOP],
  },
  {
    id: 1196590,
    name: ['Resident Evil Village', 'ريزدنت إيفل فيليج'],
    line: [
      'A snowy village, four monsters and a missing child.',
      'قرية مغطاة بالثلج وأربعة وحوش وطفلة مفقودة.',
    ],
    about: [
      'Resident Evil Village continues the story of Ethan Winters from Resident Evil 7. His daughter is taken, and he follows her to a village ruled by strange lords such as Lady Dimitrescu.',
      'تكمل ريزدنت إيفل فيليج قصة إيثان وينترز من ريزدنت إيفل 7. تُخطف ابنته فيتبعها إلى قرية يحكمها أسياد غريبون مثل الليدي ديميتريسكو.',
    ],
    points: [
      [
        'A castle, a factory and more, each with its own fear',
        'Buy and improve weapons from the Duke',
        'More action than Resident Evil 7',
      ],
      ['قلعة ومصنع وغيرهما، ولكل مكان خوفه', 'اشترِ الأسلحة وطوّرها من الدوق', 'أكشن أكثر من ريزدنت إيفل 7'],
    ],
    arabic: true,
    adults: true,
    editions: [1246744, 1246748],
    tags: [HORROR, SURVIVAL, ARABIC],
  },
  {
    id: 238320,
    name: ['Outlast', 'أوتلاست'],
    line: ['A camera, a dark asylum and no weapons.', 'كاميرا ومصحة مظلمة ولا أسلحة.'],
    about: [
      'Outlast is a first-person horror game by Red Barrels. Journalist Miles Upshur enters Mount Massive Asylum to uncover its secret, and all he can do against what lives there is run or hide.',
      'أوتلاست لعبة رعب من منظور الشخص الأول من Red Barrels. يدخل الصحفي مايلز أبشور مصحة ماونت ماسيف ليكشف سرها، وكل ما يستطيع فعله أمام من يعيش فيها هو الهرب أو الاختباء.',
    ],
    points: [
      [
        'No fighting: hide, run and stay quiet',
        'See in the dark with your camera, while its battery lasts',
        'Files and recordings that tell what happened',
      ],
      [
        'لا قتال: اختبئ واركض والتزم الصمت',
        'شاهد في الظلام بكاميرتك ما دامت بطاريتها تعمل',
        'ملفات وتسجيلات تحكي ما حدث',
      ],
    ],
    gb: 5,
    mac: true,
    tags: [HORROR],
  },
  {
    id: 414700,
    name: ['Outlast 2', 'أوتلاست 2'],
    line: [
      'Lost in the desert among a cult that waits for the end.',
      'تائه في الصحراء وسط طائفة تنتظر نهاية العالم.',
    ],
    about: [
      'Outlast 2 has new people and a new place in the world of the first game. Cameraman Blake Langermann looks for his wife after a crash, near a hidden town ruled by the preacher Sullivan Knoth.',
      'تقدم أوتلاست 2 شخصيات ومكانًا جديدًا في عالم الجزء الأول. يبحث المصور بليك لانجرمان عن زوجته بعد تحطم مروحيتهما، قرب بلدة مخفية يحكمها الواعظ سوليفان نوث.',
    ],
    points: [
      [
        'Larger outdoor areas to escape through',
        'A camera with night vision and a microphone',
        'Its own story: the first game is not needed',
      ],
      ['مناطق خارجية أوسع للهروب', 'كاميرا برؤية ليلية وميكروفون', 'قصة مستقلة: لا تحتاج إلى الجزء الأول'],
    ],
    gb: 30,
    tags: [HORROR],
  },
  {
    id: 1304930,
    name: ['The Outlast Trials', 'ذا أوتلاست ترايلز'],
    line: [
      'Outlast with friends: survive the experiments together.',
      'أوتلاست مع أصدقائك: انجوا من التجارب معًا.',
    ],
    about: [
      'The Outlast Trials takes place in the Cold War. The Murkoff company locks people in and puts them through cruel tests, and you face them alone or in a team of up to four.',
      'تدور ذا أوتلاست ترايلز في زمن الحرب الباردة. تحتجز شركة موركوف الناس وتخضعهم لاختبارات قاسية، وتواجهها وحدك أو ضمن فريق حتى أربعة لاعبين.',
    ],
    points: [
      [
        'Online co-op for up to four',
        'Tools and skills to unlock between trials',
        'Hide, distract and work as a team',
      ],
      [
        'لعب تعاوني أونلاين حتى أربعة',
        'أدوات ومهارات تفتحها بين الاختبارات',
        'اختبئ وشتّت الأعداء واعمل ضمن فريق',
      ],
    ],
    gb: 80,
    tags: [HORROR, COOP],
  },
  {
    id: 1693980,
    name: ['Dead Space', 'ديد سبيس ريميك'],
    line: [
      'The space horror classic, built again from nothing.',
      'كلاسيكية رعب الفضاء، مبنية من جديد بالكامل.',
    ],
    about: [
      'Dead Space is the 2023 remake of the first game. Engineer Isaac Clarke comes to repair the mining ship Ishimura and finds its crew killed and turned into monsters.',
      'ديد سبيس هي نسخة 2023 المعادة من الجزء الأول. يأتي المهندس إيزاك كلارك لإصلاح سفينة التعدين إيشيمورا فيجد طاقمها قد قُتل وتحوّل إلى وحوش.',
    ],
    points: [
      [
        "Cut off the monsters' limbs with mining tools",
        'The whole ship is connected, with no loading',
        'New graphics, sound and side missions',
      ],
      [
        'اقطع أطراف الوحوش بأدوات التعدين',
        'السفينة كلها متصلة دون شاشات تحميل',
        'رسومات وصوت ومهام جانبية جديدة',
      ],
    ],
    gb: 50,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 17470,
    name: ['Dead Space (2008)', 'ديد سبيس 2008'],
    line: ['The original trip to the dead ship Ishimura.', 'الرحلة الأصلية إلى السفينة الميتة إيشيمورا.'],
    about: [
      'This is the first Dead Space from 2008. Isaac Clarke is an engineer, not a soldier, but on a silent ship full of monsters he is the last hope of the crew still alive.',
      'هذا هو جزء ديد سبيس الأول من 2008. إيزاك كلارك مهندس وليس جنديًا، لكنه على سفينة صامتة مليئة بالوحوش آخر أمل لمن بقي حيًا.',
    ],
    points: [
      ['Aim at limbs, not heads', 'Rooms without gravity or air', 'Runs on older computers'],
      ['صوّب على الأطراف لا الرؤوس', 'غرف بلا جاذبية أو هواء', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 8,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 47780,
    name: ['Dead Space 2', 'ديد سبيس 2'],
    line: ['Isaac wakes up, and it starts all over again.', 'إيزاك يستيقظ، ويبدأ كل شيء من جديد.'],
    about: [
      'Dead Space 2 takes place three years later on the Sprawl, a city in space. Isaac Clarke wakes from a coma during a new attack, while his own mind turns against him.',
      'تدور ديد سبيس 2 بعد ثلاث سنوات في سبرول، مدينة في الفضاء. يستيقظ إيزاك كلارك من غيبوبة أثناء هجوم جديد، بينما ينقلب عقله عليه.',
    ],
    points: [
      [
        'Faster than the first game, with more weapons',
        'Homes, schools and shops full of danger',
        'Fly freely where there is no gravity',
      ],
      ['أسرع من الجزء الأول وبأسلحة أكثر', 'منازل ومدارس ومتاجر مليئة بالخطر', 'طر بحرية حيث لا توجد جاذبية'],
    ],
    gb: 10,
    adults: true,
    tags: [HORROR],
  },
  {
    id: 1238060,
    name: ['Dead Space 3', 'ديد سبيس 3'],
    line: ['To a frozen planet, to end it at the source.', 'إلى كوكب متجمد لإنهاء الأمر من مصدره.'],
    about: [
      'Dead Space 3 follows Isaac Clarke and Sergeant John Carver to Tau Volantis, an icy planet where the outbreak may have begun. It has more action, and a friend can join online.',
      'تتبع ديد سبيس 3 إيزاك كلارك والرقيب جون كارفر إلى تاو فولانتيس، كوكب جليدي ربما بدأت منه العدوى. فيها أكشن أكثر، ويمكن لصديق أن ينضم أونلاين.',
    ],
    points: [
      [
        'The full story in two-player online co-op',
        'Build your own weapons from parts',
        'Snowstorms, old ships and dark tunnels',
      ],
      [
        'القصة كاملة لعبًا تعاونيًا أونلاين للاعبين اثنين',
        'ابنِ أسلحتك من القطع',
        'عواصف ثلجية وسفن قديمة وأنفاق مظلمة',
      ],
    ],
    gb: 10,
    adults: true,
    account: 'EA',
    tags: [COOP],
  },
  {
    id: 424840,
    name: ['Little Nightmares', 'ليتل نايتميرز'],
    line: ['A small child in a huge, hungry ship.', 'طفلة صغيرة في سفينة ضخمة جائعة.'],
    about: [
      'Little Nightmares is a dark puzzle adventure. Six, a small girl in a yellow raincoat, tries to leave the Maw, a ship full of giant and twisted grown-ups.',
      'ليتل نايتميرز مغامرة ألغاز مظلمة. تحاول سيكس، فتاة صغيرة بمعطف أصفر، الخروج من «ذا ماو»، سفينة مليئة بكبار ضخام مشوّهين.',
    ],
    points: [
      [
        'Sneak, climb and hide in giant rooms',
        'A story told without words',
        'Short and full of strange scenes',
      ],
      ['تسلّل وتسلّق واختبئ في غرف عملاقة', 'قصة تُحكى دون كلام', 'قصيرة ومليئة بالمشاهد الغريبة'],
    ],
    gb: 10,
    tags: [HORROR],
  },
  {
    id: 860510,
    name: ['Little Nightmares II', 'ليتل نايتميرز 2'],
    line: ['Mono and Six against a world bent by television.', 'مونو وسيكس ضد عالم شوّهه التلفاز.'],
    about: [
      'Little Nightmares II follows Mono, a boy with a paper bag on his head. With Six as his guide he travels to the Signal Tower to stop the broadcast that spreads evil.',
      'تتبع ليتل نايتميرز 2 مونو، ولدًا يضع كيسًا ورقيًا على رأسه. مع سيكس دليلته يسافر إلى برج الإشارة لإيقاف البث الذي ينشر الشر.',
    ],
    points: [
      [
        'A computer-controlled partner who helps you',
        'A school, a hospital and other scary places',
        'Pick up objects to defend yourself',
      ],
      ['رفيقة يحركها الكمبيوتر تساعدك', 'مدرسة ومستشفى وأماكن مخيفة أخرى', 'التقط الأشياء للدفاع عن نفسك'],
    ],
    arabic: true,
    tags: [HORROR, ARABIC],
  },
  {
    id: 1392860,
    name: ['Little Nightmares III', 'ليتل نايتميرز 3'],
    line: ['Two friends look for a way out of the Nowhere.', 'صديقان يبحثان عن مخرج من اللا مكان.'],
    about: [
      'Little Nightmares III has new heroes, Low and Alone. They cross the lands of the Spiral together, and this time you can play with a friend online or with a computer partner.',
      'تقدم ليتل نايتميرز 3 بطلين جديدين هما لو وألون. يعبران أراضي سبايرال معًا، وهذه المرة يمكنك اللعب مع صديق أونلاين أو مع رفيق يحركه الكمبيوتر.',
    ],
    points: [
      [
        'Two-player online co-op',
        'A bow and a wrench, each for its own puzzles',
        'A desert city, a factory and a dark carnival',
      ],
      [
        'لعب تعاوني أونلاين للاعبين اثنين',
        'قوس ومفتاح ربط، ولكل منهما ألغازه',
        'مدينة صحراوية ومصنع وكرنفال مظلم',
      ],
    ],
    arabic: true,
    tags: [HORROR, COOP, ARABIC],
  },
  {
    id: 319510,
    name: ["Five Nights at Freddy's", 'فايف نايتس آت فريديز 1'],
    line: ['Watch the cameras until six in the morning.', 'راقب الكاميرات حتى السادسة صباحًا.'],
    about: [
      "In Five Nights at Freddy's you are the night guard of a pizza restaurant. Its singing robots walk around at night, and all you have is cameras, two doors and a little power.",
      'في فايف نايتس آت فريديز أنت الحارس الليلي لمطعم بيتزا. تتجول دماه الآلية ليلًا، وكل ما لديك كاميرات وبابان وقليل من الكهرباء.',
    ],
    points: [
      [
        'Easy to learn, very hard to stay calm',
        'Each night is harder than the last',
        'Runs on almost any computer',
      ],
      ['سهلة التعلّم وصعب أن تبقى هادئًا', 'كل ليلة أصعب من سابقتها', 'تعمل على أي جهاز تقريبًا'],
    ],
    tags: [HORROR],
  },
  {
    id: 332800,
    name: ["Five Nights at Freddy's 2", 'فايف نايتس آت فريديز 2'],
    line: [
      'New robots, no doors, and only a mask to hide behind.',
      'دمى آلية جديدة ولا أبواب، وقناع فقط تختبئ خلفه.',
    ],
    about: [
      "Five Nights at Freddy's 2 has more robots than the first game, and your office has no doors. You wind a music box, watch the vents and put on a Freddy mask in time.",
      'في فايف نايتس آت فريديز 2 دمى أكثر من الجزء الأول، ومكتبك بلا أبواب. تلف صندوق الموسيقى وتراقب الفتحات وترتدي قناع فريدي في الوقت المناسب.',
    ],
    points: [
      [
        'Old and new characters together',
        'Small hidden games that tell the story',
        'Runs on almost any computer',
      ],
      ['شخصيات قديمة وجديدة معًا', 'ألعاب صغيرة مخفية تحكي القصة', 'تعمل على أي جهاز تقريبًا'],
    ],
    tags: [HORROR],
  },
  {
    id: 388090,
    name: ["Five Nights at Freddy's 4", 'فايف نايتس آت فريديز 4'],
    line: ['This time they are in your bedroom.', 'هذه المرة هم في غرفة نومك.'],
    about: [
      "In Five Nights at Freddy's 4 you are a child at home at night. There are no cameras: you listen at the doors and look at the bed and the closet with a flashlight.",
      'في فايف نايتس آت فريديز 4 أنت طفل في منزله ليلًا. لا كاميرات: تستمع عند الأبواب وتنظر إلى السرير والخزانة بمصباح.',
    ],
    points: [
      [
        'Play with headphones: you must hear them breathe',
        'The scariest look of the characters',
        'Runs on almost any computer',
      ],
      ['العب بسماعات: يجب أن تسمع أنفاسهم', 'أكثر أشكال الشخصيات رعبًا', 'تعمل على أي جهاز تقريبًا'],
    ],
    tags: [HORROR],
  },
  {
    id: 732690,
    name: ["FIVE NIGHTS AT FREDDY'S: HELP WANTED", 'فايف نايتس آت فريديز: هيلب وانتد'],
    line: ['Forty small games of fear, with or without VR.', 'أربعون لعبة رعب صغيرة، بنظارة VR أو بدونها.'],
    about: [
      'Help Wanted puts the nights of the first games and new short games into one collection. You repair the robots, crawl through vents and survive the night in a 3D world.',
      'تجمع هيلب وانتد ليالي الأجزاء الأولى وألعابًا قصيرة جديدة. تصلح الدمى الآلية وتزحف في الفتحات وتنجو من الليل في عالم ثلاثي الأبعاد.',
    ],
    points: [
      [
        'A VR headset is not needed',
        'Scenes from the older games made again',
        'Prizes and secrets to collect',
      ],
      ['لا تحتاج إلى نظارة VR', 'مشاهد من الأجزاء القديمة معادة', 'جوائز وأسرار تجمعها'],
    ],
    gb: 11,
    tags: [HORROR],
  },
  {
    id: 2287520,
    name: ["Five Nights at Freddy's: Help Wanted 2", 'فايف نايتس آت فريديز: هيلب وانتد 2'],
    line: ["A new job at Freddy's, with all its dangers.", 'وظيفة جديدة لدى فريدي بكل مخاطرها.'],
    about: [
      'In Help Wanted 2 you are a new worker at Fazbear. You serve food, repair robots, run the ticket desk and try to stay alive in dozens of short games.',
      'في هيلب وانتد 2 أنت موظف جديد لدى فازبير. تقدم الطعام وتصلح الدمى وتدير شباك التذاكر وتحاول البقاء حيًا في عشرات الألعاب القصيرة.',
    ],
    points: [
      [
        'Many different jobs and scares',
        'Six areas to play through',
        'Check the Steam page for VR needs before buying',
      ],
      ['وظائف ومخاوف كثيرة ومختلفة', 'ست مناطق للعب', 'راجع صفحة ستيم لمعرفة متطلبات VR قبل الشراء'],
    ],
    gb: 8,
    tags: [HORROR],
  },
  {
    id: 2638370,
    name: ["Five Nights at Freddy's: Into the Pit", 'فايف نايتس آت فريديز: إنتو ذا بيت'],
    line: ['Jump into the ball pit and land in 1985.', 'اقفز في حوض الكرات لتصل إلى 1985.'],
    about: [
      "Into the Pit is a side-view pixel adventure based on a Five Nights at Freddy's book. Oswald finds a way to the past in an old ball pit, and something comes back with him.",
      'إنتو ذا بيت مغامرة بكسل جانبية مبنية على كتاب من السلسلة. يجد أوزوالد طريقًا إلى الماضي في حوض كرات قديم، ويعود معه شيء ما.',
    ],
    points: [
      ['Move between two times to solve puzzles', 'Hide and run from the yellow rabbit', 'Several endings'],
      ['انتقل بين زمنين لحل الألغاز', 'اختبئ واهرب من الأرنب الأصفر', 'نهايات متعددة'],
    ],
    gb: 3,
    tags: [HORROR],
  },
  {
    id: 2215390,
    name: ["Five Nights at Freddy's: Secret of the Mimic", 'فايف نايتس آت فريديز: سيكرت أوف ذا ميميك'],
    line: ['It can look like anything in the workshop.', 'يمكنه أن يبدو مثل أي شيء في الورشة.'],
    about: [
      'Secret of the Mimic goes back to 1979. You enter the empty workshop of an inventor to bring back his work, but his machine, the Mimic, can wear any costume it finds.',
      'تعود سيكرت أوف ذا ميميك إلى 1979. تدخل ورشة مخترع مهجورة لاستعادة عمله، لكن آلته «ميميك» تستطيع ارتداء أي زي تجده.',
    ],
    points: [
      [
        'Walk freely, solve puzzles and hide',
        'An enemy that changes its shape',
        'A story from before the pizza restaurants',
      ],
      ['تجوّل بحرية وحل الألغاز واختبئ', 'عدو يغيّر شكله', 'قصة من قبل مطاعم البيتزا'],
    ],
    gb: 20,
    tags: [HORROR],
  },
  {
    id: 747660,
    name: ["Five Nights at Freddy's: Security Breach", 'فايف نايتس آت فريديز: سيكيوريتي بريتش'],
    line: [
      'Locked in a giant pizza mall, with Freddy on your side.',
      'محبوس في مول بيتزا عملاق، وفريدي في صفك.',
    ],
    about: [
      'In Security Breach the boy Gregory is trapped in the Mega Pizzaplex for one night. Freddy helps him, while the other robots and a guard look for him everywhere.',
      'في سيكيوريتي بريتش يُحبس الطفل غريغوري في الميجا بيتزابلكس لليلة. يساعده فريدي بينما تبحث عنه الدمى الأخرى وحارسة في كل مكان.',
    ],
    points: [
      ['Hide inside Freddy himself', 'A big colourful building to explore', 'Different endings'],
      ['اختبئ داخل فريدي نفسه', 'مبنى كبير ملوّن للاستكشاف', 'نهايات مختلفة'],
    ],
    gb: 80,
    tags: [HORROR],
  },
  {
    id: 2124490,
    name: ['SILENT HILL 2', 'سايلنت هيل 2 ريميك'],
    line: ['A letter from a wife who is already dead.', 'رسالة من زوجة ماتت بالفعل.'],
    about: [
      'SILENT HILL 2 is a complete remake of the 2001 classic. James Sunderland receives a letter from his late wife and goes to a town covered in fog, where the monsters know his guilt.',
      'سايلنت هيل 2 إعادة صنع كاملة لكلاسيكية 2001. يتلقى جيمس سندرلاند رسالة من زوجته الراحلة فيذهب إلى بلدة يغطيها الضباب، تعرف وحوشها ذنبه.',
    ],
    points: [
      ['Fear that comes from the mind', 'Closer camera and new combat', 'Several endings'],
      ['رعب يأتي من النفس', 'كاميرا أقرب وقتال جديد', 'نهايات متعددة'],
    ],
    gb: 50,
    adults: true,
    editions: [921851, 921852],
    tags: [HORROR, STORY],
  },
  {
    id: 2947440,
    name: ['SILENT HILL f', 'سايلنت هيل f'],
    line: ['Flowers, fog and fear in 1960s Japan.', 'زهور وضباب ورعب في يابان الستينيات.'],
    about: [
      "SILENT HILL f is a new story in a Japanese village. Hinako's home disappears in fog and red flowers, and she must fight what lives in it and choose what she wants.",
      'سايلنت هيل f قصة جديدة في قرية يابانية. يختفي موطن هيناكو في الضباب والزهور الحمراء، وعليها قتال ما يعيش فيه واختيار ما تريده.',
    ],
    points: [
      ['Close fights without guns', 'Puzzles and several endings', 'No other Silent Hill game is needed'],
      ['قتال قريب بلا أسلحة نارية', 'ألغاز ونهايات متعددة', 'لا تحتاج إلى أي جزء آخر'],
    ],
    gb: 50,
    adults: true,
    editions: [1049570, 1210492],
    tags: [HORROR, STORY],
  },
  {
    id: 268050,
    name: ['The Evil Within', 'ذي إيفل وِذين 1'],
    line: ["A detective inside someone else's nightmare.", 'محقق داخل كابوس شخص آخر.'],
    about: [
      'The Evil Within was made by Shinji Mikami, the creator of Resident Evil. Detective Sebastian Castellanos goes to a crime scene at a hospital and wakes up in a world that keeps changing.',
      'صنع ذي إيفل وِذين شينجي ميكامي، مبتكر ريزدنت إيفل. يذهب المحقق سيباستيان كاستيانوس إلى مسرح جريمة في مستشفى ويستيقظ في عالم يتغير باستمرار.',
    ],
    points: [
      [
        'Little ammunition and terrible enemies',
        'Burn the fallen so that they stay down',
        'Traps that you can use yourself',
      ],
      ['ذخيرة قليلة وأعداء مرعبون', 'أحرق من يسقط حتى لا ينهض', 'فخاخ يمكنك استخدامها أنت'],
    ],
    gb: 50,
    adults: true,
    editions: [53808, 65812],
    tags: [HORROR, STORY, SURVIVAL],
  },
  {
    id: 601430,
    name: ['The Evil Within 2', 'ذي إيفل وِذين 2'],
    line: ['Go back into the nightmare to save your daughter.', 'عد إلى الكابوس لتنقذ ابنتك.'],
    about: [
      'In The Evil Within 2 Sebastian learns that his daughter Lily is alive, but trapped in the machine called STEM. He enters a town built from minds, which is falling apart.',
      'في ذي إيفل وِذين 2 يعرف سيباستيان أن ابنته ليلي حية لكنها محبوسة في آلة اسمها STEM. فيدخل بلدة مصنوعة من العقول وهي تنهار.',
    ],
    points: [
      [
        'Open areas to search for supplies',
        'Sneak, shoot or set traps',
        'A more personal story than the first',
      ],
      ['مناطق مفتوحة للبحث عن المؤن', 'تسلّل أو صوّب أو انصب الفخاخ', 'قصة أقرب إلى القلب من الجزء الأول'],
    ],
    gb: 40,
    adults: true,
    tags: [HORROR, STORY, SURVIVAL],
  },
  {
    id: 57300,
    name: ['Amnesia: The Dark Descent', 'أمنيجا: ذا دارك ديسنت'],
    line: ['You cannot fight it. Do not even look at it.', 'لا يمكنك قتاله. لا تنظر إليه حتى.'],
    about: [
      'Amnesia: The Dark Descent is a horror classic. Daniel wakes up in a castle without his memory and finds a note from himself, and something follows him in the dark.',
      'أمنيجا: ذا دارك ديسنت من كلاسيكيات الرعب. يستيقظ دانيال في قلعة بلا ذاكرة ويجد رسالة من نفسه، وشيء ما يتبعه في الظلام.',
    ],
    points: [
      [
        'The dark makes you lose your mind',
        'Open doors and drawers with your own hand',
        'Runs on older computers',
      ],
      ['الظلام يُفقدك عقلك', 'افتح الأبواب والأدراج بيدك', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 3,
    mac: true,
    tags: [HORROR, STORY],
  },
  {
    id: 999220,
    name: ['Amnesia: Rebirth', 'أمنيجا: ريبيرث'],
    line: [
      'Alone in the Algerian desert, with a past to remember.',
      'وحيدة في صحراء الجزائر وماضٍ عليها تذكره.',
    ],
    about: [
      'In Amnesia: Rebirth Tasi Trianon survives a plane crash in the desert in 1937. She follows her own steps to find the others and must control her fear.',
      'في أمنيجا: ريبيرث تنجو تاسي تريانون من تحطم طائرة في الصحراء عام 1937. تتبع خطواتها السابقة لتجد الآخرين وعليها أن تسيطر على خوفها.',
    ],
    points: [
      [
        'Puzzles, caves and old ruins',
        'Adventure Mode for less fear',
        'A new story: no other part is needed',
      ],
      ['ألغاز وكهوف وآثار قديمة', 'طور مغامرة برعب أقل', 'قصة جديدة: لا تحتاج إلى أي جزء آخر'],
    ],
    gb: 35,
    tags: [HORROR, STORY],
  },
  {
    id: 1944430,
    name: ['Amnesia: The Bunker', 'أمنيجا: ذا بنكر'],
    line: ['One bunker, one monster and a generator that runs out.', 'ملجأ ووحش ومولّد يوشك على التوقف.'],
    about: [
      'Amnesia: The Bunker takes place in the First World War. A French soldier is locked in a bunker with a creature, and he must keep the lights on while he looks for a way out.',
      'تدور أمنيجا: ذا بنكر في الحرب العالمية الأولى. جندي فرنسي محبوس في ملجأ مع مخلوق، وعليه إبقاء الأنوار مضاءة بينما يبحث عن مخرج.',
    ],
    points: [
      [
        'The monster hears every noise you make',
        'Things change place in each new game',
        'More than one way past each problem',
      ],
      ['الوحش يسمع كل صوت تصدره', 'الأشياء تغيّر مكانها في كل لعبة جديدة', 'أكثر من طريقة لكل مشكلة'],
    ],
    gb: 35,
    tags: [HORROR, SURVIVAL],
  },
  {
    id: 622650,
    name: ['Bendy and the Ink Machine', 'بيندي آند ذا إنك ماشين'],
    line: ['An old cartoon studio where the drawings are alive.', 'استوديو كرتون قديم رسوماته حية.'],
    about: [
      'In Bendy and the Ink Machine Henry returns to the studio where he once drew cartoons. The machine in the basement is running, and Bendy is not as sweet as he was.',
      'في بيندي آند ذا إنك ماشين يعود هنري إلى الاستوديو الذي رسم فيه الكرتون قديمًا. الآلة في القبو تعمل، وبيندي لم يعد لطيفًا كما كان.',
    ],
    points: [
      ['A world in ink and yellow paper', 'Puzzles, simple fights and hiding', 'Five chapters'],
      ['عالم من الحبر والورق الأصفر', 'ألغاز وقتال بسيط واختباء', 'خمسة فصول'],
    ],
    gb: 2,
    tags: [HORROR, STORY],
  },
  {
    id: 1063660,
    name: ['Bendy and the Dark Revival', 'بيندي آند ذا دارك ريفايفل'],
    line: ['Fall into the ink world and find a way home.', 'اسقط في عالم الحبر وابحث عن طريق العودة.'],
    about: [
      "Bendy and the Dark Revival continues with Audrey, an artist who is pulled into the old studio's ink world. It is larger than the first game and hides more.",
      'تكمل بيندي آند ذا دارك ريفايفل القصة مع أودري، رسامة تُسحب إلى عالم الحبر في الاستوديو القديم. وهي أكبر من الجزء الأول وتخفي أسرارًا أكثر.',
    ],
    points: [
      [
        'New powers and silent attacks',
        'The Ink Demon can come at any moment',
        'Tapes and notes that explain the story',
      ],
      ['قدرات جديدة وهجمات صامتة', 'شيطان الحبر قد يأتي في أي لحظة', 'تسجيلات وملاحظات تشرح القصة'],
    ],
    gb: 15,
    tags: [HORROR, STORY],
  },
  {
    id: 521890,
    name: ['Hello Neighbor', 'هالو نيبور 1'],
    line: ['What is your neighbour hiding in the basement?', 'ماذا يخفي جارك في القبو؟'],
    about: [
      'In Hello Neighbor you sneak into the house of a strange neighbour to open his basement. He learns from you: use the same window twice and you may find a trap there.',
      'في هالو نيبور تتسلل إلى منزل جار غريب لتفتح قبوه. وهو يتعلم منك: استخدم النافذة نفسها مرتين وقد تجد فخًا هناك.',
    ],
    points: [
      [
        'A neighbour who remembers your tricks',
        'Strange puzzles in a house that grows',
        'Fear without blood',
      ],
      ['جار يتذكر حيلك', 'ألغاز غريبة في منزل يكبر', 'رعب بلا دماء'],
    ],
    gb: 5,
    arabic: true,
    tags: [HORROR, ARABIC],
  },
  {
    id: 1321680,
    name: ['Hello Neighbor 2', 'هالو نيبور 2'],
    line: ['Several neighbours now, and each has a secret.', 'عدة جيران الآن، ولكل منهم سر.'],
    about: [
      'Hello Neighbor 2 opens the whole town of Raven Brooks. You are Quentin, a journalist who looks for missing people by searching the houses of those who live there.',
      'تفتح هالو نيبور 2 بلدة رافن بروكس كلها. أنت كوينتن، صحفي يبحث عن المفقودين بتفتيش منازل السكان.',
    ],
    points: [
      ['Move freely through the town', 'Neighbours with their own habits', 'Find keys, tools and clues'],
      ['تحرك بحرية في البلدة', 'جيران لكل منهم عاداته', 'اعثر على مفاتيح وأدوات وأدلة'],
    ],
    gb: 20,
    tags: [HORROR, OPEN],
  },
];
