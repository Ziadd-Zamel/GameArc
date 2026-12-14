import type { AccountConfig, GiftDenomination, RegionOption } from "@/components/commerce/options";
import type { Artwork, PackageOption } from "@/components/commerce/types";
import type { LookupResult } from "@/components/ds/player-id";

/**
 * Data for the options preview. ISOLATED: nothing here is sent anywhere.
 *
 * Real (live catalogue, copied 2026-12-13):
 *  - PUBG Mobile UC and Prime packages: totals, bonus parts, prices and the POPULAR badge. "Best value" is worked
 *    out here from price per unit, as the API does, so only one package carries it.
 *  - The PlayStation regions (US, SA, AE), Valorant's regions and its region note.
 *  - Artwork: the PUBG and Valorant icons, and the one finished denomination card supplied so far
 *    (PlayStation · $20 · USA, from GameArc_GiftCards/1_Finished_Cards).
 *
 * Not supplied yet: PUBG's currency art (icon + small / medium / large). The package cards therefore show no art,
 * as they would in the store; the catalogue's fallback (the game icon) is deliberately not used.
 *
 * Simulated (labelled on the page): PlayStation amounts and prices (not in the catalogue yet), every
 * out-of-stock / unavailable / discount / first-purchase example, the long region list, the account fields of the
 * "other game" examples, the PUBG ID rule (the catalogue has no validation field yet) and the account lookup.
 */
