import { ARABIC, COOP, FIGHT, ONLINE, OPEN, RPG, STORY, type WrittenGame } from '../famous-games';

/** Facts from each game's Steam page, read on 27 December 2026 */
export const ACTION_GAMES: WrittenGame[] = [
  {
    id: 239140,
    name: ['Dying Light', 'داينج لايت'],
    line: [
      'Run over rooftops by day and survive the zombies by night.',
      'اركض فوق الأسطح نهارًا وانجُ من الزومبي ليلًا.',
    ],
    about: [
      'Dying Light is an open-world zombie survival game by Techland. You are sent into the quarantined city of Harran, where an infection has spread, and must stay alive while you find out what is really going on.',
      'داينج لايت لعبة بقاء ضد الزومبي في عالم مفتوح من Techland. تُرسل إلى مدينة هاران المعزولة بعد انتشار العدوى، وعليك أن تنجو وتكتشف ما يحدث فعلًا.',
    ],
    points: [
      [
        'Climb and jump freely over the whole city',
        'Craft weapons from what you find',
        'Nights bring faster and stronger monsters',
        'Play the story alone or in online co-op',
      ],
      [
        'تسلّق واقفز بحرية في كل أنحاء المدينة',
        'اصنع الأسلحة مما تجده',
        'في الليل تظهر وحوش أسرع وأقوى',
        'العب القصة وحدك أو مع أصدقائك أونلاين',
      ],
    ],
    gb: 40,
    mac: true,
    adults: true,
    tags: [OPEN, COOP],
  },
  {
    id: 534380,
    name: ['Dying Light 2 Stay Human: Reloaded Edition', 'داينج لايت 2'],
    line: [
      'Parkour and close combat in one of the last cities alive.',
      'باركور وقتال قريب في واحدة من آخر المدن الباقية.',
    ],
    about: [
      'Dying Light 2 Stay Human takes place years after the virus won. You play Aiden, a wanderer with powerful agility, who comes to the City looking for his sister and gets caught between its factions.',
      'تدور داينج لايت 2 بعد سنوات من انتصار الفيروس. تلعب بشخصية أيدن، وهو رحّالة سريع الحركة يأتي إلى المدينة بحثًا عن أخته فيعلق بين فصائلها.',
    ],
    points: [
      [
        'A large open city with roofs, towers and dark buildings',
        'Explore by day, face the infected by night',
        'Your decisions change who controls the city',
        'Online co-op with friends',
      ],
      [
        'مدينة مفتوحة كبيرة بأسطح وأبراج ومبانٍ مظلمة',
        'استكشف نهارًا وواجه المصابين ليلًا',
        'قراراتك تغيّر من يسيطر على المدينة',
        'لعب تعاوني أونلاين مع أصدقائك',
      ],
    ],
    gb: 60,
    arabic: true,
    adults: true,
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 3008130,
    name: ['Dying Light: The Beast', 'داينج لايت: ذا بيست'],
    line: ['Kyle Crane is back, with a beast awakening inside him.', 'كايل كرين يعود، وفي داخله وحش يستيقظ.'],
    about: [
      'Dying Light: The Beast continues the story of Kyle Crane, the hero of the first game. After years as a prisoner used in experiments, he escapes into a forest valley full of infected to take his revenge.',
      'تكمل داينج لايت: ذا بيست قصة كايل كرين بطل الجزء الأول. بعد سنوات من الأسر والتجارب عليه، يهرب إلى وادٍ مليء بالغابات والمصابين لينتقم.',
    ],
    points: [
      [
        'Control beastly powers in the middle of a fight',
        'Parkour, brutal close combat and guns',
        'An open valley to explore on foot or by car',
        'The whole story alone or in online co-op',
      ],
      [
        'تحكّم في قدرات الوحش أثناء القتال',
        'باركور وقتال قريب عنيف وأسلحة نارية',
        'وادٍ مفتوح تستكشفه سيرًا أو بالسيارة',
        'القصة كاملة وحدك أو أونلاين مع أصدقائك',
      ],
    ],
    gb: 70,
    arabic: true,
    tags: [OPEN, COOP, ARABIC],
  },
  {
    id: 35140,
    name: ['Batman: Arkham Asylum Game of the Year Edition', 'باتمان: أركام أسايلم'],
    line: ['One night locked in Arkham Asylum with the Joker.', 'ليلة واحدة داخل مصحة أركام مع الجوكر.'],
    about: [
      'Batman: Arkham Asylum is an action game by Rocksteady. Batman brings the Joker back to the asylum, but it is a trap: the Joker takes over the island and frees its most dangerous prisoners.',
      'باتمان: أركام أسايلم لعبة أكشن من Rocksteady. يعيد باتمان الجوكر إلى المصحة، لكنه فخ: يسيطر الجوكر على الجزيرة ويطلق أخطر سجنائها.',
    ],
    points: [
      [
        'Flowing hand-to-hand fights against groups',
        'Hunt armed enemies silently from the shadows',
        "Solve the Riddler's puzzles and find clues",
        'Extra challenge maps are included',
      ],
      [
        'قتال يدوي سلس ضد مجموعات الأعداء',
        'اصطد الأعداء المسلحين بصمت من الظلال',
        'حل ألغاز ريدلر واعثر على الأدلة',
        'خرائط تحدٍّ إضافية مضمّنة',
      ],
    ],
    gb: 8,
    editions: [4109],
    tags: [STORY, FIGHT],
  },
  {
    id: 200260,
    name: ['Batman: Arkham City - Game of the Year Edition', 'باتمان: أركام سيتي'],
    line: [
      'Part of Gotham has become a prison, and Batman is inside.',
      'جزء من جوثام أصبح سجنًا، وباتمان في داخله.',
    ],
    about: [
      "Batman: Arkham City follows Arkham Asylum. A walled district of Gotham now holds the city's criminals, and Batman must find out what its warden, Hugo Strange, is planning before the night ends.",
      'تأتي باتمان: أركام سيتي بعد أركام أسايلم. حي مسوّر من جوثام أصبح يضم مجرمي المدينة، وعلى باتمان أن يكشف خطة مديره هوجو سترينج قبل نهاية الليلة.',
    ],
    points: [
      [
        'Glide and grapple over an open part of Gotham',
        'Meet Catwoman, Two-Face, the Penguin and more',
        'Side missions and hundreds of secrets',
        'The add-on content is included',
      ],
      [
        'حلّق وتنقّل بالخطاف فوق جزء مفتوح من جوثام',
        'تقابل كات وومن وتو فيس والبطريق وغيرهم',
        'مهام جانبية ومئات الأسرار',
        'المحتوى الإضافي مضمّن',
      ],
    ],
    gb: 17,
    editions: [16547],
    tags: [OPEN, STORY],
  },
  {
    id: 208650,
    name: ['Batman: Arkham Knight', 'باتمان: أركام نايت'],
    line: [
      'The end of the Arkham story, with the Batmobile to drive.',
      'نهاية قصة أركام، ومعك سيارة باتمان لتقودها.',
    ],
    about: [
      "Batman: Arkham Knight is the last part of Rocksteady's trilogy. Scarecrow threatens Gotham with fear gas and unites Batman's enemies, among them a new one who knows him very well: the Arkham Knight.",
      'باتمان: أركام نايت هي آخر أجزاء ثلاثية Rocksteady. يهدد سكيركرو مدينة جوثام بغاز الخوف ويوحّد أعداء باتمان، ومنهم عدو جديد يعرفه جيدًا: فارس أركام.',
    ],
    points: [
      [
        'Three large islands of Gotham to explore',
        'Drive the Batmobile and fight with it',
        'Fight side by side with allies like Robin and Nightwing',
        'Faster gliding and new gadgets',
      ],
      [
        'ثلاث جزر كبيرة من جوثام للاستكشاف',
        'قد سيارة باتمان وقاتل بها',
        'قاتل مع حلفاء مثل روبن ونايت وينج',
        'تحليق أسرع وأدوات جديدة',
      ],
    ],
    gb: 45,
    adults: true,
    editions: [85499, 85500],
    tags: [OPEN, STORY],
  },
  {
    id: 35130,
    name: ['Lara Croft and the Guardian of Light', 'لارا كروفت وحارس الضوء'],
    line: ['Lara and an ancient warrior against an evil spirit.', 'لارا ومحارب قديم ضد روح شريرة.'],
    about: [
      'Lara Croft and the Guardian of Light is an action game seen from above. Lara wakes an evil by taking the Mirror of Smoke, and joins the Mayan warrior Totec to send it back before dawn.',
      'لارا كروفت وحارس الضوء لعبة أكشن بمنظور من أعلى. توقظ لارا قوة شريرة عندما تأخذ مرآة الدخان، فتنضم إلى توتيك محارب المايا لإعادتها قبل الفجر.',
    ],
    points: [
      [
        'Shooting, jumping and puzzles in old temples',
        'Play alone or with a partner beside you',
        'Many weapons, relics and challenges to collect',
      ],
      [
        'تصويب وقفز وألغاز في معابد قديمة',
        'العب وحدك أو مع شريك بجانبك',
        'أسلحة وآثار وتحديات كثيرة لتجمعها',
      ],
    ],
    gb: 7,
    tags: [COOP],
  },
  {
    id: 391220,
    name: ['Rise of the Tomb Raider', 'رايز أوف ذا تومب رايدر'],
    line: [
      'Lara searches frozen Siberia for the secret of immortality.',
      'لارا تبحث في سيبيريا المتجمدة عن سر الخلود.',
    ],
    about: [
      'Rise of the Tomb Raider follows Lara Croft to Siberia, where she looks for the lost city of Kitezh. A secret group called Trinity wants the same thing and is ready to kill for it.',
      'تتبع رايز أوف ذا تومب رايدر لارا كروفت إلى سيبيريا بحثًا عن مدينة كيتيج المفقودة. وتريد منظمة سرية اسمها ترينيتي الشيء نفسه، وهي مستعدة للقتل من أجله.',
    ],
    points: [
      [
        'Optional tombs with clever puzzles',
        'Hunt, craft and survive the cold',
        'Fight openly or hide and use the bow',
        'The 20 Year Celebration extras are included',
      ],
      [
        'مقابر اختيارية بألغاز ذكية',
        'اصطد واصنع أدواتك وانجُ من البرد',
        'قاتل وجهًا لوجه أو اختبئ واستخدم القوس',
        'إضافات 20 Year Celebration مضمّنة',
      ],
    ],
    gb: 25,
    mac: true,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 750920,
    name: ['Shadow of the Tomb Raider: Definitive Edition', 'شادو أوف ذا تومب رايدر'],
    line: [
      'Lara must stop a Maya apocalypse that she started.',
      'على لارا أن توقف نهاية عالم المايا التي بدأتها بنفسها.',
    ],
    about: [
      'Shadow of the Tomb Raider ends the story of how Lara became the Tomb Raider. In Mexico and Peru she races against Trinity, through deep jungle, to undo the disaster she set off.',
      'تختم شادو أوف ذا تومب رايدر قصة تحوّل لارا إلى مغامرة المقابر. في المكسيك وبيرو تسابق منظمة ترينيتي عبر الأدغال لإصلاح الكارثة التي تسببت فيها.',
    ],
    points: [
      [
        'The largest and most dangerous tombs of the trilogy',
        'Use mud and plants to hide and strike',
        'Explore the hidden city of Paititi',
        'The seven challenge tombs added later are included',
      ],
      [
        'أكبر مقابر الثلاثية وأخطرها',
        'استخدم الطين والنباتات للاختباء والهجوم',
        'استكشف مدينة بايتيتي المخفية',
        'مقابر التحدي السبع التي أضيفت لاحقًا مضمّنة',
      ],
    ],
    gb: 40,
    mac: true,
    arabic: true,
    adults: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 203160,
    name: ['Tomb Raider', 'تومب رايدر 2013'],
    line: ['How a young Lara Croft became a survivor.', 'كيف أصبحت لارا كروفت الشابة ناجية.'],
    about: [
      "Tomb Raider (2013) tells Lara Croft's first adventure. Her ship is wrecked near a mysterious island, and with little more than her instincts she must save her friends from the cult that lives there.",
      'تحكي تومب رايدر (2013) أول مغامرة للارا كروفت. تتحطم سفينتها قرب جزيرة غامضة، وعليها بغرائزها فقط تقريبًا أن تنقذ أصدقاءها من الطائفة التي تعيش هناك.',
    ],
    points: [
      [
        'An island that opens up as you find better gear',
        'Bow, guns and climbing axe to upgrade',
        'Hidden tombs with short puzzles',
      ],
      ['جزيرة تنفتح أمامك كلما وجدت معدات أفضل', 'قوس وأسلحة وفأس تسلّق تطوّرها', 'مقابر مخفية بألغاز قصيرة'],
    ],
    gb: 12,
    mac: true,
    arabic: true,
    adults: true,
    editions: [26016],
    tags: [STORY, ARABIC],
  },
  {
    id: 2478970,
    name: ['Tomb Raider I-III Remastered', 'تومب رايدر 1-3 ريماسترد'],
    line: ["Lara's first three adventures with new graphics.", 'أول ثلاث مغامرات للارا برسومات جديدة.'],
    about: [
      'This collection has the original Tomb Raider games from 1996 to 1998 with their expansions. You can switch between the new graphics and the old ones at any moment.',
      'تضم هذه المجموعة ألعاب تومب رايدر الأصلية من 1996 إلى 1998 مع توسعاتها. يمكنك التبديل بين الرسومات الجديدة والقديمة في أي لحظة.',
    ],
    points: [
      [
        'Three full games: Tomb Raider I, II and III',
        'Classic or modern controls',
        'Big levels with traps, puzzles and secrets',
      ],
      ['ثلاث ألعاب كاملة: تومب رايدر 1 و2 و3', 'تحكم كلاسيكي أو حديث', 'مراحل كبيرة بفخاخ وألغاز وأسرار'],
    ],
    gb: 5,
    tags: [STORY],
  },
  {
    id: 2525380,
    name: ['Tomb Raider IV-VI Remastered', 'تومب رايدر 4-6 ريماسترد'],
    line: [
      'Three darker classics of Lara Croft in one collection.',
      'ثلاث مغامرات كلاسيكية أكثر ظلمة للارا كروفت في مجموعة واحدة.',
    ],
    about: [
      'The second remastered collection has The Last Revelation, Chronicles and The Angel of Darkness. The Last Revelation takes Lara to Egypt, where she wakes the god Set by mistake.',
      'تضم المجموعة الثانية The Last Revelation وChronicles وThe Angel of Darkness. وتأخذ The Last Revelation لارا إلى مصر، حيث توقظ الإله ست بالخطأ.',
    ],
    points: [
      [
        'Three full games with refreshed graphics',
        'Switch to the original look at any time',
        'Classic or modern controls',
      ],
      ['ثلاث ألعاب كاملة برسومات محدّثة', 'ارجع إلى الشكل الأصلي في أي وقت', 'تحكم كلاسيكي أو حديث'],
    ],
    tags: [STORY],
  },
  {
    id: 8000,
    name: ['Tomb Raider: Anniversary', 'تومب رايدر: أنيفرسري'],
    line: ["Lara's first adventure, rebuilt from the start.", 'أول مغامرة للارا، معادة من البداية.'],
    about: [
      'Tomb Raider: Anniversary is a remake of the first game from 1996, made with the engine of Tomb Raider: Legend. Lara travels to Peru, Greece and Egypt to find the pieces of the Scion.',
      'تومب رايدر: أنيفرسري إعادة صنع للجزء الأول من 1996 بمحرك تومب رايدر: ليجند. تسافر لارا إلى بيرو واليونان ومصر لتجمع قطع السايون.',
    ],
    points: [
      [
        'Large puzzle rooms from the original, made again',
        'Climb, swing and use the grapple',
        'Runs on older computers',
      ],
      [
        'غرف ألغاز كبيرة من اللعبة الأصلية بشكل جديد',
        'تسلّق وتأرجح واستخدم الخطاف',
        'تعمل على الأجهزة القديمة',
      ],
    ],
    tags: [STORY],
  },
  {
    id: 7000,
    name: ['Tomb Raider: Legend', 'تومب رايدر: ليجند'],
    line: [
      "Lara looks for an old sword and for her mother's secret.",
      'لارا تبحث عن سيف قديم وعن سر والدتها.',
    ],
    about: [
      'Tomb Raider: Legend is a fast adventure around the world. Lara searches for pieces of a legendary sword in places such as Bolivia, Japan and Ghana, and meets someone she thought was dead.',
      'تومب رايدر: ليجند مغامرة سريعة حول العالم. تبحث لارا عن قطع سيف أسطوري في أماكن مثل بوليفيا واليابان وغانا، وتقابل شخصًا ظنّت أنه مات.',
    ],
    points: [
      [
        'Smooth climbing and acrobatics',
        'A magnetic grapple for puzzles and fights',
        'Runs on older computers',
      ],
      ['تسلّق وحركات بهلوانية سلسة', 'خطاف مغناطيسي للألغاز والقتال', 'تعمل على الأجهزة القديمة'],
    ],
    tags: [STORY],
  },
  {
    id: 1172380,
    name: ['STAR WARS Jedi: Fallen Order', 'ستار وورز جيداي: فولن أوردر'],
    line: [
      'A young Jedi rebuilds himself while the Empire hunts him.',
      'جيداي شاب يستعيد قوته بينما تطارده الإمبراطورية.',
    ],
    about: [
      'STAR WARS Jedi: Fallen Order is an action adventure by Respawn. Cal Kestis hides after the fall of the Jedi, until he is found and must travel the galaxy to help the Order return.',
      'ستار وورز جيداي: فولن أوردر لعبة أكشن ومغامرة من Respawn. يختبئ كال كيستيس بعد سقوط الجيداي، ثم يُكتشف أمره فيسافر عبر المجرة ليساعد على عودتهم.',
    ],
    points: [
      [
        'Lightsaber fights where timing matters',
        'Force powers that open new paths',
        'Several planets to explore with the droid BD-1',
      ],
      [
        'قتال بالسيف الضوئي يعتمد على التوقيت',
        'قدرات القوة تفتح لك طرقًا جديدة',
        'كواكب عدة تستكشفها مع الروبوت BD-1',
      ],
    ],
    gb: 55,
    account: 'EA',
    tags: [STORY],
  },
  {
    id: 1774580,
    name: ['STAR WARS Jedi: Survivor', 'ستار وورز جيداي: سرفايفر'],
    line: [
      'Cal Kestis returns, stronger and with more to lose.',
      'كال كيستيس يعود أقوى، وأمامه الكثير ليخسره.',
    ],
    about: [
      'STAR WARS Jedi: Survivor takes place five years after Fallen Order. Cal is now a Jedi Knight looking for a safe place away from the Empire, but old secrets of the galaxy get in his way.',
      'تدور ستار وورز جيداي: سرفايفر بعد خمس سنوات من فولن أوردر. أصبح كال فارس جيداي يبحث عن مكان آمن بعيدًا عن الإمبراطورية، لكن أسرارًا قديمة تعترض طريقه.',
    ],
    points: [
      [
        'Five lightsaber stances, from two blades to a heavy one',
        'Larger planets with side stories',
        'Ride creatures and glide through the air',
        "Change Cal's look and lightsaber",
      ],
      [
        'خمس وضعيات للسيف الضوئي من سيفين إلى سيف ثقيل',
        'كواكب أكبر بقصص جانبية',
        'اركب المخلوقات وحلّق في الهواء',
        'غيّر شكل كال وسيفه الضوئي',
      ],
    ],
    gb: 155,
    account: 'EA',
    tags: [STORY],
  },
  {
    id: 2842040,
    name: ['Star Wars Outlaws', 'ستار وورز أوتلوز'],
    line: [
      'Live as a thief in the first open-world Star Wars game.',
      'عِش حياة لصة في أول لعبة ستار وورز بعالم مفتوح.',
    ],
    about: [
      'Star Wars Outlaws follows Kay Vess, a scoundrel who wants a new life. With her small friend Nix she plans one of the biggest robberies in the Outer Rim, between crime gangs and the Empire.',
      'تحكي ستار وورز أوتلوز قصة كاي فيس، لصة تريد حياة جديدة. مع رفيقها الصغير نيكس تخطط لإحدى أكبر السرقات في أطراف المجرة بين العصابات والإمبراطورية.',
    ],
    points: [
      [
        'Ride a speeder over open planets',
        'Fly your ship, the Trailblazer, in space fights',
        'Send Nix to distract guards and steal',
        'Your name with each crime gang changes your options',
      ],
      [
        'قد دراجتك السريعة على كواكب مفتوحة',
        'قد سفينتك Trailblazer في معارك الفضاء',
        'أرسل نيكس ليشتت الحراس ويسرق',
        'سمعتك عند كل عصابة تغيّر خياراتك',
      ],
    ],
    gb: 65,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 2075800,
    name: ['STAR WARS Zero Company', 'ستار وورز زيرو كومباني'],
    line: [
      'Lead a small squad through the last days of the Clone Wars.',
      'قد فرقة صغيرة في آخر أيام حروب المستنسخين.',
    ],
    about: [
      'STAR WARS Zero Company is a single-player tactics game with turn-based fights. You lead Hawks, a former Republic officer, and a team of hired professionals on missions that others would refuse.',
      'ستار وورز زيرو كومباني لعبة تكتيك للاعب واحد بمعارك بالأدوار. تقود هوكس، وهو ضابط سابق في الجمهورية، مع فريق من المحترفين في مهام يرفضها غيرهم.',
    ],
    points: [
      [
        'Turn-based battles where every move counts',
        'A squad of different classes and species',
        'A story set in the Clone Wars',
      ],
      ['معارك بالأدوار لكل حركة فيها حساب', 'فرقة من فئات وأجناس مختلفة', 'قصة في زمن حروب المستنسخين'],
    ],
    gb: 50,
    tags: [STORY],
  },
  {
    id: 4078430,
    name: ['STAR WARS: Galactic Racer', 'ستار وورز: جالاكتيك ريسر'],
    line: ['Dangerous races in the lawless Outer Rim.', 'سباقات خطيرة في أطراف المجرة بلا قانون.'],
    about: [
      'STAR WARS: Galactic Racer is a racing game set after the fall of the Empire. An illegal league invites pilots to race for fame while crime groups pay for the chaos.',
      'ستار وورز: جالاكتيك ريسر لعبة سباقات تدور بعد سقوط الإمبراطورية. دوري غير قانوني يدعو السائقين للتسابق على الشهرة بينما تموّل العصابات الفوضى.',
    ],
    points: [
      [
        'Races organised in runs, with choices between them',
        'Fast vehicles that you build and improve',
        'Play alone or race others online',
      ],
      ['سباقات على شكل جولات بينها اختيارات', 'مركبات سريعة تبنيها وتطوّرها', 'العب وحدك أو تسابق أونلاين'],
    ],
    gb: 50,
    arabic: true,
    tags: [ONLINE, ARABIC],
  },
  {
    id: 32430,
    name: ['STAR WARS - The Force Unleashed Ultimate Sith Edition', 'ستار وورز: ذا فورس أنليشد'],
    line: ["Play as Darth Vader's secret apprentice.", 'العب بشخصية تلميذ دارث فيدر السري.'],
    about: [
      'STAR WARS: The Force Unleashed is an action game set between the first two film trilogies. Vader trains you in secret to hunt the last Jedi, and gives you a Force power without limits.',
      'ستار وورز: ذا فورس أنليشد لعبة أكشن تدور بين أول ثلاثيتين من الأفلام. يدرّبك فيدر سرًا لتطارد آخر الجيداي، ويمنحك قوة بلا حدود.',
    ],
    points: [
      [
        'Throw enemies and objects with the Force',
        'Your choice decides between the light and dark side',
        'Extra missions of the Ultimate Sith Edition',
      ],
      [
        'ارمِ الأعداء والأشياء بقدرات القوة',
        'اختيارك يحدد جانب النور أو الظلام',
        'مهام إضافية من نسخة Ultimate Sith',
      ],
    ],
    gb: 30,
    mac: true,
    tags: [STORY],
  },
  {
    id: 1237980,
    name: ['STAR WARS Battlefront', 'ستار وورز باتلفرونت'],
    line: [
      'Big Star Wars battles as a Rebel or an Imperial soldier.',
      'معارك ستار وورز كبيرة كجندي متمرد أو إمبراطوري.',
    ],
    about: [
      'STAR WARS Battlefront is a shooter by DICE about the battles of the original films. You fight on planets such as Hoth, Endor and Tatooine, on foot, in vehicles or in the air.',
      'ستار وورز باتلفرونت لعبة تصويب من DICE عن معارك الأفلام الأصلية. تقاتل على كواكب مثل هوث وإندور وتاتوين، سيرًا أو بالمركبات أو في الجو.',
    ],
    points: [
      [
        'Large online battles between Rebels and Empire',
        'Play as heroes and villains such as Luke and Darth Vader',
        'The Season Pass content is part of the Ultimate Edition',
      ],
      [
        'معارك أونلاين كبيرة بين المتمردين والإمبراطورية',
        'العب بأبطال وأشرار مثل لوك ودارث فيدر',
        'محتوى Season Pass جزء من نسخة Ultimate',
      ],
    ],
    gb: 40,
    arabic: true,
    account: 'EA',
    tags: [ONLINE, ARABIC],
  },
  {
    id: 1058020,
    name: ['STAR WARS Battlefront (Classic, 2004)', 'ستار وورز باتلفرونت 2004'],
    line: [
      'The first Battlefront, with battles from both film trilogies.',
      'أول أجزاء باتلفرونت، بمعارك من ثلاثيتي الأفلام.',
    ],
    about: [
      'This is the original Battlefront from 2004. You choose a side, take a soldier class and capture command posts on famous planets until the enemy has none left.',
      'هذا هو جزء باتلفرونت الأصلي من 2004. تختار جانبًا وفئة جندي وتسيطر على مراكز القيادة في كواكب مشهورة حتى لا يبقى للعدو شيء.',
    ],
    points: [
      [
        'Four armies from the Clone Wars and the Galactic Civil War',
        'Drive walkers and fly starfighters',
        'Runs on older computers',
      ],
      [
        'أربعة جيوش من حروب المستنسخين والحرب الأهلية',
        'قد المشّايات وطر بالمقاتلات',
        'تعمل على الأجهزة القديمة',
      ],
    ],
    gb: 3,
    tags: [ONLINE],
  },
  {
    id: 1237950,
    name: ['STAR WARS Battlefront II', 'ستار وورز باتلفرونت 2'],
    line: [
      'Heroes, starfighters and armies from every Star Wars era.',
      'أبطال ومقاتلات فضاء وجيوش من كل عصور ستار وورز.',
    ],
    about: [
      'STAR WARS Battlefront II brings together battles from all three film trilogies. It also has a story about Iden Versio, the leader of an elite Imperial squad, after the Death Star is destroyed.',
      'تجمع ستار وورز باتلفرونت 2 معارك من ثلاثيات الأفلام الثلاث. وفيها قصة عن أيدن فيرسيو، قائدة فرقة إمبراطورية خاصة، بعد تدمير نجمة الموت.',
    ],
    points: [
      [
        'Huge ground battles and space dogfights online',
        'Many heroes, from Yoda to Kylo Ren',
        'A single-player story campaign',
        'The Celebration Edition adds the cosmetic items',
      ],
      [
        'معارك أرضية ضخمة وقتال فضائي أونلاين',
        'أبطال كثيرون من يودا إلى كايلو رين',
        'طور قصة للاعب واحد',
        'نسخة Celebration تضيف العناصر الشكلية',
      ],
    ],
    gb: 60,
    account: 'EA',
    tags: [STORY, ONLINE],
  },
  {
    id: 32470,
    name: ['STAR WARS Empire at War - Gold Pack', 'ستار وورز: إمباير آت وور'],
    line: ['Command fleets and armies in a war for the galaxy.', 'قد الأساطيل والجيوش في حرب على المجرة.'],
    about: [
      'STAR WARS Empire at War is a real-time strategy game. You lead the Rebellion or the Empire on a map of the whole galaxy, then fight each battle yourself in space and on the ground.',
      'ستار وورز: إمباير آت وور لعبة استراتيجية في الوقت الحقيقي. تقود المتمردين أو الإمبراطورية على خريطة المجرة كلها، ثم تخوض كل معركة بنفسك في الفضاء وعلى الأرض.',
    ],
    points: [
      [
        'Space battles between large warships',
        'Use heroes such as Darth Vader and Han Solo',
        'The Forces of Corruption expansion is included',
      ],
      [
        'معارك فضاء بين سفن حربية كبيرة',
        'استخدم أبطالًا مثل دارث فيدر وهان سولو',
        'توسعة Forces of Corruption مضمّنة',
      ],
    ],
    tags: [ONLINE],
  },
  {
    id: 32370,
    name: ['STAR WARS Knights of the Old Republic', 'ستار وورز: فرسان الجمهورية القديمة'],
    line: [
      'Become a Jedi, or fall to the dark side, long before the films.',
      'كن جيداي أو اسقط في الجانب المظلم، قبل الأفلام بزمن طويل.',
    ],
    about: [
      'Knights of the Old Republic is a role-playing game by BioWare set four thousand years before the Empire. The Sith are winning the war, and your choices decide what kind of Jedi you become.',
      'فرسان الجمهورية القديمة لعبة تقمص أدوار من BioWare تدور قبل الإمبراطورية بأربعة آلاف سنة. السيث يكسبون الحرب، وقراراتك تحدد أي جيداي تصبح.',
    ],
    points: [
      [
        'Choices that move you to the light or the dark',
        'Nine companions with their own stories',
        'Fights in rounds that you can pause and plan',
      ],
      [
        'قرارات تأخذك إلى النور أو الظلام',
        'تسعة رفاق لكل منهم قصته',
        'قتال بالجولات يمكنك إيقافه والتخطيط له',
      ],
    ],
    gb: 4,
    mac: true,
    tags: [STORY, RPG],
  },
  {
    id: 208580,
    name: [
      'STAR WARS Knights of the Old Republic II - The Sith Lords',
      'ستار وورز: فرسان الجمهورية القديمة 2',
    ],
    line: ['An exiled Jedi against the last lords of the Sith.', 'جيداي منفي ضد آخر أسياد السيث.'],
    about: [
      'The Sith Lords takes place five years after the first game. The Jedi are almost gone, and you play an exile who lost the Force and must decide what to do with it when it returns.',
      'تدور The Sith Lords بعد الجزء الأول بخمس سنوات. الجيداي على وشك الاختفاء، وأنت منفي فقد القوة وعليه أن يقرر ماذا يفعل بها عندما تعود.',
    ],
    points: [
      [
        'A darker story by Obsidian',
        'Your influence changes your companions',
        'New Force powers and lightsaber styles',
      ],
      ['قصة أكثر ظلمة من Obsidian', 'تأثيرك يغيّر رفاقك', 'قدرات جديدة وأساليب جديدة للسيف الضوئي'],
    ],
    gb: 10,
    mac: true,
    tags: [STORY, RPG],
  },
  {
    id: 1222730,
    name: ['STAR WARS: Squadrons', 'ستار وورز: سكوادرونز'],
    line: ['Sit in the cockpit of an X-wing or a TIE fighter.', 'اجلس في قمرة مقاتلة X-wing أو TIE.'],
    about: [
      'STAR WARS: Squadrons is a first-person flying game. Its story follows two pilots, one from the New Republic and one from the Empire, and online teams of five meet in space battles.',
      'ستار وورز: سكوادرونز لعبة طيران من منظور الشخص الأول. تتبع قصتها طيارين من الجمهورية الجديدة والإمبراطورية، وتلتقي أونلاين فرق من خمسة لاعبين في معارك الفضاء.',
    ],
    points: [
      [
        'Move power between engines, weapons and shields',
        'Fleet battles against large warships',
        "Change your ship's parts and look",
      ],
      [
        'وزّع الطاقة بين المحركات والأسلحة والدروع',
        'معارك أساطيل ضد سفن حربية كبيرة',
        'غيّر أجزاء سفينتك وشكلها',
      ],
    ],
    gb: 40,
    account: 'EA',
    tags: [ONLINE],
  },
  {
    id: 33230,
    name: ["Assassin's Creed 2", 'أساسنز كريد 2'],
    line: ["Ezio's revenge in Renaissance Italy.", 'انتقام إيزيو في إيطاليا عصر النهضة.'],
    about: [
      "Assassin's Creed 2 introduces Ezio Auditore, a young noble of Florence. After his family is betrayed he becomes an assassin and follows the plot from Florence to Venice.",
      'تقدم أساسنز كريد 2 إيزيو أوديتوري، شابًا نبيلًا من فلورنسا. بعد خيانة عائلته يصبح قاتلًا ويتبع المؤامرة من فلورنسا إلى البندقية.',
    ],
    points: [
      [
        'Climb the famous towers and churches of Italy',
        'Tools made by Leonardo da Vinci',
        "The start of Ezio's three-game story",
      ],
      [
        'تسلّق أبراج إيطاليا وكنائسها الشهيرة',
        'أدوات يصنعها ليوناردو دافنشي',
        'بداية قصة إيزيو في ثلاثة أجزاء',
      ],
    ],
    gb: 8,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 3751950,
    name: ["Assassin's Creed Black Flag Resynced", 'أساسنز كريد بلاك فلاج ريسينكد'],
    line: ['The famous pirate adventure, made again for today.', 'مغامرة القراصنة الشهيرة، معادة بشكل حديث.'],
    about: [
      "Black Flag Resynced is a remake of Assassin's Creed IV. You are Edward Kenway, captain of the Jackdaw, who looks for riches in the Caribbean and ends up in the war between Assassins and Templars.",
      'بلاك فلاج ريسينكد إعادة صنع لأساسنز كريد 4. أنت إدوارد كينواي قبطان السفينة جاكدو، تبحث عن الثروة في الكاريبي فتدخل الحرب بين الأساسنز وفرسان المعبد.',
    ],
    points: [
      [
        'New graphics, improved gameplay and new content',
        'Sail, fight and board enemy ships',
        'Islands, forts and treasure to find',
      ],
      ['رسومات جديدة ولعب محسّن ومحتوى جديد', 'أبحر وقاتل واقتحم سفن العدو', 'جزر وحصون وكنوز تكتشفها'],
    ],
    gb: 65,
    arabic: true,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY, ARABIC],
  },
  {
    id: 3035570,
    name: ["Assassin's Creed Mirage", 'أساسنز كريد ميراج'],
    line: ["Hide and strike in Baghdad's golden age.", 'تخفَّ واضرب في بغداد في عصرها الذهبي.'],
    about: [
      "Assassin's Creed Mirage takes place in ninth-century Baghdad. Basim, a street thief, joins the Hidden Ones and learns to be an assassin in a shorter game that goes back to the roots of the series.",
      'تدور أساسنز كريد ميراج في بغداد القرن التاسع. ينضم باسم، وهو لص من الشوارع، إلى الخفيين ويتعلم الاغتيال في لعبة أقصر تعود إلى جذور السلسلة.',
    ],
    points: [
      [
        'A lively round city full of markets and rooftops',
        'Plan each kill your way with tools and hiding places',
        'Valley of Memory, a free story in AlUla',
      ],
      [
        'مدينة مدوّرة حيّة مليئة بالأسواق والأسطح',
        'خطط لكل اغتيال بأدواتك وأماكن الاختباء',
        'قصة Valley of Memory المجانية في العُلا',
      ],
    ],
    gb: 40,
    arabic: true,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY, ARABIC],
  },
  {
    id: 911400,
    name: ["Assassin's Creed III Remastered", 'أساسنز كريد 3 ريماسترد'],
    line: ['A new assassin in the American Revolution.', 'أساسن جديد في الثورة الأمريكية.'],
    about: [
      "Assassin's Creed III follows Connor, the son of an Englishman and a Mohawk woman, who fights to protect his people during the American Revolution. The remaster has better graphics.",
      'تتبع أساسنز كريد 3 كونور، ابن رجل إنجليزي وامرأة من الموهوك، الذي يقاتل لحماية شعبه خلال الثورة الأمريكية. وتأتي نسخة الريماستر برسومات أفضل.',
    ],
    points: [
      [
        'Forests, snow and the cities of Boston and New York',
        'Battles at sea on your own ship',
        "Assassin's Creed Liberation and the solo add-ons are included",
      ],
      [
        'غابات وثلوج ومدينتا بوسطن ونيويورك',
        'معارك بحرية على سفينتك',
        "تضم Assassin's Creed Liberation وإضافات اللاعب الواحد",
      ],
    ],
    gb: 45,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 812140,
    name: ["Assassin's Creed Odyssey", 'أساسنز كريد أوديسي'],
    line: ['Write your own legend in Ancient Greece.', 'اكتب أسطورتك في اليونان القديمة.'],
    about: [
      "Assassin's Creed Odyssey is a huge role-playing adventure during the war between Athens and Sparta. You play Alexios or Kassandra, a mercenary left to die as a child, looking for their family.",
      'أساسنز كريد أوديسي مغامرة تقمص أدوار ضخمة خلال الحرب بين أثينا وإسبرطة. تلعب بأليكسيوس أو كاساندرا، مرتزق تُرك للموت طفلًا ويبحث عن عائلته.',
    ],
    points: [
      [
        'Choices in talks and missions that change the story',
        'Sail between the islands of Greece',
        'Fight creatures of myth such as Medusa',
      ],
      ['اختيارات في الحوارات والمهام تغيّر القصة', 'أبحر بين جزر اليونان', 'قاتل مخلوقات الأساطير مثل ميدوسا'],
    ],
    arabic: true,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, RPG, ARABIC],
  },
  {
    id: 582160,
    name: ["Assassin's Creed Origins", 'أساسنز كريد أوريجينز'],
    line: [
      'Ancient Egypt, from Alexandria to the pyramids of Giza.',
      'مصر القديمة، من الإسكندرية إلى أهرامات الجيزة.',
    ],
    about: [
      "Assassin's Creed Origins tells how the Brotherhood began. Bayek, a protector of Siwa, crosses the Egypt of Cleopatra to find the men who destroyed his family.",
      'تحكي أساسنز كريد أوريجينز كيف بدأت الأخوية. يعبر بايك، حامي سيوة، مصر في زمن كليوباترا بحثًا عن الرجال الذين دمّروا عائلته.',
    ],
    points: [
      [
        'Sail the Nile and explore tombs and temples',
        'See the land from above with your eagle, Senu',
        'New fighting with bows, shields and swords',
      ],
      [
        'أبحر في النيل واستكشف المقابر والمعابد',
        'شاهد الأرض من أعلى بنسرك سينو',
        'قتال جديد بالأقواس والدروع والسيوف',
      ],
    ],
    gb: 42,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, RPG],
  },
  {
    id: 201870,
    name: ["Assassin's Creed Revelations", 'أساسنز كريد ريفيليشنز'],
    line: ["Ezio's last journey, on the trail of Altaïr.", 'آخر رحلة لإيزيو على خطى الطائر.'],
    about: [
      "Assassin's Creed Revelations ends the story of Ezio. Older and wiser, he travels to Constantinople to find the keys to a library left by Altaïr, the hero of the first game.",
      'تختم أساسنز كريد ريفيليشنز قصة إيزيو. أكبر سنًا وأكثر حكمة، يسافر إلى القسطنطينية بحثًا عن مفاتيح مكتبة تركها الطائر بطل الجزء الأول.',
    ],
    points: [
      [
        'The markets and rooftops of Constantinople',
        'A hookblade to climb and slide faster',
        "Play parts of Altaïr's life too",
      ],
      ['أسواق القسطنطينية وأسطحها', 'خطاف للتسلّق والانزلاق أسرع', 'العب أيضًا أجزاء من حياة الطائر'],
    ],
    gb: 12,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 15100,
    name: ["Assassin's Creed: Director's Cut Edition", 'أساسنز كريد 1'],
    line: [
      'Where it all began: Altaïr in the time of the Crusades.',
      'من هنا بدأ كل شيء: الطائر في زمن الحروب الصليبية.',
    ],
    about: [
      "The first Assassin's Creed takes place in the Holy Land in 1191. Altaïr has lost his rank and must kill nine powerful men in Jerusalem, Acre and Damascus to get it back.",
      'تدور أول أساسنز كريد في الأرض المقدسة عام 1191. فقد الطائر رتبته وعليه اغتيال تسعة رجال أقوياء في القدس وعكا ودمشق ليستعيدها.',
    ],
    points: [
      [
        'Gather information, then choose your moment',
        'Disappear in the crowd after each kill',
        "The Director's Cut adds more kinds of investigation",
      ],
      [
        'اجمع المعلومات ثم اختر اللحظة',
        'اختفِ بين الناس بعد كل اغتيال',
        'نسخة المخرج تضيف أنواعًا أخرى من التحقيق',
      ],
    ],
    gb: 8,
    adults: true,
    tags: [OPEN],
  },
  {
    id: 48190,
    name: ["Assassin's Creed Brotherhood", 'أساسنز كريد براذرهود'],
    line: ['Ezio rebuilds the Brotherhood in Rome.', 'إيزيو يعيد بناء الأخوية في روما.'],
    about: [
      "Assassin's Creed Brotherhood starts right after the second game. The Borgia family takes everything from Ezio, so he goes to Rome to turn its people against them.",
      'تبدأ أساسنز كريد براذرهود بعد الجزء الثاني مباشرة. تأخذ عائلة بورجيا كل شيء من إيزيو، فيذهب إلى روما ليقلب أهلها عليهم.',
    ],
    points: [
      [
        'Train your own assassins and call them in a fight',
        'Free Rome from its towers one by one',
        'One large city to explore on foot or on a horse',
      ],
      [
        'درّب أساسنز تابعين لك واستدعهم في القتال',
        'حرّر روما من أبراجها برجًا بعد برج',
        'مدينة كبيرة تستكشفها سيرًا أو على حصان',
      ],
    ],
    gb: 8,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 242050,
    name: ["Assassin's Creed IV Black Flag", 'أساسنز كريد 4 بلاك فلاج'],
    line: ['The original pirate game of the series, from 2013.', 'لعبة القراصنة الأصلية في السلسلة من 2013.'],
    about: [
      "Assassin's Creed IV Black Flag is the classic version of Edward Kenway's story. He captains the Jackdaw across the Caribbean and meets real pirates such as Blackbeard.",
      'أساسنز كريد 4 بلاك فلاج هي النسخة الكلاسيكية من قصة إدوارد كينواي. يقود السفينة جاكدو عبر الكاريبي ويقابل قراصنة حقيقيين مثل اللحية السوداء.',
    ],
    points: [
      [
        'Battles at sea and boarding enemy ships',
        'Havana, Nassau, Kingston and many small islands',
        'Upgrade your ship to face stronger ones',
      ],
      [
        'معارك بحرية واقتحام سفن العدو',
        'هافانا وناساو وكينغستون وجزر صغيرة كثيرة',
        'طوّر سفينتك لتواجه سفنًا أقوى',
      ],
    ],
    gb: 30,
    adults: true,
    account: 'Ubisoft',
    tags: [OPEN, STORY],
  },
  {
    id: 2751000,
    name: ['Prince of Persia The Lost Crown', 'برنس أوف بيرشيا: ذا لوست كراون'],
    line: ['A young warrior on a mountain where time is broken.', 'محارب شاب على جبل اختل فيه الزمن.'],
    about: [
      'Prince of Persia The Lost Crown is an action platformer. You play Sargon, the youngest of the Immortals, who goes to Mount Qaf to rescue the kidnapped prince.',
      'برنس أوف بيرشيا: ذا لوست كراون لعبة أكشن ومنصات. تلعب بسارجون، أصغر الخالدين، الذي يذهب إلى جبل قاف لينقذ الأمير المخطوف.',
    ],
    points: [
      [
        'Fast sword fights and combos',
        'Time powers that open new ways',
        'A large connected world full of secrets',
      ],
      ['قتال سريع بالسيوف وضربات متتالية', 'قدرات زمن تفتح طرقًا جديدة', 'عالم كبير متصل ومليء بالأسرار'],
    ],
    gb: 30,
    arabic: true,
    account: 'Ubisoft',
    tags: [STORY, ARABIC],
  },
  {
    id: 33320,
    name: ['Prince of Persia: The Forgotten Sands', 'برنس أوف بيرشيا: الرمال المنسية'],
    line: ['Save a kingdom that is turning to sand.', 'أنقذ مملكة تتحول إلى رمال.'],
    about: [
      'The Forgotten Sands belongs to the story of The Sands of Time. The Prince visits his brother and finds the palace under attack, and an old army is set free to save it, which only makes things worse.',
      'تنتمي الرمال المنسية إلى قصة رمال الزمن. يزور الأمير أخاه فيجد القصر تحت الهجوم، ويُطلق جيش قديم لإنقاذه فيزداد الأمر سوءًا.',
    ],
    points: [
      ['Freeze water and climb it', 'Turn back time after a mistake', 'Fight many enemies at once'],
      ['جمّد الماء وتسلّق عليه', 'أعد الزمن بعد الخطأ', 'قاتل أعداءً كثيرين معًا'],
    ],
    gb: 8,
    account: 'Ubisoft',
    tags: [STORY],
  },
  {
    id: 13530,
    name: ['Prince of Persia: The Two Thrones', 'برنس أوف بيرشيا: العرشان'],
    line: [
      'The Prince comes home, with a dark side of his own.',
      'الأمير يعود إلى وطنه ومعه جانب مظلم في داخله.',
    ],
    about: [
      'The Two Thrones ends the Sands of Time trilogy. The Prince returns to Babylon and finds it at war, and a darker self inside him wants to take control.',
      'تختم العرشان ثلاثية رمال الزمن. يعود الأمير إلى بابل فيجدها في حرب، وفي داخله شخصية مظلمة تريد السيطرة.',
    ],
    points: [
      [
        'Change into the Dark Prince with his chain blade',
        'Quiet kills from walls and roofs',
        'Chariot races through the city',
      ],
      ['تحوّل إلى الأمير المظلم وسلسلته الحادة', 'قتل صامت من الجدران والأسطح', 'سباقات عربات داخل المدينة'],
    ],
    gb: 2,
    adults: true,
    tags: [STORY],
  },
  {
    id: 13500,
    name: ['Prince of Persia: Warrior Within', 'برنس أوف بيرشيا: المحارب بالداخل'],
    line: ['A darker Prince runs from a monster that never stops.', 'أمير أكثر قسوة يهرب من وحش لا يتوقف.'],
    about: [
      'Warrior Within continues The Sands of Time. The Dahaka, guardian of time, hunts the Prince for what he did, and he sails to an island to change his fate.',
      'تكمل المحارب بالداخل قصة رمال الزمن. يطارد الداهاكا، حارس الزمن، الأمير بسبب ما فعله، فيبحر إلى جزيرة ليغيّر مصيره.',
    ],
    points: [
      [
        'Free fighting with two weapons',
        'Visit the same castle in two times',
        'Tense chases with the Dahaka',
      ],
      ['قتال حر بسلاحين', 'زر القلعة نفسها في زمنين', 'مطاردات متوترة مع الداهاكا'],
    ],
    gb: 2,
    adults: true,
    tags: [STORY],
  },
  {
    id: 13600,
    name: ['Prince of Persia: The Sands of Time', 'برنس أوف بيرشيا: رمال الزمن'],
    line: ['A dagger that turns back time.', 'خنجر يعيد الزمن إلى الوراء.'],
    about: [
      'The Sands of Time is the classic from 2003. A prince releases a curse that turns people into sand monsters and, with princess Farah, tries to undo it.',
      'رمال الزمن هي اللعبة الكلاسيكية من 2003. يطلق أمير لعنة تحوّل الناس إلى وحوش رملية، ويحاول مع الأميرة فرح أن يصلح ما فعله.',
    ],
    points: [
      ['Run on walls and swing over traps', 'Rewind time when you fall', 'Runs on simple computers'],
      ['اركض على الجدران وتأرجح فوق الفخاخ', 'أعد الزمن عندما تسقط', 'تعمل على الأجهزة البسيطة'],
    ],
    gb: 2,
    tags: [STORY],
  },
  {
    id: 710920,
    name: ['Darksiders Genesis', 'داركسايدرز جينيسيس'],
    line: ["Two horsemen against Lucifer's plan.", 'فارسان ضد خطة لوسيفر.'],
    about: [
      'Darksiders Genesis takes place before the first game and is seen from above. The horsemen War and Strife hunt demon lords, and you change between them or give one to a friend.',
      'تدور داركسايدرز جينيسيس قبل الجزء الأول وبمنظور من أعلى. يطارد الفارسان وور وسترايف أسياد الشياطين، وتبدّل بينهما أو تعطي أحدهما لصديق.',
    ],
    points: [
      [
        'War with a sword, Strife with two pistols',
        'Co-op online or on the same screen',
        'Puzzles between the fights',
      ],
      ['وور بالسيف وسترايف بمسدسين', 'تعاون أونلاين أو على نفس الشاشة', 'ألغاز بين المعارك'],
    ],
    gb: 15,
    tags: [COOP],
  },
  {
    id: 388410,
    name: ['Darksiders II Deathinitive Edition', 'داركسايدرز 2'],
    line: ["Death himself rides out to clear his brother's name.", 'الموت نفسه ينطلق ليبرئ أخاه.'],
    about: [
      'In Darksiders II you are Death, one of the Four Horsemen. While War is a prisoner, Death travels through old worlds to prove that he is innocent.',
      'في داركسايدرز 2 أنت الموت، أحد الفرسان الأربعة. بينما أخوه وور سجين، يسافر الموت عبر عوالم قديمة ليثبت براءته.',
    ],
    points: [
      [
        'Run on walls and climb huge temples',
        'Many weapons and armour to find',
        'The add-on content is included',
      ],
      ['اركض على الجدران وتسلّق معابد ضخمة', 'أسلحة ودروع كثيرة تجدها', 'المحتوى الإضافي مضمّن'],
    ],
    gb: 13,
    tags: [STORY, RPG],
  },
  {
    id: 606280,
    name: ['Darksiders III', 'داركسايدرز 3'],
    line: ['Fury hunts the Seven Deadly Sins.', 'فيوري تطارد الخطايا السبع.'],
    about: [
      'Darksiders III follows Fury, the sister of War and Death. On a destroyed Earth she must catch the Seven Deadly Sins with her whip and her magic.',
      'تتبع داركسايدرز 3 فيوري، أخت وور والموت. على أرض مدمرة عليها أن تمسك بالخطايا السبع بسوطها وسحرها.',
    ],
    points: [
      [
        'Fights where dodging at the right time matters',
        'Four forms with their own weapons and powers',
        'One connected world with hidden paths',
      ],
      [
        'قتال يعتمد على التفادي في الوقت المناسب',
        'أربع هيئات لكل منها أسلحتها وقدراتها',
        'عالم واحد متصل بطرق مخفية',
      ],
    ],
    gb: 25,
    arabic: true,
    tags: [STORY, ARABIC],
  },
  {
    id: 462780,
    name: ['Darksiders Warmastered Edition', 'داركسايدرز 1'],
    line: ['War is blamed for the end of the world.', 'وور متهم بنهاية العالم.'],
    about: [
      'Darksiders is the first game of the series, here with better graphics. War, one of the Four Horsemen, returns to a dead Earth to find who tricked him.',
      'داركسايدرز هي أول أجزاء السلسلة، وهنا برسومات أفضل. يعود وور، أحد الفرسان الأربعة، إلى أرض ميتة ليعرف من خدعه.',
    ],
    points: [
      [
        'Strong fights with a giant sword',
        'Large dungeons with puzzles and new tools',
        'Ride your horse, Ruin',
      ],
      ['قتال قوي بسيف عملاق', 'سراديب كبيرة بألغاز وأدوات جديدة', 'اركب حصانك «روين»'],
    ],
    gb: 36,
    adults: true,
    tags: [STORY],
  },
  {
    id: 12210,
    name: ['Grand Theft Auto IV: The Complete Edition', 'جراند ثفت أوتو 4 (GTA 4)'],
    line: [
      'Niko Bellic comes to Liberty City for a new life.',
      'نيكو بيليك يصل إلى ليبرتي سيتي بحثًا عن حياة جديدة.',
    ],
    about: [
      "Grand Theft Auto IV follows Niko Bellic, who comes from Eastern Europe because of his cousin's stories about America and finds debts and crime instead. The Complete Edition adds two more full stories.",
      'تتبع GTA 4 نيكو بيليك، الذي يأتي من شرق أوروبا بسبب حكايات ابن عمه عن أمريكا فيجد الديون والجريمة. وتضيف النسخة الكاملة قصتين كاملتين.',
    ],
    points: [
      [
        'The Lost and Damned and The Ballad of Gay Tony are included',
        'A living city in the style of New York',
        'A serious story with choices',
      ],
      ['تضم The Lost and Damned وThe Ballad of Gay Tony', 'مدينة حية بأسلوب نيويورك', 'قصة جادة فيها قرارات'],
    ],
    gb: 22,
    adults: true,
    account: 'Rockstar Games',
    tags: [OPEN, STORY],
  },
  {
    id: 1547000,
    name: [
      'Grand Theft Auto: The Trilogy – The Definitive Edition',
      'جراند ثفت أوتو: الثلاثية (GTA 3 وفايس سيتي وسان أندرياس)',
    ],
    line: [
      'GTA III, Vice City and San Andreas together, with new graphics.',
      'GTA 3 وفايس سيتي وسان أندرياس معًا برسومات جديدة.',
    ],
    about: [
      'This package has the three classic GTA games: III, Vice City and San Andreas. They have better lighting, new controls like GTA V and easier missions to restart.',
      'تضم هذه الحزمة ألعاب GTA الكلاسيكية الثلاث: 3 وفايس سيتي وسان أندرياس. وفيها إضاءة أفضل وتحكم جديد مثل GTA 5 وإعادة أسهل للمهام.',
    ],
    points: [
      [
        'Three full games in one purchase',
        'CJ, Tommy Vercetti and Claude',
        'Better graphics and modern controls',
      ],
      ['ثلاث ألعاب كاملة في شراء واحد', 'سي جاي وتومي فيرسيتي وكلود', 'رسومات أفضل وتحكم حديث'],
    ],
    gb: 19,
    adults: true,
    account: 'Rockstar Games',
    tags: [OPEN, STORY],
  },
  {
    id: 1030840,
    name: ['Mafia: Definitive Edition', 'مافيا 1 ريميك'],
    line: [
      'A taxi driver enters a crime family in the 1930s.',
      'سائق تاكسي يدخل عائلة إجرامية في الثلاثينيات.',
    ],
    about: [
      'Mafia: Definitive Edition is a complete remake of the first game. Tommy Angelo helps two gangsters by chance one night, and soon he works for the Salieri family in the city of Lost Heaven.',
      'مافيا: ديفينيتيف إيديشن إعادة صنع كاملة للجزء الأول. يساعد تومي أنجيلو رجلَي عصابة بالصدفة ذات ليلة، وسرعان ما يعمل لعائلة ساليري في مدينة لوست هيفن.',
    ],
    points: [
      [
        'The famous story with new scenes',
        'Cars, clothes and music of the 1930s',
        'Missions that lead you from one to the next',
      ],
      [
        'القصة الشهيرة بمشاهد جديدة',
        'سيارات وملابس وموسيقى الثلاثينيات',
        'مهام متتابعة تقودك من واحدة إلى أخرى',
      ],
    ],
    gb: 50,
    adults: true,
    tags: [OPEN, STORY],
  },
  {
    id: 1030830,
    name: ['Mafia II: Definitive Edition', 'مافيا 2'],
    line: ['Vito comes back from the war and into the mob.', 'فيتو يعود من الحرب ليدخل عالم المافيا.'],
    about: [
      "Mafia II is set in Empire Bay in the 1940s and 50s. Vito Scaletta wants to pay his father's debts, and with his friend Joe he climbs higher in the crime families.",
      'تدور مافيا 2 في إمباير باي في الأربعينيات والخمسينيات. يريد فيتو سكاليتا سداد ديون والده، ومع صديقه جو يصعد في عائلات الجريمة.',
    ],
    points: [
      [
        'One of the best loved crime stories in games',
        'The city changes from winter to summer',
        'The story add-ons are included',
      ],
      ['من أحب قصص الجريمة في الألعاب', 'المدينة تتغير من الشتاء إلى الصيف', 'إضافات القصة مضمّنة'],
    ],
    gb: 50,
    adults: true,
    tags: [OPEN, STORY],
  },
  {
    id: 601150,
    name: ['Devil May Cry 5', 'ديفل ماي كراي 5'],
    line: [
      'Three hunters, one demon tree and very stylish fights.',
      'ثلاثة صيادين وشجرة شياطين وقتال غاية في الأناقة.',
    ],
    about: [
      'Devil May Cry 5 is a fast action game by Capcom. Dante, Nero and the mysterious V fight the demon king Urizen in Red Grave City, each with a different way to fight.',
      'ديفل ماي كراي 5 لعبة أكشن سريعة من Capcom. يقاتل دانتي ونيرو وفي الغامض ملك الشياطين يوريزن في مدينة ريد جريف، ولكل منهم أسلوب قتال مختلف.',
    ],
    points: [
      [
        'The better your combos, the higher your rank',
        "Nero's mechanical arms, each with its own power",
        'Music that grows with your fight',
      ],
      ['كلما تحسنت ضرباتك ارتفع تقييمك', 'أذرع نيرو الآلية ولكل منها قدرة', 'موسيقى تتصاعد مع قتالك'],
    ],
    gb: 35,
    adults: true,
    tags: [FIGHT],
  },
  {
    id: 329050,
    name: ['Devil May Cry 4 Special Edition', 'ديفل ماي كراي 4'],
    line: ['Nero and Dante, with three more characters to play.', 'نيرو ودانتي، وثلاث شخصيات أخرى تلعب بها.'],
    about: [
      'Devil May Cry 4 introduces Nero, a young knight with a demon arm who hunts Dante after an attack. The Special Edition also lets you play as Vergil, Trish and Lady.',
      'تقدم ديفل ماي كراي 4 نيرو، فارسًا شابًا بذراع شيطانية يطارد دانتي بعد هجوم. وتتيح النسخة الخاصة اللعب أيضًا بفيرجل وتريش وليدي.',
    ],
    points: [
      [
        'Five characters with different fighting styles',
        'Grab and throw enemies with the Devil Bringer',
        'A mode with very large groups of enemies',
      ],
      [
        'خمس شخصيات بأساليب قتال مختلفة',
        'أمسك الأعداء وارمهم بذراع الشيطان',
        'طور بمجموعات كبيرة جدًا من الأعداء',
      ],
    ],
    gb: 27,
    adults: true,
    tags: [FIGHT],
  },
  {
    id: 631510,
    name: ['Devil May Cry HD Collection', 'ديفل ماي كراي: المجموعة الأولى'],
    line: [
      'The first three Devil May Cry games in one package.',
      'أول ثلاثة أجزاء من ديفل ماي كراي في حزمة واحدة.',
    ],
    about: [
      "The HD Collection has Devil May Cry, Devil May Cry 2 and Devil May Cry 3 Special Edition. It is the way to see how Dante's story began.",
      'تضم المجموعة ديفل ماي كراي و2 و3 النسخة الخاصة. وهي الطريق لمعرفة كيف بدأت قصة دانتي.',
    ],
    points: [
      ['Three complete games', 'Swords, pistols and long combos', 'Sharper graphics than the originals'],
      ['ثلاث ألعاب كاملة', 'سيوف ومسدسات وضربات متتالية طويلة', 'رسومات أوضح من النسخ الأصلية'],
    ],
    gb: 12,
    adults: true,
    tags: [FIGHT],
  },
  {
    id: 220440,
    name: ['DmC: Devil May Cry', 'دي إم سي: ديفل ماي كراي'],
    line: ['A younger Dante in a city that wants to kill him.', 'دانتي أصغر سنًا في مدينة تريد قتله.'],
    about: [
      "DmC tells Dante's beginning again in a modern world. Demons control people through television and drinks, and Dante learns who he is and joins his brother Vergil against them.",
      'تحكي DmC بداية دانتي من جديد في عالم حديث. تتحكم الشياطين بالناس عبر التلفاز والمشروبات، ويعرف دانتي حقيقته وينضم إلى أخيه فيرجل ضدها.',
    ],
    points: [
      [
        'Angel and demon weapons that you change in the middle of a combo',
        'Streets that move and break to stop you',
        'A story apart from the other games',
      ],
      [
        'أسلحة ملائكية وشيطانية تبدّلها وسط الضربات',
        'شوارع تتحرك وتتكسر لتوقفك',
        'قصة منفصلة عن بقية الأجزاء',
      ],
    ],
    gb: 9,
    adults: true,
    tags: [FIGHT],
  },
  {
    id: 241930,
    name: ['Middle-earth: Shadow of Mordor', 'ميدل إيرث: شادو أوف موردور'],
    line: ['Enemies who remember you, in the land of Sauron.', 'أعداء يتذكرونك في أرض ساورون.'],
    about: [
      "Shadow of Mordor takes place before The Lord of the Rings. The ranger Talion is killed with his family, comes back joined to an elf spirit, and hunts Sauron's captains.",
      'تدور شادو أوف موردور قبل سيد الخواتم. يُقتل الحارس تاليون مع عائلته، ثم يعود مرتبطًا بروح جني ويطارد قادة ساورون.',
    ],
    points: [
      [
        'Orc captains who grow and take revenge',
        'Fast combat with sword, bow and dagger',
        'Turn enemies to your side',
      ],
      ['قادة أورك يكبرون وينتقمون', 'قتال سريع بالسيف والقوس والخنجر', 'حوّل الأعداء إلى جانبك'],
    ],
    gb: 44,
    adults: true,
    editions: [51209],
    tags: [OPEN, STORY, RPG],
  },
  {
    id: 356190,
    name: ['Middle-earth: Shadow of War', 'ميدل إيرث: شادو أوف وور'],
    line: [
      'Build an orc army and take the fortresses of Mordor.',
      'ابنِ جيشًا من الأورك وسيطر على حصون موردور.',
    ],
    about: [
      "Shadow of War continues the story of Talion. With a new Ring of Power he gathers orcs as followers and leads them in big attacks against Sauron's fortresses.",
      'تكمل شادو أوف وور قصة تاليون. بخاتم قوة جديد يجمع أتباعًا من الأورك ويقودهم في هجمات كبيرة على حصون ساورون.',
    ],
    points: [
      [
        'Sieges with your own army',
        'Followers who can save you or betray you',
        'Five large regions, and dragons to ride',
      ],
      ['حصارات بجيشك الخاص', 'أتباع قد ينقذونك أو يخونونك', 'خمس مناطق كبيرة وتنانين تركبها'],
    ],
    gb: 70,
    arabic: true,
    adults: true,
    editions: [156440, 281112],
    tags: [OPEN, STORY, RPG, ARABIC],
  },
  {
    id: 8190,
    name: ['Just Cause 2', 'جاست كوز 2'],
    line: ['A grapple, a parachute and a whole island to blow up.', 'خطاف ومظلة وجزيرة كاملة لتفجّرها.'],
    about: [
      'Just Cause 2 sends agent Rico Rodriguez to the island nation of Panau to find his old boss and bring down its dictator. The world is huge and almost everything explodes.',
      'ترسل جاست كوز 2 العميل ريكو رودريغيز إلى دولة باناو ليجد رئيسه القديم ويسقط ديكتاتورها. العالم ضخم وكل شيء تقريبًا ينفجر.',
    ],
    points: [
      [
        'Hook onto cars, planes and people',
        'Mountains, desert, jungle and cities',
        'Cars, boats, helicopters and jets',
      ],
      ['تعلّق بالسيارات والطائرات والأشخاص', 'جبال وصحراء وغابات ومدن', 'سيارات وقوارب ومروحيات وطائرات'],
    ],
    gb: 10,
    adults: true,
    tags: [OPEN],
  },
  {
    id: 225540,
    name: ['Just Cause 3', 'جاست كوز 3'],
    line: ['Free an island with explosives and a wingsuit.', 'حرّر جزيرة بالمتفجرات وبدلة الطيران.'],
    about: [
      'In Just Cause 3 Rico returns to his home, the Mediterranean islands of Medici, to free them from General Di Ravello. You choose how: tie, fly, shoot or blow things up.',
      'في جاست كوز 3 يعود ريكو إلى موطنه، جزر ميديتشي في البحر المتوسط، ليحررها من الجنرال دي رافيلو. وأنت تختار الطريقة: الربط أو الطيران أو التصويب أو التفجير.',
    ],
    points: [
      [
        'A wingsuit to fly between mountains',
        'More than 1,000 square kilometres to explore',
        'Tie objects together with your grapple',
      ],
      ['بدلة طيران للتحليق بين الجبال', 'أكثر من ألف كيلومتر مربع للاستكشاف', 'اربط الأشياء ببعضها بخطافك'],
    ],
    gb: 54,
    arabic: true,
    adults: true,
    editions: [83242],
    tags: [OPEN, ARABIC],
  },
  {
    id: 1659040,
    name: ['HITMAN World of Assassination', 'هيتمان: وورلد أوف أساسينيشن'],
    line: ['Become Agent 47 and plan the perfect kill.', 'كن العميل 47 وخطط للاغتيال المثالي.'],
    about: [
      'HITMAN World of Assassination joins the modern Hitman games in one. You enter large places such as a fashion show or a villa, change clothes to pass, and find your own way to the target.',
      'تجمع هيتمان: وورلد أوف أساسينيشن ألعاب هيتمان الحديثة في لعبة واحدة. تدخل أماكن كبيرة مثل عرض أزياء أو فيلا، وتبدّل ملابسك لتمر، وتجد طريقك إلى الهدف.',
    ],
    points: [
      [
        'Many ways to finish each mission',
        'Disguises, poison, accidents and more',
        'Freelancer: a mode with new targets each time',
      ],
      ['طرق كثيرة لإنهاء كل مهمة', 'تنكر وسم وحوادث وغيرها', 'طور Freelancer بأهداف جديدة كل مرة'],
    ],
    gb: 60,
    mac: true,
    adults: true,
    editions: [672746, 963308],
    tags: [],
  },
  {
    id: 6860,
    name: ['Hitman: Blood Money', 'هيتمان: بلود ماني'],
    line: [
      'The classic where accidents are the best weapon.',
      'الكلاسيكية التي تكون فيها الحوادث أفضل سلاح.',
    ],
    about: [
      "In Hitman: Blood Money someone is killing the agents of 47's agency, and he may be next. He goes to America and takes jobs at a theatre, a wedding and even the White House.",
      'في هيتمان: بلود ماني يقتل شخص ما عملاء وكالة 47 وقد يكون هو التالي. يذهب إلى أمريكا وينفذ مهام في مسرح وزفاف وحتى البيت الأبيض.',
    ],
    points: [
      [
        'Make a death look like an accident',
        'Spend your pay on better tools',
        'Be careful: witnesses make you famous',
      ],
      ['اجعل الموت يبدو حادثًا', 'أنفق أجرك على أدوات أفضل', 'احذر: الشهود يجعلونك معروفًا'],
    ],
    adults: true,
    tags: [],
  },
  {
    id: 6850,
    name: ['Hitman 2: Silent Assassin', 'هيتمان 2: سايلنت أساسن'],
    line: ['47 has retired, until his friend is taken.', 'العميل 47 اعتزل، حتى خُطف صديقه.'],
    about: [
      'Hitman 2: Silent Assassin is the second game from 2002. Agent 47 lives quietly in a church in Sicily until its priest is kidnapped, and he must go back to his old work.',
      'هيتمان 2: سايلنت أساسن هو الجزء الثاني من 2002. يعيش العميل 47 بهدوء في كنيسة في صقلية حتى يُخطف كاهنها، فيعود إلى عمله القديم.',
    ],
    points: [
      ['Missions from Russia to Japan and India', 'Get a rank for being quiet', 'Runs on older computers'],
      ['مهام من روسيا إلى اليابان والهند', 'احصل على تقييم كلما كنت صامتًا', 'تعمل على الأجهزة القديمة'],
    ],
    adults: true,
    tags: [],
  },
  {
    id: 247430,
    name: ['Hitman: Contracts', 'هيتمان: كونتراكتس'],
    line: ['Wounded in Paris, 47 remembers his old jobs.', 'مصابًا في باريس، يتذكر 47 مهامه القديمة.'],
    about: [
      'Hitman: Contracts is the darkest classic Hitman. Agent 47 has been shot, and while he fights for his life he sees past jobs again, some of them from the first game.',
      'هيتمان: كونتراكتس أكثر أجزاء هيتمان الكلاسيكية ظلمة. أُصيب العميل 47 بالرصاص، وبينما يصارع للبقاء يرى مهامه الماضية من جديد وبعضها من الجزء الأول.',
    ],
    points: [
      ['Twelve missions in rain, night and snow', 'Disguises and silent weapons', 'Runs on older computers'],
      ['اثنتا عشرة مهمة في المطر والليل والثلج', 'تنكر وأسلحة صامتة', 'تعمل على الأجهزة القديمة'],
    ],
    gb: 2,
    adults: true,
    tags: [],
  },
  {
    id: 9480,
    name: ['Saints Row 2', 'سينتس رو 2'],
    line: ['Take back the city of Stilwater, in your own way.', 'استعد مدينة ستيل ووتر بطريقتك.'],
    about: [
      'In Saints Row 2 you wake up in prison after years and find that other gangs own your city. You make your own character and bring the Third Street Saints back.',
      'في سينتس رو 2 تستيقظ في السجن بعد سنوات فتجد أن عصابات أخرى تملك مدينتك. تصنع شخصيتك وتعيد عصابة القديسين.',
    ],
    points: [
      [
        'Make a character exactly as you like',
        'Three gangs, each with its own story',
        'Crazy side jobs all over the city',
      ],
      ['اصنع شخصية كما تحب تمامًا', 'ثلاث عصابات لكل منها قصتها', 'مهام جانبية مجنونة في كل المدينة'],
    ],
    gb: 15,
    adults: true,
    tags: [OPEN],
  },
  {
    id: 55230,
    name: ['Saints Row: The Third', 'سينتس رو 3'],
    line: ['The gang is famous now, and nothing is normal.', 'العصابة مشهورة الآن، ولا شيء طبيعي.'],
    about: [
      'In Saints Row: The Third the Saints have become stars. The Syndicate attacks them and they land in a new city, Steelport, with no money and a lot of anger.',
      'في سينتس رو 3 أصبح القديسون نجومًا. تهاجمهم منظمة السنديكيت فيصلون إلى مدينة جديدة هي ستيلبورت بلا مال وبغضب كبير.',
    ],
    points: [
      ['Wild weapons and vehicles', 'Missions that never repeat the same joke', 'For adults who like a joke'],
      ['أسلحة ومركبات جنونية', 'مهام لا تكرر النكتة نفسها', 'للكبار الذين يحبون المزاح'],
    ],
    gb: 10,
    adults: true,
    tags: [OPEN],
  },
  {
    id: 403640,
    name: ['Dishonored 2', 'ديسأونرد 2'],
    line: ['Take back the throne, seen or unseen.', 'استعد العرش، ظاهرًا أو مخفيًا.'],
    about: [
      'Dishonored 2 lets you choose between Empress Emily and her father Corvo. A witch has taken the throne, and you go to the sunny city of Karnaca to find out how to stop her.',
      'تتيح لك ديسأونرد 2 الاختيار بين الإمبراطورة إيميلي ووالدها كورفو. استولت ساحرة على العرش، فتذهب إلى مدينة كارناكا المشمسة لتعرف كيف توقفها.',
    ],
    points: [
      [
        'Two heroes with different powers',
        'Finish it without killing anyone, if you can',
        'A house whose rooms move',
      ],
      ['بطلان بقدرات مختلفة', 'أنهِها دون قتل أحد إن استطعت', 'منزل تتحرك غرفه'],
    ],
    gb: 60,
    adults: true,
    editions: [111282],
    tags: [STORY],
  },
  {
    id: 614570,
    name: ['Dishonored: Death of the Outsider', 'ديسأونرد: ديث أوف ذا أوتسايدر'],
    line: ['One last job: kill a god.', 'مهمة أخيرة: اقتل كائنًا خارقًا.'],
    about: [
      'Death of the Outsider is a separate, shorter Dishonored game. Billie Lurk and her teacher Daud want to end the one who gives people their dark powers.',
      'ديث أوف ذا أوتسايدر لعبة ديسأونرد منفصلة وأقصر. تريد بيلي لورك ومعلمها داود إنهاء من يمنح الناس قدراتهم المظلمة.',
    ],
    points: [
      [
        "New powers, such as taking someone's face",
        'Side contracts with special conditions',
        'Does not need Dishonored 2',
      ],
      ['قدرات جديدة مثل أخذ وجه شخص آخر', 'عقود جانبية بشروط خاصة', 'لا تحتاج إلى ديسأونرد 2'],
    ],
    gb: 32,
    adults: true,
    editions: [164694],
    tags: [STORY],
  },
  {
    id: 2668510,
    name: ['Red Dead Redemption', 'ريد ديد ريدمبشن 1'],
    line: ['John Marston must hunt his old friends.', 'جون مارستون مجبر على مطاردة أصدقائه القدامى.'],
    about: [
      "Red Dead Redemption is the western that came before Red Dead Redemption 2. The government takes John Marston's family, and to get them back he must find the last men of his old gang.",
      'ريد ديد ريدمبشن هي لعبة الغرب التي سبقت الجزء الثاني. تحتجز الحكومة عائلة جون مارستون، ولاستعادتها عليه إيجاد آخر رجال عصابته القديمة.',
    ],
    points: [
      [
        'Deserts and towns from Texas to Mexico',
        'Horses, duels, hunting and cards',
        'Undead Nightmare, the zombie story, is included',
      ],
      ['صحارٍ وبلدات من تكساس إلى المكسيك', 'خيول ومبارزات وصيد وورق لعب', 'تضم قصة الزومبي Undead Nightmare'],
    ],
    gb: 12,
    adults: true,
    account: 'Rockstar Games',
    tags: [OPEN, STORY],
  },
];
