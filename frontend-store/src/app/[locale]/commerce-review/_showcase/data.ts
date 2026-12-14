import type { Artwork, CatalogueCategory, CatalogueProduct, PackageOption, PaymentMethod, Region } from "@/components/commerce/types";

/**
 * Simulated data for the commerce review page. ISOLATED: nothing here is sent anywhere.
 * - Real (copied from the live catalogue on 2026-12-13): names, slugs, artwork files, top-up starting prices,
 *   regions and the PUBG Mobile, Free Fire and Valorant packages and their prices.
 * - Simulated: everything for gift card brands that are not in the catalogue yet (PlayStation, Steam, …), every
 *   discount, stock problem and promo shown as a state, order numbers, codes, player IDs and names.
 * Artwork marked `temporary` is the catalogue's current stand-in, not the final template.
 */

const img = (src: string, w: number, h: number, alt: string, temporary?: boolean): Artwork => ({ src, width: w, height: h, alt, temporary });

export function getData(locale: string) {
  const ar = locale !== "en";
  const L = (a: string, e: string) => (ar ? a : e);
  const R = (code: string): Region => {
    const names: Record<string, [string, string]> = {
      GLB: ["عالمي", "Global"],
      MENA: ["الشرق الأوسط وشمال أفريقيا", "Middle East & North Africa"],
      TR: ["تركيا", "Turkey"],
      EU: ["أوروبا", "Europe"],
      US: ["الولايات المتحدة", "United States"],
      SA: ["السعودية", "Saudi Arabia"],
      AE: ["الإمارات", "UAE"],
      EG: ["مصر", "Egypt"],
    };
    const n = names[code] ?? [code, code];
    return { code, name: ar ? n[0] : n[1] };
  };
  const p = (slug: string) => `/products/${slug}`;

  /* -------------------------------------------- Top-ups (real) -------------------------------------------- */
  const pubg: CatalogueProduct = {
    id: "pubg",
    slug: "pubg-mobile",
    kind: "TOPUP",
    name: L("ببجي موبايل", "PUBG Mobile"),
    href: p("pubg-mobile"),
    art: img("/review/topup/pubg-mobile.webp", 465, 620, L("شحن شدات ببجي موبايل", "PUBG Mobile UC top up")),
    category: { slug: "battle-royale", name: L("باتل رويال", "Battle Royale") },
    regions: [R("GLB")],
    fromPrice: 55,
    packageCount: 17,
    unitLabel: L("شدات UC", "UC"),
    promo: "bestseller",
  };
  const freeFire: CatalogueProduct = {
    id: "ff",
    slug: "free-fire",
    kind: "TOPUP",
    name: L("فري فاير", "Free Fire"),
    href: p("free-fire"),
    art: img("/review/topup/free-fire.webp", 600, 800, L("فري فاير", "Free Fire"), true),
    category: { slug: "battle-royale", name: L("باتل رويال", "Battle Royale") },
    regions: [R("GLB"), R("MENA")],
    fromPrice: 15,
    packageCount: 21,
    unitLabel: L("جواهر", "Diamonds"),
  };
  const delta: CatalogueProduct = {
    id: "delta",
    slug: "delta-force",
    kind: "TOPUP",
    name: L("دلتا فورس", "Delta Force"),
    href: p("delta-force"),
    art: img("/review/topup/delta-force.webp", 600, 800, L("دلتا فورس", "Delta Force"), true),
    category: { slug: "shooters", name: L("ألعاب التصويب", "Shooters") },
    regions: [R("GLB"), R("MENA")],
    fromPrice: 14,
    packageCount: 8,
    unitLabel: L("كوينز دلتا", "Delta Coins"),
  };
  const marvel: CatalogueProduct = {
    id: "marvel",
    slug: "marvel-rivals",
    kind: "TOPUP",
    name: L("مارفل رايفلز", "Marvel Rivals"),
    href: p("marvel-rivals"),
    art: img("/review/topup/marvel-rivals.webp", 600, 800, L("مارفل رايفلز", "Marvel Rivals"), true),
    category: { slug: "shooters", name: L("ألعاب التصويب", "Shooters") },
    regions: [R("GLB")],
    fromPrice: 50,
    packageCount: 6,
    unitLabel: L("لاتيس", "Lattice"),
    promo: "new",
  };
  const aoe: CatalogueProduct = {
    id: "aoe",
    slug: "age-of-empires-mobile",
    kind: "TOPUP",
    name: L("إيج أوف إمباير موبايل", "Age of Empires Mobile"),
    href: p("age-of-empires-mobile"),
    // The catalogue only has a square icon: the 3:4 frame shows it whole instead of cropping it.
    art: img("/review/square/age-of-empires-mobile.webp", 512, 512, L("إيج أوف إمباير موبايل", "Age of Empires Mobile")),
    category: { slug: "strategy", name: L("ألعاب الاستراتيجية", "Strategy") },
    regions: [R("GLB")],
    fromPrice: 60,
    packageCount: 7,
  };
  const genshin: CatalogueProduct = {
    id: "genshin",
    slug: "genshin-impact",
    kind: "TOPUP",
    name: L("جينشن إمباكت", "Genshin Impact"),
    href: p("genshin-impact"),
    art: null, // template not delivered
    category: { slug: "gacha-anime", name: L("الجاتشا والأنمي", "Gacha & Anime") },
    regions: [R("GLB")],
    fromPrice: 49, // simulated
    packageCount: 6,
  };
  const topups = [pubg, freeFire, delta, marvel, aoe, genshin];

  /* -------------------------------------------- Gift cards -------------------------------------------- */
  const valorant: CatalogueProduct = {
    id: "valorant",
    slug: "valorant",
    kind: "GIFT_CARD",
    name: L("فالورانت", "Valorant"),
    href: p("valorant"),
    // Real catalogue image is square: shown whole in the 5:7 frame until the 5:7 template arrives.
    art: img("/review/square/valorant.webp", 2048, 2048, L("نقاط فالورانت", "Valorant Points")),
    category: { slug: "shooters", name: L("ألعاب التصويب", "Shooters") },
    regions: [R("GLB"), R("TR"), R("EU"), R("US")],
    fromPrice: 145,
    packageCount: 24,
  };
  const gift = (id: string, nameAr: string, nameEn: string, regions: string[], from: number, face: [number, number, string], extra?: Partial<CatalogueProduct>): CatalogueProduct => ({
    id,
    slug: id,
    kind: "GIFT_CARD",
    name: L(nameAr, nameEn),
    href: p(id),
    art: null,
    category: { slug: "gift-cards", name: L("بطاقات الهدايا", "Gift Cards") },
    regions: regions.map(R),
    fromPrice: from,
    packageCount: 6,
    faceValue: { min: face[0], max: face[1], currency: face[2] },
    ...extra,
  });
  const playstation = gift("playstation-store", "بطاقات بلايستيشن", "PlayStation Store", ["US", "SA", "AE"], 520, [10, 100, "USD"], { promo: "bestseller" });
  const steam = gift("steam-wallet", "بطاقات ستيم", "Steam Wallet", ["US", "EU", "TR"], 265, [5, 100, "USD"]);
  const apple = gift("apple-gift-card", "بطاقات آبل (آيتونز)", "Apple Gift Card (iTunes)", ["US", "SA", "AE"], 520, [10, 100, "USD"]);
  const xbox = gift("xbox", "بطاقات إكس بوكس", "Xbox Gift Card", ["US"], 790, [15, 100, "USD"]);
  const roblox = gift("roblox", "روبلوكس", "Roblox", ["GLB", "US"], 520, [10, 50, "USD"]);
  const googlePlay = gift("google-play", "بطاقات جوجل بلاي", "Google Play Gift Card", ["US"], 270, [5, 50, "USD"]);
  const giftCards = [playstation, valorant, steam, apple, xbox, roblox];

  /* -------------------------------------------- State examples (simulated) -------------------------------------------- */
  const states = {
    discounted: { ...steam, id: "s-disc", compareAtPrice: 299 } as CatalogueProduct,
    discountedTopup: { ...freeFire, id: "s-disc-t", fromPrice: 13, compareAtPrice: 15 } as CatalogueProduct,
    unavailable: { ...xbox, id: "s-na", fromPrice: null, promo: undefined } as CatalogueProduct,
    unavailableTopup: { ...marvel, id: "s-na-t", fromPrice: null, promo: undefined } as CatalogueProduct,
    longTitle: {
      ...apple,
      id: "s-long",
      name: L("بطاقات آبل (آيتونز) للمتجر الأمريكي — رصيد لشراء التطبيقات والألعاب والاشتراكات", "Apple Gift Card (iTunes) for the US App Store — credit for apps, games and subscriptions"),
    } as CatalogueProduct,
    mixed: { ...pubg, id: "s-mixed", name: L("ببجي موبايل PUBG Mobile — النسخة العالمية Global", "PUBG Mobile ببجي — Global version النسخة العالمية"), promo: undefined } as CatalogueProduct,
    missing: { ...pubg, id: "s-missing", art: img("/review/does-not-exist.webp", 465, 620, L("صورة غير موجودة", "Missing image")), promo: undefined } as CatalogueProduct,
    exact: { ...googlePlay, id: "s-exact", name: L("جوجل بلاي 25 دولار", "Google Play $25"), packageCount: 1, fromPrice: 1350, faceValue: { min: 25, max: 25, currency: "USD" } } as CatalogueProduct,
    new: { ...googlePlay, id: "s-new", promo: "new" } as CatalogueProduct,
  };

  /* -------------------------------------------- Categories (real) -------------------------------------------- */
  const cat = (slug: string, nameAr: string, nameEn: string, count: number, file: string | null, descAr?: string, descEn?: string): CatalogueCategory => ({
    slug,
    name: L(nameAr, nameEn),
    href: `/categories/${slug}`,
    art: file ? img(`/review/category/${file}.webp`, 1080, 1350, L(nameAr, nameEn)) : null,
    productCount: count,
    description: descAr ? L(descAr, descEn!) : undefined,
  });
  const categories = [
    cat("battle-royale", "باتل رويال", "Battle Royale", 8, "battle-royale", "ألعاب الباتل رويال لها هدف واحد: أن تكون آخر من يبقى. اشحن ببجي موبايل وفري فاير وفورتنايت وغيرها برقم اللاعب، وادفع بالجنيه المصري.", "Battle royale is about one thing: being the last one standing. Top up PUBG Mobile, Free Fire, Fortnite and more with your Player ID, and pay in Egyptian pounds."),
    cat("shooters", "ألعاب التصويب", "Shooters", 7, "shooters"),
    cat("moba", "ألعاب موبا", "MOBA", 5, "moba"),
    cat("gacha-anime", "الجاتشا والأنمي", "Gacha & Anime", 11, "gacha-anime"),
    cat("survival", "ألعاب البقاء", "Survival", 4, "survival"),
    cat("strategy", "ألعاب الاستراتيجية", "Strategy", 2, "strategy"),
    cat("quick-competitive", "المنافسة السريعة", "Quick Competitive", 6, "quick-competitive"),
    cat("board-games", "ألعاب الطاولة والورق", "Board Games", 4, "board-games"),
    cat("casual", "ألعاب التسلية", "Casual", 8, "casual"),
    cat("gift-cards", "بطاقات الهدايا", "Gift Cards", 12, null),
  ];

  /* -------------------------------------------- Shortcuts -------------------------------------------- */
  const sq = (id: string, nameAr: string, nameEn: string, file: string | null) => ({
    id,
    name: L(nameAr, nameEn),
    href: p(id),
    art: file ? img(`/review/square/${file}.webp`, 512, 512, "") : null,
  });
  const shortcuts = [
    sq("pubg-mobile", "ببجي موبايل", "PUBG Mobile", "pubg-mobile"),
    sq("free-fire", "فري فاير", "Free Fire", "free-fire"),
    sq("valorant", "فالورانت", "Valorant", "valorant"),
    sq("age-of-empires-mobile", "إيج أوف إمباير", "Age of Empires", "age-of-empires-mobile"),
    sq("playstation-store", "بلايستيشن", "PlayStation", null),
    sq("xbox", "إكس بوكس", "Xbox", null),
    sq("steam-wallet", "ستيم", "Steam", null),
    sq("roblox", "روبلوكس", "Roblox", null),
    sq("apple-gift-card", "آبل", "Apple", null),
  ];
  const longShortcut = sq("mobile-legends-bang-bang", "موبايل ليجندز: بانج بانج", "Mobile Legends: Bang Bang", null);

  /* -------------------------------------------- Packages (real PUBG / Free Fire / Valorant) -------------------------------------------- */
  const uc = L("شدة", "UC");
  const pubgArt = img("/review/square/pubg-mobile.webp", 512, 512, "");
  const ucPack = (id: string, units: number, price: number, bonus?: string, extra?: Partial<PackageOption>): PackageOption => ({
    id,
    name: `${units.toLocaleString("en-US")} ${uc}`,
    units,
    unit: uc,
    bonusText: bonus ? L(`+${bonus} شدة هدية`, `+${bonus} UC bonus`) : null,
    price,
    inStock: true,
    art: pubgArt,
    ...extra,
  });
  const pubgUc: PackageOption[] = [
    ucPack("uc60", 60, 57),
    ucPack("uc325", 325, 279, "25"),
    ucPack("uc660", 660, 555, "60", { badge: "POPULAR" }),
    ucPack("uc1800", 1800, 1389, "300"),
    ucPack("uc3850", 3850, 2775, "850"),
    ucPack("uc8100", 8100, 5549, "2,100"),
    ucPack("uc16200", 16200, 10999, "4,200", { bestValue: true }),
    ucPack("uc24300", 24300, 16499, "6,300"),
  ];
  const prime = (id: string, nameAr: string, nameEn: string, durAr: string, durEn: string, price: number, extra?: Partial<PackageOption>): PackageOption => ({
    id,
    name: L(nameAr, nameEn),
    duration: L(durAr, durEn),
    units: null,
    price,
    inStock: true,
    art: pubgArt,
    ...extra,
  });
  const pubgPrime: PackageOption[] = [
    prime("p1", "برايم", "Prime", "شهر واحد", "1 month", 55),
    prime("p6", "برايم", "Prime", "6 أشهر", "6 months", 325),
    prime("p12", "برايم", "Prime", "12 شهرًا", "12 months", 649, { bestValue: true }),
    prime("pp1", "برايم بلس", "Prime Plus", "شهر واحد", "1 month", 539),
    prime("pp6", "برايم بلس", "Prime Plus", "6 أشهر", "6 months", 3249),
    prime("pp12", "برايم بلس", "Prime Plus", "12 شهرًا", "12 months", 6499),
  ];
  const ffArt = img("/review/square/free-fire.webp", 512, 512, "");
  const dia = L("جوهرة", "Diamonds");
  const ffPack = (units: number, price: number, extra?: Partial<PackageOption>): PackageOption => ({ id: `ff${units}`, name: `${units} ${dia}`, units, unit: dia, price, inStock: true, art: ffArt, ...extra });
  const freeFirePacks: PackageOption[] = [ffPack(25, 15), ffPack(100, 56), ffPack(210, 125), ffPack(310, 165), ffPack(520, 275), ffPack(1060, 545), ffPack(2180, 1095), ffPack(5600, 2710, { bestValue: true }), ffPack(11500, 5585)];
  const vp = L("نقطة", "VP");
  const vpPack = (units: number, price: number, extra?: Partial<PackageOption>): PackageOption => ({ id: `vp${units}`, name: `${units} VP`, units, unit: vp, price, inStock: true, ...extra });
  const valorantTr = [vpPack(375, 145), vpPack(825, 295), vpPack(1700, 585), vpPack(2925, 995), vpPack(4325, 1440), vpPack(8900, 2865, { bestValue: true })];
  // Gift card denominations: simulated (PlayStation US is not in the catalogue yet).
  const usd = (n: number, price: number, extra?: Partial<PackageOption>): PackageOption => ({ id: `ps${n}`, name: `$${n}`, units: n, unit: "USD", price, inStock: true, ...extra });
  const psDenoms = [usd(10, 520), usd(20, 1030), usd(25, 1290), usd(50, 2560, { badge: "POPULAR" }), usd(75, 3830), usd(100, 5100)];

  // State examples on real PUBG packages (states simulated).
  const pkgStates: PackageOption[] = [
    ucPack("st-def", 60, 57),
    ucPack("st-hover", 325, 279, "25"),
    ucPack("st-focus", 660, 555, "60"),
    ucPack("st-sel", 1800, 1389, "300"),
    ucPack("st-disc", 3850, 2499, "850", { compareAtPrice: 2775 }),
    ucPack("st-out", 8100, 5549, "2,100", { inStock: false }),
    ucPack("st-na", 16200, 10999, "4,200", { unavailable: true }),
    ucPack("st-new", 24300, 16499, "6,300", { badge: "LIMITED" }),
  ];

  /* -------------------------------------------- Payment (real methods via Cashly) -------------------------------------------- */
  const wallet = L("محفظة إلكترونية", "Mobile wallet");
  const payments: PaymentMethod[] = [
    { id: "vodafone-cash", name: L("فودافون كاش", "Vodafone Cash"), kind: wallet },
    { id: "etisalat-cash", name: L("اتصالات كاش", "Etisalat Cash"), kind: wallet },
    { id: "orange-cash", name: L("أورنچ كاش", "Orange Cash"), kind: wallet },
    { id: "we-pay", name: L("وي باي", "WE Pay"), kind: wallet },
    { id: "instapay", name: "InstaPay", kind: L("تحويل بنكي فوري", "Instant bank transfer") },
  ];

  /* -------------------------------------------- Content (real PUBG Mobile content) -------------------------------------------- */
  const content = {
    description: L(
      "اشحن شدات ببجي موبايل (UC) مباشرة إلى حسابك برقم اللاعب (ID). بدون كلمة مرور وبدون تسجيل دخول، فقط رقم الآيدي.",
      "Top up PUBG Mobile UC straight to your account with your Player ID. No password and no login: just your ID.",
    ),
    steps: ar
      ? ["افتح ببجي موبايل، اضغط على صورتك أعلى اليسار وانسخ رقم اللاعب.", "الصق الرقم في خانة رقم اللاعب في هذه الصفحة.", "اختر باقة الشدات وأكمل الدفع.", "ارجع إلى اللعبة: تُضاف الشدات إلى رصيدك. أعد تشغيل اللعبة إذا لم تظهر بعد."]
      : ["Open PUBG Mobile, tap your avatar at the top left and copy your Player ID.", "Paste the ID in the Player ID field on this page.", "Choose a UC package and complete the payment.", "Go back to the game: the UC is added to your balance. Restart the game if you don’t see it yet."],
    faqs: ar
      ? [
          { q: "أين أجد رقم اللاعب (ID)؟", a: "افتح ببجي موبايل واضغط على صورتك أعلى يسار الشاشة الرئيسية لفتح ملفك الشخصي. رقم اللاعب هو الرقم الظاهر تحت اسمك، انسخه والصقه في صفحة الطلب." },
          { q: "هل تحتاجون كلمة المرور؟", a: "لا. نحتاج رقم اللاعب فقط. لا تشارك كلمة المرور أو بيانات الدخول مع أي أحد، ولا معنا نحن." },
          { q: "هل يعمل الشحن مع BGMI أو نسخة كوريا؟", a: "لا. هذا الشحن لحسابات ببجي موبايل النسخة العالمية فقط، ولا يعمل مع BGMI (الهند) أو نسخ كوريا وفيتنام وتايوان." },
        ]
      : [
          { q: "Where do I find my Player ID?", a: "Open PUBG Mobile and tap your avatar at the top left of the lobby to open your profile. Your Player ID is the number shown under your name. Copy it and paste it at checkout." },
          { q: "Do you need my password?", a: "No. We only need your Player ID. Never share your password or game login with anyone, including us." },
          { q: "Does it work with BGMI or the Korean version?", a: "No. This top-up is for PUBG Mobile Global accounts only. It doesn't work with BGMI (India) or the Korea, Vietnam and Taiwan versions." },
        ],
    rich: L(
      "ببجي موبايل هي نسخة الموبايل من لعبة PLAYERUNKNOWN’S BATTLEGROUNDS: يهبط حتى 100 لاعب بالمظلات على الخريطة، يجمعون الأسلحة والمعدات ويتقاتلون حتى يبقى لاعب أو فريق واحد.\n\nالشدات (UC) هي العملة المميزة في اللعبة. يمكنك استخدامها في:\n• شراء الرويال باس وفتح مكافآته مع كل مستوى\n• الحصول على الأزياء وسكنات الأسلحة والمركبات والحركات\n• فتح الصناديق والمشاركة في الفعاليات المحدودة",
      "PUBG Mobile is the mobile version of PLAYERUNKNOWN’S BATTLEGROUNDS: up to 100 players parachute onto the map, gather weapons and gear, and fight until one player or squad is left.\n\nUC is the game's premium currency. You can use it to:\n• buy the Royal Pass and unlock its rewards at every level\n• get outfits, weapon skins, vehicles and emotes\n• open crates and join limited events",
    ),
    regionNote: L("لحسابات ببجي موبايل النسخة العالمية فقط. لا يعمل مع BGMI (الهند) أو نسخ كوريا وفيتنام وتايوان.", "For PUBG Mobile Global accounts only. Not for BGMI (India) or the Korea, Vietnam and Taiwan versions."),
    note: L("تأكد من رقم اللاعب (ID) قبل الدفع. الشدات التي تُرسل إلى رقم خاطئ تصل إلى ذلك الحساب ولا يمكن استرجاعها.", "Double-check your Player ID before you pay. UC sent to a wrong ID goes to that account and cannot be taken back."),
    valorantNote: L("نقاط فالورانت تعمل فقط على الحسابات من نفس منطقة البطاقة. اختر منطقة حسابك.", "Valorant points only work on accounts from the same region as the card. Pick your account's region."),
  };

  return {
    ar,
    L,
    R,
    topups,
    giftCards,
    allProducts: [pubg, valorant, freeFire, playstation, delta, steam, marvel, apple, aoe, xbox, genshin, roblox, googlePlay],
    p: { pubg, freeFire, delta, marvel, aoe, genshin, valorant, playstation, steam, apple, xbox, roblox, googlePlay },
    states,
    categories,
    shortcuts,
    longShortcut,
    packages: { pubgUc, pubgPrime, freeFirePacks, valorantTr, psDenoms, pkgStates },
    payments,
    content,
    banners: {
      pubg: img("/review/banner/pubg-mobile.jpg", 1920, 600, L("ببجي موبايل: اشحن شداتك برقم اللاعب", "PUBG Mobile: top up your UC with your Player ID")),
      freeFire: img("/review/banner/free-fire.webp", 1920, 600, L("فري فاير", "Free Fire"), true),
    },
  };
}

export type ShowcaseData = ReturnType<typeof getData>;