export function getOptionsData(locale: string) {
  const ar = locale !== "en";
  const L = (a: string, e: string) => (ar ? a : e);

  const pubgIcon: Artwork = { src: "/review/square/pubg-mobile.webp", alt: "", width: 512, height: 512 };
  const valorantIcon: Artwork = { src: "/review/square/valorant.webp", alt: "", width: 512, height: 512 };
  /** The currency image supplied by the user on 2026-12-14, used for every package (one image for all sizes). */
  const gemArt: Artwork = { src: "/review/currency/gem.webp", alt: "", width: 238, height: 320 };
  const ps20Art: Artwork = { src: "/review/gift/amounts/playstation-20-usd-us.webp", alt: "", width: 1000, height: 1400 };

  /* ---------- PUBG Mobile (real) ---------- */
  const ucUnit = L("شدة", "UC");
  const uc = (total: number, bonus: number, price: number, badge?: PackageOption["badge"]): PackageOption => ({
    id: `uc${total}`,
    name: `${total} UC`,
    units: total,
    bonusUnits: bonus || null,
    unit: ucUnit,
    badge,
    price,
    inStock: true,
  });
  const ucRaw = [uc(60, 0, 57), uc(325, 25, 279), uc(660, 60, 555, "POPULAR"), uc(1800, 300, 1389), uc(3850, 850, 2775), uc(8100, 2100, 5549), uc(16200, 4200, 10999), uc(24300, 6300, 16499)];
  const best = ucRaw.reduce((a, b) => (b.units! / b.price > a.units! / a.price ? b : a));
  const ucPackages = ucRaw.map((p) => ({ ...p, bestValue: p === best && !p.badge }));

  const prime = (id: string, name: string, duration: string, price: number): PackageOption => ({ id, name, units: null, duration, price, inStock: true });
  const primePackages: PackageOption[] = [
    prime("p1", L("برايم", "Prime"), L("شهر واحد", "1 month"), 55),
    prime("p6", L("برايم", "Prime"), L("6 أشهر", "6 months"), 325),
    prime("p12", L("برايم", "Prime"), L("12 شهرًا", "12 months"), 649),
    prime("pp1", L("برايم بلس", "Prime Plus"), L("شهر واحد", "1 month"), 539),
  ];

  /* ---------- PlayStation (regions real; amounts and prices simulated) ---------- */
  const psRegions: RegionOption[] = [
    { code: "US", name: L("الولايات المتحدة", "United States"), currency: "USD", available: true },
    { code: "SA", name: L("السعودية", "Saudi Arabia"), currency: "SAR", available: true },
    { code: "AE", name: L("الإمارات", "United Arab Emirates"), currency: "AED", available: true },
  ];
  const amt = (region: string, face: number, price: number, extra: Partial<GiftDenomination> = {}): GiftDenomination => ({
    id: `${face}`,
    face,
    price,
    inStock: true,
    ...extra,
    ...(region === "US" && face === 20 ? { art: ps20Art } : {}),
  });
  const psAmounts: Record<string, { currency: string; options: GiftDenomination[] }> = {
    US: {
      currency: "USD",
      options: [amt("US", 10, 520), amt("US", 20, 1030), amt("US", 25, 1290), amt("US", 50, 2560, { badge: "POPULAR" }), amt("US", 75, 3830), amt("US", 100, 5100)],
    },
    SA: {
      currency: "SAR",
      options: [amt("SA", 20, 290), amt("SA", 50, 715, { badge: "POPULAR" }), amt("SA", 100, 1420), amt("SA", 200, 2830, { inStock: false })],
    },
    AE: {
      currency: "AED",
      options: [amt("AE", 20, 285), amt("AE", 50, 700), amt("AE", 100, 1390), amt("AE", 250, 3460)],
    },
  };

  /* ---------- Valorant (real) ---------- */
  const valorantRegions: RegionOption[] = [
    { code: "GLB", name: L("عالمي", "Global"), available: true },
    { code: "TR", name: L("تركيا", "Turkey"), currency: "TRY", available: true },
    { code: "EU", name: L("أوروبا", "Europe"), currency: "EUR", available: true },
    { code: "US", name: L("الولايات المتحدة", "United States"), currency: "USD", available: true },
  ];
  const valorantNote = L(
    "نقاط فالورانت تعمل فقط على حساب من نفس منطقة البطاقة. اختر منطقة حسابك.",
    "Valorant points only work on an account from the card's region. Choose your account's region.",
  );

  /* ---------- Long list (simulated, to show search) ---------- */
  const manyRegions: RegionOption[] = [
    { code: "EG", name: L("مصر", "Egypt"), currency: "EGP", available: true },
    { code: "SA", name: L("السعودية", "Saudi Arabia"), currency: "SAR", available: true },
    { code: "AE", name: L("الإمارات", "United Arab Emirates"), currency: "AED", available: true },
    { code: "MENA", name: L("الشرق الأوسط وشمال أفريقيا", "Middle East & North Africa"), currency: "USD", available: true },
    { code: "US", name: L("الولايات المتحدة", "United States"), currency: "USD", available: true },
    { code: "GB", name: L("المملكة المتحدة", "United Kingdom"), currency: "GBP", available: false },
    { code: "EU", name: L("أوروبا", "Europe"), currency: "EUR", available: true },
    { code: "TR", name: L("تركيا", "Turkey"), currency: "TRY", available: true },
    { code: "GLB", name: L("عالمي", "Global"), available: true },
  ];

  /* ---------- Account fields ---------- */
  const guide = {
    game: L("ببجي موبايل", "PUBG Mobile"),
    title: L("أين أجد رقم اللاعب في ببجي موبايل؟", "Where is my PUBG Mobile Player ID?"),
    linkLabel: L("أين أجد رقم اللاعب؟", "Where do I find my Player ID?"),
    // The approved kit board's wording for PUBG; to be confirmed and stored per game in the dashboard.
    steps: [L("افتح اللعبة واضغط على صورتك الشخصية.", "Open the game and tap your avatar."), L("انسخ الرقم الظاهر تحت اسمك.", "Copy the number under your name.")],
    format: L("أرقام فقط.", "Numbers only."),
  };
  const pubgAccount: AccountConfig = {
    lookup: true,
    guide,
    fields: [{ kind: "PLAYER_ID", label: L("رقم اللاعب", "Player ID"), placeholder: L("مثال: 5123456789", "e.g. 5123456789"), required: true, charset: "numeric", pattern: /^\d{5,12}$/, maxLength: 12, helper: L("أرقام فقط، من 5 إلى 12 رقمًا.", "Numbers only, 5 to 12 digits."), invalid: L("رقم غير صحيح: أرقام فقط، من 5 إلى 12 رقمًا.", "Invalid ID: numbers only, 5 to 12 digits.") }],
  };
  const zoneAccount: AccountConfig = {
    lookup: true,
    fields: [
      { kind: "USER_ID", label: L("معرّف المستخدم (User ID)", "User ID"), placeholder: "12345678", required: true, charset: "numeric", pattern: /^\d{6,12}$/, maxLength: 12 },
      { kind: "ZONE_ID", label: L("رقم المنطقة (Zone ID)", "Zone ID"), placeholder: "Zone ID", required: true, pattern: /^\d{3,6}$/, maxLength: 6 },
    ],
  };
  const serverAccount: AccountConfig = {
    lookup: false,
    fields: [
      { kind: "PLAYER_ID", label: L("رقم اللاعب (Player ID)", "Player ID"), placeholder: "UID", required: true, charset: "numeric", pattern: /^\d{6,12}$/, maxLength: 12 },
      {
        kind: "SERVER_SELECT",
        label: L("السيرفر", "Server"),
        placeholder: L("اختر السيرفر", "Choose a server"),
        required: true,
        options: [
          { value: "asia", label: "Asia" },
          { value: "europe", label: "Europe" },
          { value: "america", label: "America" },
        ],
      },
    ],
  };

  /** Simulated lookup: no provider is contacted. IDs ending in 0: not found; 9: service down; 8: network error. */
  const lookup = (id: string): Promise<LookupResult> =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        if (id.endsWith("8")) reject(new Error("simulated network error"));
        else if (id.endsWith("0")) resolve({ status: "notfound" });
        else if (id.endsWith("9")) resolve({ status: "unavailable" });
        else resolve({ status: "found", name: "ArcPlayer" });
      }, 1100),
    );

  return {
    L,
    pubg: { name: L("ببجي موبايل", "PUBG Mobile"), icon: pubgIcon, currencyArt: { icon: gemArt }, ucPackages, primePackages, account: pubgAccount },
    ps: { name: L("بطاقة بلايستيشن ستور", "PlayStation Store card"), regions: psRegions, amounts: psAmounts },
    valorant: { name: L("فالورانت", "Valorant"), icon: valorantIcon, regions: valorantRegions, note: valorantNote },
    manyRegions,
    zoneAccount,
    serverAccount,
    lookup,
  };
}
