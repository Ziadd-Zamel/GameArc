import { FAMOUS_GAMES } from './famous-games';
import { MORE_GAMES } from './games';
import type { ReadyGame } from './steam-games.texts';

const COOP = { labelEn: 'Co-op', labelAr: 'لعب تعاوني' };
const ONLINE = { labelEn: 'Online', labelAr: 'أونلاين' };
const STORY = { labelEn: 'Story', labelAr: 'قصة' };
const ARABIC = { labelEn: 'Arabic text', labelAr: 'يدعم العربية' };

/**
 * Games whose page is written and checked against their Steam page (modes, languages, accounts, disk space). They can
 * be added on any environment with one click; prices and pictures always come live.
 */
export const READY_GAMES: ReadyGame[] = [
  {
    appId: 1086940,
    nameEn: "Baldur's Gate 3",
    nameAr: 'بالدورز جيت 3',
    descriptionEn:
      'A deep role-playing adventure in the world of Dungeons & Dragons, alone or with friends. Sent as a gift to your Steam account.',
    descriptionAr:
      'مغامرة تقمص أدوار عميقة في عالم Dungeons & Dragons، وحدك أو مع أصدقائك. تصلك هدية على حساب Steam.',
    contentEn: `Baldur's Gate 3 is a role-playing game by Larian Studios. You wake up with a mind flayer's parasite in your head, gather a party and look for a cure, while every choice you make changes what happens next.

What you get in the game:
• Turn-based battles where the ground, height and objects around you matter
• Companions with their own stories, who react to your decisions
• Your own hero: choose the race, class and abilities
• The whole story alone, or online co-op with friends

Good to know: the game is for Windows and Mac and needs about 150 GB of free space. It is rated for adults. It has no Arabic text.`,
    contentAr: `بالدورز جيت 3 لعبة تقمص أدوار من استوديو Larian. تستيقظ وفي رأسك طفيلي غريب، فتجمع فريقك وتبحث عن علاج، وكل قرار تتخذه يغيّر ما يحدث بعده.

ماذا ستجد في اللعبة:
• معارك بالأدوار تستفيد فيها من الأرض والارتفاعات وكل ما حولك
• رفاق لكل منهم قصته، ويتأثرون بقراراتك
• بطل تصنعه بنفسك: اختر العرق والفئة والقدرات
• القصة كاملة وحدك أو أونلاين مع أصدقائك

معلومات مهمة: اللعبة لأجهزة Windows وMac وتحتاج إلى نحو 150 جيجابايت. تصنيفها للكبار، ولا تدعم اللغة العربية.`,
    tags: [STORY, COOP],
  },
  {
    appId: 1091500,
    nameEn: 'Cyberpunk 2077',
    nameAr: 'سايبربانك 2077',
    descriptionEn:
      'Live as a mercenary in Night City, an open world of the future. Sent as a gift to your Steam account.',
    descriptionAr: 'عِش حياة مرتزق في نايت سيتي، عالم مفتوح من المستقبل. تصلك هدية على حساب Steam.',
    contentEn: `Cyberpunk 2077 is an open-world role-playing game by CD PROJEKT RED. You play V, a mercenary in Night City who carries the mind of a dead rock star, Johnny Silverhand, in their head.

What you get in the game:
• A big city full of districts, gangs and side jobs
• Your own way to play: guns, blades, stealth or hacking
• Cyberware that gives your body new abilities
• A story with several endings that follow your choices

Good to know: it is a single-player game for Windows and Mac, needs about 70 GB of free space and supports Arabic text. It is rated for adults. The Phantom Liberty expansion is sold separately on Steam.`,
    contentAr: `سايبربانك 2077 لعبة تقمص أدوار في عالم مفتوح من CD PROJEKT RED. تلعب بشخصية V، مرتزق في نايت سيتي يحمل في رأسه عقل نجم الروك الراحل جوني سيلفرهاند.

ماذا ستجد في اللعبة:
• مدينة ضخمة مليئة بالأحياء والعصابات والمهام الجانبية
• أسلوب لعب تختاره: أسلحة أو سيوف أو تخفٍّ أو اختراق
• زرعات إلكترونية تمنح جسمك قدرات جديدة
• قصة لها أكثر من نهاية حسب قراراتك

معلومات مهمة: اللعبة فردية لأجهزة Windows وMac، تحتاج إلى نحو 70 جيجابايت وتدعم النصوص العربية. تصنيفها للكبار. توسعة Phantom Liberty تُباع منفصلة على Steam.`,
    tags: [STORY, ARABIC],
  },
  {
    appId: 1971870,
    nameEn: 'Mortal Kombat 1',
    nameAr: 'مورتال كومبات 1',
    descriptionEn:
      'The famous fighting series starts again with a new universe. Sent as a gift to your Steam account.',
    descriptionAr: 'سلسلة القتال الشهيرة تبدأ من جديد في عالم مختلف. تصلك هدية على حساب Steam.',
    contentEn: `Mortal Kombat 1 is a fighting game by NetherRealm Studios. Liu Kang, now the God of Fire, has built a new universe, and the fighters you know return with new stories.

What you get in the game:
• A full cinematic story to play alone
• Kameo Fighters: a second fighter who helps you in the match
• Fights against a friend on the same device or online
• Fatalities, as the series is known for

Good to know: the game is for Windows, needs about 140 GB of free space and supports Arabic text. It is very violent and rated for adults.`,
    contentAr: `مورتال كومبات 1 لعبة قتال من NetherRealm Studios. صنع ليو كانغ، إله النار، عالمًا جديدًا، وعاد المقاتلون الذين تعرفهم بقصص مختلفة.

ماذا ستجد في اللعبة:
• قصة سينمائية كاملة تلعبها وحدك
• مقاتلو كاميو: مقاتل ثانٍ يساعدك أثناء النزال
• مواجهات ضد صديقك على نفس الجهاز أو أونلاين
• ضربات Fatality التي اشتهرت بها السلسلة

معلومات مهمة: اللعبة لأجهزة Windows، تحتاج إلى نحو 140 جيجابايت وتدعم النصوص العربية. محتواها عنيف جدًا وتصنيفها للكبار.`,
    tags: [ONLINE, ARABIC],
  },
  {
    appId: 1426210,
    nameEn: 'It Takes Two',
    nameAr: 'إت تيكس تو',
    descriptionEn:
      'A co-op adventure made only for two players, on one screen or online. Sent as a gift to your Steam account.',
    descriptionAr:
      'مغامرة تعاونية صُممت للاعبين اثنين فقط، على شاشة واحدة أو أونلاين. تصلك هدية على حساب Steam.',
    contentEn: `It Takes Two is a co-op adventure by Hazelight Studios. Cody and May are a couple about to separate when a spell turns them into dolls, and they have to work together to get back.

What you get in the game:
• A game that is always played by two: there is no single-player mode
• New abilities in every level, different for each player
• Split screen on one device, or online with a friend
• A story that is funny and touching

Good to know: with Friend's Pass, one of you buys the game and the other can join online for free. The game is for Windows and needs about 50 GB of free space. It has no Arabic text.`,
    contentAr: `إت تيكس تو مغامرة تعاونية من Hazelight Studios. كودي وماي زوجان على وشك الانفصال، فتحوّلهما تعويذة إلى دميتين، ولا بد أن يتعاونا ليعودا كما كانا.

ماذا ستجد في اللعبة:
• لعبة للاعبين اثنين دائمًا: لا يوجد طور فردي
• قدرات جديدة في كل مرحلة، مختلفة لكل لاعب
• شاشة مقسومة على جهاز واحد، أو أونلاين مع صديق
• قصة مضحكة ومؤثرة

معلومات مهمة: مع Friend's Pass يشتري أحدكما اللعبة ويدخل الآخر معه أونلاين مجانًا. اللعبة لأجهزة Windows وتحتاج إلى نحو 50 جيجابايت، ولا تدعم اللغة العربية.`,
    tags: [COOP, { labelEn: '2 players', labelAr: 'لاعبان' }],
    account: {
      en: 'Online play needs a free EA account, which you link to Steam.',
      ar: 'اللعب أونلاين يحتاج إلى حساب EA مجاني تربطه بحساب Steam.',
    },
  },
  {
    appId: 1551360,
    nameEn: 'Forza Horizon 5',
    nameAr: 'فورزا هورايزن 5',
    descriptionEn: 'Race hundreds of cars across an open-world Mexico. Sent as a gift to your Steam account.',
    descriptionAr: 'سابق بمئات السيارات في عالم مفتوح بالمكسيك. تصلك هدية على حساب Steam.',
    contentEn: `Forza Horizon 5 is an open-world racing game by Playground Games. The Horizon Festival moves to Mexico, with deserts, jungles, cities and a volcano to drive through.

What you get in the game:
• Hundreds of real cars to collect, tune and paint
• Road, dirt and street races, or free driving
• Weather and seasons that change how the car handles
• Play alone, or online with and against others

Good to know: the Deluxe and Premium editions add extra cars and content; compare them on the game's Steam page. The game is for Windows and needs about 110 GB of free space. It has no Arabic text.`,
    contentAr: `فورزا هورايزن 5 لعبة سباقات في عالم مفتوح من Playground Games. ينتقل مهرجان هورايزن إلى المكسيك، بين الصحاري والغابات والمدن وحتى بركان.

ماذا ستجد في اللعبة:
• مئات السيارات الحقيقية لتجمعها وتعدّلها وتلوّنها
• سباقات على الطرق والتراب وفي الشوارع، أو قيادة حرة
• طقس وفصول تغيّر إحساسك بالسيارة
• لعب فردي، أو أونلاين مع الآخرين وضدهم

معلومات مهمة: تضيف نسختا ديلوكس وبريميوم سيارات ومحتوى إضافيًا، قارن بينهما في صفحة اللعبة على Steam. اللعبة لأجهزة Windows وتحتاج إلى نحو 110 جيجابايت، ولا تدعم اللغة العربية.`,
    tags: [{ labelEn: 'Racing', labelAr: 'سباقات' }, ONLINE],
    account: {
      en: 'The game asks for a free Xbox (Microsoft) account, which you link to Steam.',
      ar: 'تطلب اللعبة حساب Xbox (مايكروسوفت) مجانيًا تربطه بحساب Steam.',
    },
  },
  {
    appId: 1144200,
    nameEn: 'Ready or Not',
    nameAr: 'ريدي أور نوت',
    descriptionEn:
      'Lead a SWAT team in tense, realistic missions, alone or in co-op. Sent as a gift to your Steam account.',
    descriptionAr: 'قُد فريق SWAT في مهمات واقعية ومتوترة، وحدك أو مع أصدقائك. تصلك هدية على حساب Steam.',
    contentEn: `Ready or Not is a tactical first-person shooter by VOID Interactive. You lead a police SWAT team into dangerous situations where one wrong move ends the mission.

What you get in the game:
• Missions that reward planning: check doors, give orders, save hostages
• Suspects who may surrender, hide or fight
• Weapons and equipment you choose before each mission
• Play alone with a computer-controlled team, or online co-op with friends

Good to know: the game is for Windows and needs about 60 GB of free space. It has violent and disturbing scenes and is for adults. It has no Arabic text.`,
    contentAr: `ريدي أور نوت لعبة تصويب تكتيكية من منظور الشخص الأول من VOID Interactive. تقود فريق SWAT التابع للشرطة في مواقف خطيرة، وخطأ واحد قد ينهي المهمة.

ماذا ستجد في اللعبة:
• مهمات تكافئ التخطيط: افحص الأبواب، أعطِ الأوامر، أنقذ الرهائن
• مشتبه بهم قد يستسلمون أو يختبئون أو يقاتلون
• أسلحة ومعدات تختارها قبل كل مهمة
• لعب فردي مع فريق يتحكم فيه الكمبيوتر، أو تعاوني أونلاين مع أصدقائك

معلومات مهمة: اللعبة لأجهزة Windows وتحتاج إلى نحو 60 جيجابايت. فيها مشاهد عنيفة ومزعجة وهي للكبار، ولا تدعم اللغة العربية.`,
    tags: [{ labelEn: 'Tactical', labelAr: 'تكتيك' }, COOP],
  },
  {
    appId: 2406770,
    nameEn: 'Bodycam',
    nameAr: 'بودي كام',
    descriptionEn:
      'An online shooter that looks like real body-camera footage. Sent as a gift to your Steam account.',
    descriptionAr: 'لعبة تصويب أونلاين تبدو كأنها تصوير حقيقي بكاميرا على الجسم. تصلك هدية على حساب Steam.',
    contentEn: `Bodycam is an online first-person shooter by Reissad. You see the fight through a camera on the soldier's body, with graphics made to look like a real video.

What you get in the game:
• Very realistic graphics and movement
• Short, tense online matches against other players
• Weapons you aim and handle with care, without a normal game screen full of signs

Good to know: this is an online game with no story mode, and it is in Early Access, so it is still being developed. It is for Windows, needs about 50 GB of free space and a strong graphics card, and supports Arabic text. It is violent and for adults.`,
    contentAr: `بودي كام لعبة تصويب أونلاين من منظور الشخص الأول من Reissad. ترى المعركة من كاميرا مثبتة على جسم الجندي، برسومات صُممت لتبدو كفيديو حقيقي.

ماذا ستجد في اللعبة:
• رسومات وحركة واقعية جدًا
• مباريات أونلاين قصيرة ومتوترة ضد لاعبين آخرين
• أسلحة تحتاج إلى دقة في التصويب، بدون شاشة مليئة بالعلامات

معلومات مهمة: اللعبة أونلاين ولا يوجد بها طور قصة، وهي في مرحلة الوصول المبكر أي ما زالت قيد التطوير. لأجهزة Windows، تحتاج إلى نحو 50 جيجابايت وكارت شاشة قوي، وتدعم النصوص العربية. محتواها عنيف وللكبار.`,
    tags: [ONLINE, ARABIC],
  },
  {
    appId: 413150,
    nameEn: 'Stardew Valley',
    nameAr: 'ستارديو فالي',
    descriptionEn:
      'Build the farm of your dreams at your own pace, alone or with friends. Sent as a gift to your Steam account.',
    descriptionAr: 'ابنِ مزرعة أحلامك على مهلك، وحدك أو مع أصدقائك. تصلك هدية على حساب Steam.',
    contentEn: `Stardew Valley is a calm farming and life game by ConcernedApe. You inherit your grandfather's old farm and turn it into a home, one day at a time.

What you get in the game:
• Farming, animals, fishing, mining and crafting
• A small town with people to meet, befriend and even marry
• Seasons and festivals that change the year
• Play alone, split screen on one device, or online co-op

Good to know: the game is light. It needs only about 500 MB and runs on Windows, Mac and Linux, so it suits older computers too. It has no Arabic text.`,
    contentAr: `ستارديو فالي لعبة هادئة عن الزراعة والحياة من ConcernedApe. ترث مزرعة جدك القديمة وتحوّلها إلى بيت، يومًا بعد يوم.

ماذا ستجد في اللعبة:
• زراعة وتربية حيوانات وصيد وتعدين وصناعة أدوات
• بلدة صغيرة تتعرف على أهلها وتصادقهم وقد تتزوج منهم
• فصول ومهرجانات تتغير خلال السنة
• لعب فردي، أو شاشة مقسومة على جهاز واحد، أو تعاوني أونلاين

معلومات مهمة: اللعبة خفيفة. تحتاج إلى نحو 500 ميجابايت فقط وتعمل على Windows وMac وLinux، فهي تناسب الأجهزة القديمة أيضًا. لا تدعم اللغة العربية.`,
    tags: [{ labelEn: 'Relaxing', labelAr: 'هادئة' }, COOP],
  },
  {
    appId: 381210,
    nameEn: 'Dead by Daylight',
    nameAr: 'ديد باي دايلايت',
    descriptionEn:
      'Four survivors run, one killer hunts. An online horror game. Sent as a gift to your Steam account.',
    descriptionAr: 'أربعة ناجين يهربون وقاتل واحد يطاردهم. لعبة رعب أونلاين. تصلك هدية على حساب Steam.',
    contentEn: `Dead by Daylight is an online horror game by Behaviour Interactive. In each match one player is the killer and four are survivors who must repair generators and escape.

What you get in the game:
• Two ways to play: hunt as the killer, or work together as survivors
• Killers and survivors with their own powers and perks
• Matches with friends or with players from everywhere, on other platforms too

Good to know: the game is always online and has no story mode. Some characters are sold separately inside the game. It is for Windows, needs about 50 GB of free space and is rated for adults. It has no Arabic text.`,
    contentAr: `ديد باي دايلايت لعبة رعب أونلاين من Behaviour Interactive. في كل مباراة لاعب واحد هو القاتل، وأربعة ناجون عليهم إصلاح المولدات والهروب.

ماذا ستجد في اللعبة:
• طريقتان للعب: طارد كقاتل، أو تعاون مع الناجين
• قتلة وناجون لكل منهم قوى ومهارات خاصة
• مباريات مع أصدقائك أو مع لاعبين من كل مكان، حتى من منصات أخرى

معلومات مهمة: اللعبة أونلاين دائمًا ولا يوجد بها طور قصة. بعض الشخصيات تُباع منفصلة داخل اللعبة. لأجهزة Windows، تحتاج إلى نحو 50 جيجابايت وتصنيفها للكبار، ولا تدعم اللغة العربية.`,
    tags: [{ labelEn: 'Horror', labelAr: 'رعب' }, ONLINE],
  },
  {
    appId: 412020,
    nameEn: 'Metro Exodus',
    nameAr: 'مترو إكسودس',
    descriptionEn:
      'Leave the Moscow metro and cross a ruined Russia by train. Sent as a gift to your Steam account.',
    descriptionAr: 'غادر مترو موسكو واعبر روسيا المدمرة بالقطار. تصلك هدية على حساب Steam.',
    contentEn: `Metro Exodus is a story-driven first-person shooter by 4A Games. After a nuclear war, Artyom and his team leave the tunnels under Moscow and travel by train to look for a new life.

What you get in the game:
• A strong story told over one year and its seasons
• Large areas to explore, with stealth or open fights
• Weapons you repair and change by hand while you travel
• Mutants, harsh weather and very little ammunition

Good to know: it is a single-player game. The Gold Edition also has the two story expansions, The Two Colonels and Sam's Story. It needs about 59 GB of free space and runs on Windows, Mac and Linux. It has no Arabic text.`,
    contentAr: `مترو إكسودس لعبة تصويب بقصة قوية من 4A Games. بعد حرب نووية يغادر آرتيوم وفريقه أنفاق موسكو ويسافرون بالقطار بحثًا عن حياة جديدة.

ماذا ستجد في اللعبة:
• قصة مؤثرة تمتد على سنة كاملة بفصولها
• مناطق واسعة تستكشفها بالتخفي أو بالمواجهة
• أسلحة تصلحها وتعدّلها بيدك أثناء الرحلة
• وحوش وطقس قاسٍ وذخيرة قليلة

معلومات مهمة: اللعبة فردية. تضم النسخة الذهبية أيضًا توسعتي القصة The Two Colonels وSam's Story. تحتاج إلى نحو 59 جيجابايت وتعمل على Windows وMac وLinux، ولا تدعم اللغة العربية.`,
    tags: [STORY, { labelEn: 'Shooter', labelAr: 'تصويب' }],
  },
  {
    appId: 2001120,
    nameEn: 'Split Fiction',
    nameAr: 'سبليت فيكشن',
    descriptionEn:
      'Two writers trapped in their own stories: a co-op adventure for two. Sent as a gift to your Steam account.',
    descriptionAr: 'كاتبتان عالقتان داخل قصصهما: مغامرة تعاونية للاعبين اثنين. تصلك هدية على حساب Steam.',
    contentEn: `Split Fiction is a co-op adventure by Hazelight Studios, the makers of It Takes Two. Mio writes science fiction and Zoe writes fantasy, and a machine traps them both inside the worlds they invented.

What you get in the game:
• A game that is always played by two: there is no single-player mode
• Levels that jump between science fiction and fantasy
• New abilities all the time, different for each player
• Split screen on one device, or online, even with a friend on another platform

Good to know: with Friend's Pass, one of you buys the game and the other can join online for free. The game is for Windows and needs about 85 GB of free space. It has no Arabic text.`,
    contentAr: `سبليت فيكشن مغامرة تعاونية من Hazelight Studios، صُنّاع It Takes Two. ميو تكتب الخيال العلمي وزوي تكتب الفانتازيا، فتحبسهما آلة داخل العوالم التي ألّفتاها.

ماذا ستجد في اللعبة:
• لعبة للاعبين اثنين دائمًا: لا يوجد طور فردي
• مراحل تنتقل بين الخيال العلمي والفانتازيا
• قدرات جديدة طوال الوقت، مختلفة لكل لاعب
• شاشة مقسومة على جهاز واحد، أو أونلاين حتى مع صديق على منصة أخرى

معلومات مهمة: مع Friend's Pass يشتري أحدكما اللعبة ويدخل الآخر معه أونلاين مجانًا. اللعبة لأجهزة Windows وتحتاج إلى نحو 85 جيجابايت، ولا تدعم اللغة العربية.`,
    tags: [COOP, { labelEn: '2 players', labelAr: 'لاعبان' }],
  },
  {
    appId: 1174180,
    nameEn: 'Red Dead Redemption 2',
    nameAr: 'ريد ديد ريدمبشن 2',
    descriptionEn:
      'The story of outlaw Arthur Morgan in the last days of the Wild West. Sent as a gift to your Steam account.',
    descriptionAr: 'قصة الخارج عن القانون آرثر مورغان في آخر أيام الغرب الأمريكي. تصلك هدية على حساب Steam.',
    contentEn: `Red Dead Redemption 2 is an open-world adventure by Rockstar Games. America, 1899: Arthur Morgan and the Van der Linde gang are on the run, and he must choose between his own beliefs and the gang that raised him.

What you get in the game:
• A long story, one of the best known in games
• A huge living world: towns, mountains, animals and strangers
• Hunting, fishing, riding, robbing or just exploring
• Red Dead Online, to play with others

Good to know: the Ultimate Edition adds extra content to the story mode. The game is for Windows and needs about 150 GB of free space. It is for adults and has no Arabic text.`,
    contentAr: `ريد ديد ريدمبشن 2 مغامرة في عالم مفتوح من Rockstar Games. أمريكا عام 1899: آرثر مورغان وعصابة فان دير ليند هاربون، وعليه أن يختار بين مبادئه والعصابة التي ربّته.

ماذا ستجد في اللعبة:
• قصة طويلة من أشهر القصص في عالم الألعاب
• عالم ضخم وحي: بلدات وجبال وحيوانات وغرباء
• صيد وركوب خيل وسرقة قطارات، أو مجرد استكشاف
• طور Red Dead Online للعب مع الآخرين

معلومات مهمة: تضيف نسخة ألتيميت محتوى إضافيًا لطور القصة. اللعبة لأجهزة Windows وتحتاج إلى نحو 150 جيجابايت. هي للكبار ولا تدعم اللغة العربية.`,
    tags: [STORY, { labelEn: 'Open world', labelAr: 'عالم مفتوح' }],
    account: {
      en: 'The game asks for a free Rockstar Games account, which you link to Steam.',
      ar: 'تطلب اللعبة حساب Rockstar Games مجانيًا تربطه بحساب Steam.',
    },
  },
  {
    appId: 1245620,
    nameEn: 'ELDEN RING',
    nameAr: 'إلدن رينغ',
    descriptionEn:
      'A vast dark-fantasy world with fights that test you. Sent as a gift to your Steam account.',
    descriptionAr: 'عالم فانتازيا مظلم وواسع بمعارك تختبر مهارتك. تصلك هدية على حساب Steam.',
    contentEn: `ELDEN RING is an action role-playing game by FromSoftware, with a world written together with George R. R. Martin. You are a Tarnished, called back to the Lands Between to become the Elden Lord.

What you get in the game:
• A huge open world to ride through, with castles, caves and secrets
• Hard boss fights that you learn and then beat
• Swords, magic, spirits: build the fighter you want
• Call other players to help you online, or fight them

Good to know: the Shadow of the Erdtree editions also have the big story expansion. The game is for Windows, needs about 60 GB of free space and supports Arabic text. It is rated 16 and over.`,
    contentAr: `إلدن رينغ لعبة أكشن وتقمص أدوار من FromSoftware، شارك في كتابة عالمها جورج ر. ر. مارتن. أنت من المنطفئين، عدت إلى الأراضي الوسطى لتصبح سيد إلدن.

ماذا ستجد في اللعبة:
• عالم مفتوح ضخم تجوبه على ظهر جوادك بين القلاع والكهوف والأسرار
• زعماء أقوياء تتعلم أسلوبهم ثم تهزمهم
• سيوف وسحر وأرواح: ابنِ المقاتل الذي تريده
• استدعِ لاعبين أونلاين لمساعدتك، أو قاتلهم

معلومات مهمة: تضم نسخ Shadow of the Erdtree أيضًا توسعة القصة الكبيرة. اللعبة لأجهزة Windows، تحتاج إلى نحو 60 جيجابايت وتدعم النصوص العربية. تصنيفها 16 سنة فأكثر.`,
    tags: [{ labelEn: 'Open world', labelAr: 'عالم مفتوح' }, ARABIC],
  },
  ...FAMOUS_GAMES,
  ...MORE_GAMES,
];
