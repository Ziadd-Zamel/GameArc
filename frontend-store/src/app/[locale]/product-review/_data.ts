import type { PdpProduct } from "@/components/commerce/pdp";
import type {
  CatalogueProduct,
  PackageOption,
} from "@/components/commerce/types";

/**
 * Data for the product page preview. ISOLATED: nothing here is sent anywhere.
 * - Real (from the live catalogue, copied 2026-12-13): PUBG Mobile's name, banner, art, region, UC and Prime
 *   packages with their prices, bonuses and badges, the Player ID rules, steps, FAQs, notes and description, and the
 *   payment methods (via Cashly).
 * - Simulated: the related products' prices for brands not in the catalogue yet (gift cards, Wuthering Waves).
 */
export function getPdpData(locale: string) {
  const ar = locale !== "en";
  const L = (a: string, e: string) => (ar ? a : e);
  const n = (v: number) => v.toLocaleString("en-US");
  const pubgArt = {
    src: "/review/square/pubg-mobile.webp",
    alt: "",
    width: 512,
    height: 512,
  };

  const uc = (
    id: string,
    units: number,
    price: number,
    bonus?: string,
    extra?: Partial<PackageOption>,
  ): PackageOption => ({
    id,
    name: `${n(units)} ${L("شدة", "UC")}`,
    bonusText: bonus ? L(`+${bonus} شدة هدية`, `+${bonus} UC bonus`) : null,
    price,
    inStock: true,
    art: pubgArt,
    ...extra,
  });
  const prime = (
    id: string,
    a: string,
    e: string,
    da: string,
    de: string,
    price: number,
    extra?: Partial<PackageOption>,
  ): PackageOption => ({
    id,
    name: L(a, e),
    duration: L(da, de),
    price,
    inStock: true,
    art: pubgArt,
    ...extra,
  });

  const product: PdpProduct = {
    name: L("ببجي موبايل", "PUBG Mobile"),
    category: {
      name: L("باتل رويال", "Battle Royale"),
      href: "/categories/battle-royale",
    },
    region: L("عالمي", "Global"),
    description: L(
      "اشحن شدات ببجي موبايل (UC) مباشرة إلى حسابك برقم اللاعب (ID). بدون كلمة مرور وبدون تسجيل دخول، فقط رقم الآيدي.",
      "Top up PUBG Mobile UC straight to your account with your Player ID. No password and no login: just your ID.",
    ),
    regionNote: L(
      "لحسابات ببجي موبايل النسخة العالمية فقط. لا يعمل مع BGMI (الهند) أو نسخ كوريا وفيتنام وتايوان.",
      "For PUBG Mobile Global accounts only. Not for BGMI (India) or the Korea, Vietnam and Taiwan versions.",
    ),
    note: L(
      "تأكد من رقم اللاعب (ID) قبل الدفع. الشدات التي تُرسل إلى رقم خاطئ تصل إلى ذلك الحساب ولا يمكن استرجاعها.",
      "Double-check your Player ID before you pay. UC sent to a wrong ID goes to that account and cannot be taken back.",
    ),
    banner: {
      src: "/review/banner/pubg-mobile.jpg",
      alt: L(
        "ببجي موبايل: اشحن شداتك برقم اللاعب",
        "PUBG Mobile: top up your UC with your Player ID",
      ),
      width: 1920,
      height: 600,
    },
    art: {
      src: "/review/topup/pubg-mobile.webp",
      alt: L("شحن شدات ببجي موبايل", "PUBG Mobile UC top up"),
      width: 465,
      height: 620,
    },
    groups: [
      {
        id: "uc",
        title: L("شدات UC", "UC"),
        options: [
          uc("uc60", 60, 57),
          uc("uc325", 325, 279, "25"),
          uc("uc660", 660, 555, "60", { badge: "POPULAR" }),
          uc("uc1800", 1800, 1389, "300"),
          uc("uc3850", 3850, 2775, "850"),
          uc("uc8100", 8100, 5549, "2,100"),
          uc("uc16200", 16200, 10999, "4,200", { bestValue: true }),
          uc("uc24300", 24300, 16499, "6,300"),
        ],
      },
      {
        id: "prime",
        title: L("برايم", "Prime"),
        options: [
          prime("p1", "برايم", "Prime", "شهر واحد", "1 month", 55),
          prime("p6", "برايم", "Prime", "6 أشهر", "6 months", 325),
          prime("p12", "برايم", "Prime", "12 شهرًا", "12 months", 649, {
            bestValue: true,
          }),
          prime("pp1", "برايم بلس", "Prime Plus", "شهر واحد", "1 month", 539),
          prime("pp6", "برايم بلس", "Prime Plus", "6 أشهر", "6 months", 3249),
          prime(
            "pp12",
            "برايم بلس",
            "Prime Plus",
            "12 شهرًا",
            "12 months",
            6499,
          ),
        ],
      },
    ],
    steps: ar
      ? [
          "افتح ببجي موبايل، اضغط على صورتك أعلى اليسار وانسخ رقم اللاعب.",
          "الصق الرقم في خانة رقم اللاعب في هذه الصفحة.",
          "اختر باقة الشدات وأكمل الدفع.",
          "ارجع إلى اللعبة: تُضاف الشدات إلى رصيدك. أعد تشغيل اللعبة إذا لم تظهر بعد.",
        ]
      : [
          "Open PUBG Mobile, tap your avatar at the top left and copy your Player ID.",
          "Paste the ID in the Player ID field on this page.",
          "Choose a UC package and complete the payment.",
          "Go back to the game: the UC is added to your balance. Restart the game if you don’t see it yet.",
        ],
    faqs: ar
      ? [
          {
            q: "أين أجد رقم اللاعب (ID)؟",
            a: "افتح ببجي موبايل واضغط على صورتك أعلى يسار الشاشة الرئيسية لفتح ملفك الشخصي. رقم اللاعب هو الرقم الظاهر تحت اسمك، انسخه والصقه في صفحة الطلب.",
          },
          {
            q: "هل تحتاجون كلمة المرور؟",
            a: "لا. نحتاج رقم اللاعب فقط. لا تشارك كلمة المرور أو بيانات الدخول مع أي أحد، ولا معنا نحن.",
          },
          {
            q: "هل يعمل الشحن مع BGMI أو نسخة كوريا؟",
            a: "لا. هذا الشحن لحسابات ببجي موبايل النسخة العالمية فقط، ولا يعمل مع BGMI (الهند) أو نسخ كوريا وفيتنام وتايوان.",
          },
        ]
      : [
          {
            q: "Where do I find my Player ID?",
            a: "Open PUBG Mobile and tap your avatar at the top left of the lobby to open your profile. Your Player ID is the number shown under your name. Copy it and paste it at checkout.",
          },
          {
            q: "Do you need my password?",
            a: "No. We only need your Player ID. Never share your password or game login with anyone, including us.",
          },
          {
            q: "Does it work with BGMI or the Korean version?",
            a: "No. This top-up is for PUBG Mobile Global accounts only. It doesn't work with BGMI (India) or the Korea, Vietnam and Taiwan versions.",
          },
        ],
    about: L(
      "ببجي موبايل هي نسخة الموبايل من لعبة PLAYERUNKNOWN’S BATTLEGROUNDS: يهبط حتى 100 لاعب بالمظلات على الخريطة، يجمعون الأسلحة والمعدات ويتقاتلون حتى يبقى لاعب أو فريق واحد.\n\nالشدات (UC) هي العملة المميزة في اللعبة. يمكنك استخدامها في:\n• شراء الرويال باس وفتح مكافآته مع كل مستوى\n• الحصول على الأزياء وسكنات الأسلحة والمركبات والحركات\n• فتح الصناديق والمشاركة في الفعاليات المحدودة",
      "PUBG Mobile is the mobile version of PLAYERUNKNOWN’S BATTLEGROUNDS: up to 100 players parachute onto the map, gather weapons and gear, and fight until one player or squad is left.\n\nUC is the game's premium currency. You can use it to:\n• buy the Royal Pass and unlock its rewards at every level\n• get outfits, weapon skins, vehicles and emotes\n• open crates and join limited events",
    ),
    payments: ar
      ? ["فودافون كاش", "اتصالات كاش", "أورنچ كاش", "وي باي", "InstaPay"]
      : ["Vodafone Cash", "Etisalat Cash", "Orange Cash", "WE Pay", "InstaPay"],
  };

  const topup = (
    id: string,
    a: string,
    e: string,
    src: string,
    w: number,
    h: number,
    from: number,
  ): CatalogueProduct => ({
    id,
    slug: id,
    kind: "TOPUP",
    regions: [],
    name: L(a, e),
    href: `/products/${id}`,
    art: { src, alt: L(a, e), width: w, height: h },
    fromPrice: from,
  });
  const gift = (
    id: string,
    a: string,
    e: string,
    from: number,
  ): CatalogueProduct => ({
    id,
    slug: id,
    kind: "GIFT_CARD",
    regions: [],
    name: L(a, e),
    href: `/products/${id}`,
    art: {
      src: `/review/gift/${id}.webp`,
      alt: L(a, e),
      width: 1059,
      height: 1486,
    },
    fromPrice: from,
  });
  const related: { kind: "topup" | "gift"; item: CatalogueProduct }[] = [
    {
      kind: "topup",
      item: topup(
        "wuthering-waves",
        "ويذرينغ ويفز",
        "Wuthering Waves",
        "/review/topup/wuthering-waves.webp",
        1221,
        1288,
        50,
      ),
    },
    {
      kind: "topup",
      item: topup(
        "age-of-empires-mobile",
        "إيج أوف إمباير موبايل",
        "Age of Empires Mobile",
        "/review/square/age-of-empires-mobile.webp",
        512,
        512,
        60,
      ),
    },
    {
      kind: "gift",
      item: gift("playstation", "بطاقات بلايستيشن", "PlayStation Store", 520),
    },
    { kind: "gift", item: gift("steam", "بطاقات ستيم", "Steam Wallet", 265) },
    {
      kind: "gift",
      item: gift("xbox", "بطاقات إكس بوكس", "Xbox Gift Card", 790),
    },
  ];

  return { product, related, L };
}
