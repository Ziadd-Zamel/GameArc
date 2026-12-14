"use client";

import { useCallback, useState } from "react";
import { CommerceProvider } from "@/components/commerce/i18n";
import {
  AccountPanel,
  GiftCardOptions,
  GiftDenominationCards,
  RegionSelect,
  PackageOptions,
  type AccountStatus,
  type GiftDenomination,
  type OptionForce,
} from "@/components/commerce/options";
import { usePdpText } from "@/components/commerce/pdp";
import { Price } from "@/components/commerce/price";
import type { PackageOption } from "@/components/commerce/types";
import { Button } from "@/components/ds/button";
import { FieldMessage } from "@/components/ds/field";
import { PlayerIdSteps, PopoverSpecimen } from "@/components/ds/float";
import type { GameIdState, GameIdTexts } from "@/components/ds/player-id";
import { DsRoot } from "@/components/ds/root";
import { Tabs } from "@/components/ds/tabs";
import { Link } from "@/i18n/navigation";
import { getOptionsData } from "./_data";
import { Devices, Section, State, States } from "./_frame";

type Data = ReturnType<typeof getOptionsData>;

/** The Player ID wording of the product page, plus the network error line the kit field now supports. */
function useIdTexts(L: Data["L"]): GameIdTexts {
  const base = usePdpText().id;
  return {
    ...base,
    invalid: L("صيغة الرقم غير صحيحة.", "That ID isn't in the right format."),
    required: L("اكتب رقم اللاعب أولًا.", "Enter your Player ID first."),
    unavailable: L(
      "خدمة التحقق من الحساب غير متاحة الآن. يمكنك المتابعة برقمك.",
      "Account checking is unavailable right now. You can continue with your ID.",
    ),
    error: L(
      "تعذّر الاتصال بخدمة التحقق. تأكد من اتصالك.",
      "We couldn't reach the account check. Check your connection.",
    ),
  };
}

/* ------------------------------------------------ 1. Packages + purchase flow ------------------------------------------------ */

/**
 * The purchase flow as the product page will use it: packages can be chosen first; the buy button stays active and
 * says what is still missing. Nothing is sent: the last step only shows a preview notice.
 */
function PurchaseDemo({ data }: { data: Data }) {
  const { L, pubg, lookup } = data;
  const texts = useIdTexts(L);
  const [pkg, setPkg] = useState<string>();
  const [account, setAccount] = useState<AccountStatus>({
    state: "empty",
    complete: false,
  });
  const [msg, setMsg] = useState<{ error?: string; helper?: string }>({});
  const onStatus = useCallback((s: AccountStatus) => setAccount(s), []);
  const all = [...pubg.ucPackages, ...pubg.primePackages];
  const chosen = all.find((p) => p.id === pkg);
  const buy = () => {
    if (!chosen)
      return setMsg({ error: L("اختر باقة أولًا.", "Choose a package first.") });
    if (!account.complete)
      return setMsg({
        error:
          account.state === "notfound"
            ? L(
                "لم نجد هذا الحساب. صحّح رقم اللاعب.",
                "We couldn't find that account. Please correct the Player ID.",
              )
            : account.state === "ready" || account.state === "checking"
              ? L(
                  "اضغط «تحقق» للتأكد من الحساب.",
                  "Press “Verify” to check the account.",
                )
              : L("اكتب رقم اللاعب.", "Enter your Player ID."),
      });
    setMsg({
      helper: L(
        "معاينة فقط: لم يُرسل أي طلب أو دفع.",
        "Preview only: no order or payment was sent.",
      ),
    });
  };
  const cards = (list: PackageOption[], label: string) => (
    <PackageOptions
      currencyArt={pubg.currencyArt}
      label={label}
      packages={list}
      value={pkg}
      onValueChange={(v) => {
        setPkg(v);
        setMsg({});
      }}
    />
  );
  return (
    <div className="rv-flow">
      <Tabs
        label={L("نوع الباقة", "Package type")}
        variant="pills"
        defaultValue="uc"
        moreLabels={{
          start: L("السابق", "Previous"),
          end: L("التالي", "Next"),
        }}
        items={[
          {
            value: "uc",
            label: L("شدات UC", "UC"),
            content: cards(
              pubg.ucPackages,
              L("اختر كمية الشدات", "Choose your UC"),
            ),
          },
          {
            value: "prime",
            label: L("برايم", "Prime"),
            content: cards(
              pubg.primePackages,
              L("اختر الاشتراك", "Choose a membership"),
            ),
          },
        ]}
      />
      <AccountPanel
        game={pubg}
        title={L("بيانات الشحن", "Top-up details")}
        config={pubg.account}
        texts={texts}
        lookup={lookup}
        onStatusChange={onStatus}
      />
      <div className="rv-buy">
        <div className="rv-buy__total">
          <span className="rv-buy__label">{L("الإجمالي", "Total")}</span>
          {chosen ? (
            <Price amount={chosen.price} size="lg" />
          ) : (
            <span className="rv-buy__none">—</span>
          )}
        </div>
        <Button variant="primary" size="lg" onClick={buy}>
          {L("اشحن الآن", "Top up now")}
        </Button>
      </div>
      <FieldMessage id="rv-buy-msg" {...msg} live />
    </div>
  );
}

function PackagesSection({ data }: { data: Data }) {
  const { L, pubg } = data;
  const uc = pubg.ucPackages;
  const two = [uc[1], uc[2]];
  const f = (value: string, state: OptionForce["state"]): OptionForce => ({
    value,
    state,
  });
  const sim = L("محاكاة", "Simulated");
  return (
    <Section
      n={1}
      title={L("بطاقات باقات الشحن", "Top-up package cards")}
      lead={L(
        "الكمية الإجمالية هي الأبرز والوحدة أصغر منها، ثم الأساس والهدية بلون ليموني خفيف، والسعر في شريط بعرض البطاقة. مؤشر الاختيار هو زر الاختيار المعتمد، والشارة صغيرة في مكان ثابت. يمكن اختيار الباقة قبل كتابة رقم اللاعب؛ زر الشراء يقول ما الناقص.",
        "The total amount leads with a smaller unit, then the base and the bonus in a light lime tint, and the price in a full-width band. The indicator is the approved kit radio and the badge is small and always in the same place. Packages can be chosen before the Player ID; the buy button says what is missing.",
      )}
      data={L(
        "حقيقي: باقات ببجي موبايل (الإجمالي، الهدية، السعر، شارة «الأكثر طلبًا»)، و«أفضل قيمة» محسوبة من سعر الوحدة. صورة العملة هي الصورة التي أرسلتها، مستخدمة لكل الباقات. البطاقة تقبل أيضًا صورة مختلفة للباقات الصغيرة والمتوسطة والكبيرة.",
        "Real: PUBG Mobile packages (total, bonus, price, the Popular badge); “Best value” is worked out from price per unit. The currency image is the one you supplied, used for every package. The card can also take a different image for small, medium and large packages.",
      )}
    >
      <Devices
        L={L}
        desktop={<PurchaseDemo data={data} />}
        phone={<PurchaseDemo data={data} />}
      />
      <States L={L}>
        <State name={L("عادي", "Default")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={two}
          />
        </State>
        <State name={L("مرور المؤشر", "Hover")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={two}
            force={f(two[0].id, "hover")}
          />
        </State>
        <State name={L("ضغط", "Pressed")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={two}
            force={f(two[0].id, "pressed")}
          />
        </State>
        <State name={L("تركيز لوحة المفاتيح", "Keyboard focus")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={two}
            force={f(two[0].id, "focus")}
          />
        </State>
        <State name={L("محدد", "Selected")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={two}
            value={two[1].id}
          />
        </State>
        <State name={L("أفضل قيمة · محدد", "Best value · selected")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={[uc[6], uc[7]]}
            value={uc[6].id}
          />
        </State>
        <State name={L("بخصم", "Discounted")} sim={sim}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={[
              { ...uc[3], compareAtPrice: 1490 },
              { ...uc[4], compareAtPrice: 2990 },
            ]}
            value={uc[4].id}
          />
        </State>
        <State
          name={L(
            "نفدت الكمية · غير متاح في المنطقة",
            "Out of stock · not in this region",
          )}
          sim={sim}
        >
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={[
              { ...uc[3], inStock: false },
              { ...uc[5], unavailable: true },
            ]}
          />
        </State>
        <State
          name={L("بدون هدية · هدية أول شحنة", "No bonus · first top-up bonus")}
          sim={L("الثانية محاكاة", "Second is simulated")}
        >
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={[
              uc[0],
              {
                ...uc[2],
                id: "first",
                bonusUnits: null,
                badge: "NEW",
                units: 600,
                bonusText: L("+600 شدة لأول شحنة", "+600 UC first top-up"),
              },
            ]}
          />
        </State>
        <State name={L("اشتراكات", "Memberships")}>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الاشتراكات", "Memberships")}
            packages={pubg.primePackages.slice(2)}
            value="p12"
          />
        </State>
        <State
          name={L(
            "أسماء طويلة، تصاريح وعضويات بلا كمية",
            "Long names, passes and memberships with no quantity",
          )}
          sim={sim}
          wide
        >
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={[
              uc[2],
              {
                id: "elite-plus",
                name: L(
                  "ترقية الرويال باس إلى إيليت باس بلس",
                  "Royal Pass upgrade to Elite Pass Plus",
                ),
                units: null,
                price: 1949,
                inStock: true,
              },
              {
                id: "weekly",
                name: L("العضوية الأسبوعية", "Weekly membership"),
                units: null,
                duration: L("7 أيام", "7 days"),
                price: 95,
                inStock: true,
                badge: "POPULAR",
              },
              {
                id: "monthly",
                name: L("العضوية الشهرية", "Monthly membership"),
                units: null,
                duration: L("30 يومًا", "30 days"),
                price: 449,
                inStock: true,
              },
            ]}
            value="elite-plus"
          />
        </State>
        <State name={L("تحميل (نفس المقاس)", "Loading (same size)")} wide>
          <PackageOptions
            currencyArt={pubg.currencyArt}
            label={L("الباقات", "Packages")}
            packages={uc.slice(0, 4)}
            loading
          />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 2. Gift card amounts ------------------------------------------------ */

function GiftDemo({ data }: { data: Data }) {
  const { L, ps } = data;
  return (
    <GiftCardOptions
      brand={ps.name}
      regions={ps.regions}
      amounts={ps.amounts}
      defaultRegion="US"
      amountLabel={L("اختر قيمة البطاقة", "Choose the card value")}
    />
  );
}

function DenomsSection({ data }: { data: Data }) {
  const { L, ps } = data;
  const us = ps.amounts.US.options;
  const usR = { code: "US", name: L("الولايات المتحدة", "United States") };
  const f = (value: string, state: OptionForce["state"]): OptionForce => ({
    value,
    state,
  });
  const sim = L("محاكاة", "Simulated");
  const cards = (
    options: GiftDenomination[],
    extra: {
      value?: string;
      force?: OptionForce;
      currency?: string;
      code?: string;
      loading?: boolean;
    } = {},
  ) => (
    <GiftDenominationCards
      label={L("قيمة البطاقة", "Card value")}
      brand={ps.name}
      region={extra.code ? { code: extra.code, name: extra.code } : usR}
      currency={extra.currency ?? "USD"}
      options={options}
      value={extra.value}
      force={extra.force}
      loading={extra.loading}
    />
  );
  return (
    <Section
      n={2}
      title={L("بطاقات فئات بطاقات الهدايا", "Gift card amount cards")}
      lead={L(
        "نفس إطار باقات الشحن: نفس مؤشر الاختيار وشريط السعر والسلوك. صورة البطاقة 5:7 كاملة وثابتة الحجم دون تدوير. القيمة بعملة البطاقة واضحة، وسعر البيع بالجنيه في الشريط. تغيير المنطقة يحدّث الفئات ويلغي الاختيار إن لم يكن متاحًا. جرّب: اختر 75$ ثم غيّر المنطقة إلى السعودية.",
        "The same frame as the top-up packages: the same indicator, price band and behaviour. The 5:7 card is whole, the same size and upright. The face value is in the card's currency; the EGP price is in the band. Changing region updates the amounts and clears a choice the new region doesn't sell. Try it: choose $75, then switch to Saudi Arabia.",
      )}
      data={L(
        "حقيقي: مناطق بلايستيشن وصورة «بلايستيشن 20$ أمريكا» الجاهزة (الوحيدة المسلَّمة لفئة بعينها). باقي الفئات لا صورة لها بعد، فتظهر بلاطة بسيطة بعلم المنطقة واسم البطاقة؛ قالب «$00 / FLAG» لا يظهر للعملاء أبدًا. محاكاة: الفئات وأسعارها (غير موجودة في الكتالوج بعد).",
        "Real: the PlayStation regions and the finished “PlayStation $20 USA” card (the only amount-specific art delivered). Other amounts have no art yet, so they show a plain tile with the region flag and the card name; the “$00 / FLAG” template is never shown to customers. Simulated: the amounts and prices (not in the catalogue yet).",
      )}
    >
      <Devices
        L={L}
        desktop={<GiftDemo data={data} />}
        phone={<GiftDemo data={data} />}
      />
      <States L={L}>
        <State
          name={L("بصورة الفئة · محدد", "With amount art · selected")}
          sim={L("السعر محاكاة", "Price simulated")}
        >
          {cards([us[0], us[1]], { value: us[1].id })}
        </State>
        <State name={L("مرور المؤشر", "Hover")}>
          {cards([us[1], us[2]], { force: f(us[1].id, "hover") })}
        </State>
        <State name={L("ضغط", "Pressed")}>
          {cards([us[1], us[2]], { force: f(us[1].id, "pressed") })}
        </State>
        <State name={L("تركيز لوحة المفاتيح", "Keyboard focus")}>
          {cards([us[2], us[3]], { force: f(us[2].id, "focus") })}
        </State>
        <State name={L("بخصم · محدد", "Discounted · selected")} sim={sim}>
          {cards([{ ...us[3], compareAtPrice: 2790 }, us[4]], {
            value: us[3].id,
          })}
        </State>
        <State
          name={L(
            "نفدت الكمية · غير متاح في المنطقة",
            "Out of stock · not in this region",
          )}
          sim={sim}
        >
          {cards([
            { ...us[4], inStock: false },
            { ...us[5], unavailable: true },
          ])}
        </State>
        <State
          name={L("عملات وقيم طويلة", "Other currencies, long values")}
          sim={sim}
          wide
        >
          <div className="rv-cols">
            {cards([{ id: "e", face: 100, price: 5600, inStock: true }], {
              currency: "EUR",
              code: "EU",
            })}
            {cards([{ id: "g", face: 50, price: 3250, inStock: true }], {
              currency: "GBP",
              code: "GB",
            })}
            {cards([{ id: "s", face: 500, price: 7090, inStock: true }], {
              currency: "SAR",
              code: "SA",
            })}
            {cards([{ id: "a", face: 1000, price: 13850, inStock: true }], {
              currency: "AED",
              code: "AE",
            })}
          </div>
        </State>
        <State name={L("تحميل (نفس المقاس)", "Loading (same size)")} wide>
          {cards(us.slice(0, 4), { loading: true })}
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 3. Region ------------------------------------------------ */

function RegionsDemo({ data }: { data: Data }) {
  const { L, ps, valorant } = data;
  const [a, setA] = useState<string>();
  const [b, setB] = useState("GLB");
  return (
    <div className="rv-stack">
      <RegionSelect
        regions={ps.regions}
        value={a}
        onValueChange={setA}
        label={L("منطقة البطاقة", "Card region")}
      />
      <RegionSelect
        regions={valorant.regions}
        value={b}
        onValueChange={setB}
        note={valorant.note}
        label={L("منطقة الحساب", "Account region")}
      />
    </div>
  );
}

function RegionsSection({ data }: { data: Data }) {
  const { L, ps, manyRegions } = data;
  const [many, setMany] = useState<string>();
  const [selected, setSelected] = useState("SA");
  const noop = () => {};
  return (
    <Section
      n={3}
      title={L("اختيار الدولة والمنطقة", "Country and region selector")}
      lead={L(
        "حقل الاختيار المعتمد في نظام التصميم، مع علم الدولة (أو كرة أرضية لـ«عالمي»، وعلم الاتحاد الأوروبي لأوروبا، ورمز إقليمي لـ«الشرق الأوسط») والعملة. قائمة طويلة = بحث. منطقة واحدة = تُختار تلقائيًا دون حقل. تحذير التوافق يأتي من إعداد المنتج، ولا يُستنتج من موقع العميل.",
        "The approved kit select, with the country's flag (a globe for Global, the EU flag for Europe, an area mark for MENA) and the currency. A long list gets search. One region is chosen automatically, with no field. The compatibility warning comes from the product's settings, never from the customer's location.",
      )}
      data={L(
        "حقيقي: مناطق بلايستيشن وفالورانت وملاحظة فالورانت. محاكاة: القائمة الطويلة وحالة «غير متاح» فيها.",
        "Real: the PlayStation and Valorant regions and Valorant's note. Simulated: the long list and its unavailable entry.",
      )}
    >
      <Devices
        L={L}
        desktop={<RegionsDemo data={data} />}
        phone={<RegionsDemo data={data} />}
      />
      <States L={L}>
        <State name={L("فارغ", "Empty")}>
          <RegionSelect regions={ps.regions} onValueChange={noop} />
        </State>
        <State name={L("محدد", "Selected")}>
          <RegionSelect
            regions={ps.regions}
            value={selected}
            onValueChange={setSelected}
          />
        </State>
        <State
          name={L("منطقة واحدة: تُختار تلقائيًا", "One region: chosen for you")}
        >
          <RegionSelect regions={[ps.regions[0]]} onValueChange={noop} />
        </State>
        <State name={L("تحذير توافق الحساب", "Account compatibility warning")}>
          <RegionSelect
            regions={data.valorant.regions}
            value="TR"
            onValueChange={noop}
            note={data.valorant.note}
          />
        </State>
        <State
          name={L(
            "قائمة طويلة مع بحث (تفاعلي)",
            "Long list with search (interactive)",
          )}
          sim={L("محاكاة", "Simulated")}
        >
          <RegionSelect
            regions={manyRegions}
            value={many}
            onValueChange={setMany}
          />
        </State>
        <State
          name={L(
            "القائمة مفتوحة · خيار غير متاح",
            "Menu open · an unavailable option",
          )}
          sim={L("محاكاة", "Simulated")}
        >
          <RegionSelect
            regions={manyRegions}
            value="SA"
            onValueChange={noop}
            previewOpen
          />
        </State>
        <State name={L("تحميل", "Loading")}>
          <RegionSelect regions={[]} onValueChange={noop} loading />
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ 4. Player ID ------------------------------------------------ */

function PlayerSection({ data }: { data: Data }) {
  const { L, pubg, lookup, zoneAccount, serverAccount } = data;
  const texts = useIdTexts(L);
  const title = L("بيانات الشحن", "Top-up details");
  const other = {
    name: L("لعبة أخرى (إعداد تجريبي)", "Another game (sample setup)"),
    icon: data.valorant.icon,
  };
  const panel = (
    <AccountPanel
      game={pubg}
      title={title}
      config={pubg.account}
      texts={texts}
      lookup={lookup}
    />
  );
  const states: {
    state: GameIdState;
    name: string;
    value?: string;
    found?: string;
  }[] = [
    { state: "empty", name: L("فارغ", "Empty") },
    {
      state: "invalid",
      name: L("صيغة غير صحيحة", "Invalid format"),
      value: "512",
    },
    {
      state: "checking",
      name: L("جارٍ التحقق", "Verifying"),
      value: "5123456781",
    },
    {
      state: "found",
      name: L("تم التحقق", "Verified"),
      value: "5123456781",
      found: "ArcPlayer",
    },
    {
      state: "notfound",
      name: L("الحساب غير موجود", "Account not found"),
      value: "5123456780",
    },
    {
      state: "unavailable",
      name: L("خدمة التحقق متوقفة", "Verification service down"),
      value: "5123456789",
    },
    {
      state: "error",
      name: L("خطأ في الشبكة أو الخادم", "Network or server error"),
      value: "5123456788",
    },
  ];
  return (
    <Section
      n={4}
      title={L(
        "إدخال رقم اللاعب والتحقق منه",
        "Player ID input and verification",
      )}
      lead={L(
        "حقل رقم اللاعب وزر «تحقق» المعتمدان، على السطح الملوّن الخاص بالحقول فيظهر الحقل بوضوح. «أين أجد رقم اللاعب؟» تفتح نافذة منبثقة (ورقة سفلية على الهاتف). الحقول تأتي من إعداد المنتج: رقم لاعب، معرّف مستخدم + رقم منطقة، أو سيرفر من قائمة. لعبة بلا تحقق = لا زر تحقق ولا ادعاء بالتحقق. جرّب: رقم ينتهي بـ0 = غير موجود، بـ9 = الخدمة متوقفة، بـ8 = خطأ شبكة.",
        "The approved Player ID field and Verify button, on the kit's tinted field surface so the field reads clearly. “Where do I find my Player ID?” opens a popover (a bottom sheet on phones). Fields come from the product's settings: a Player ID, a User ID + Zone ID, or a server from a list. A game without lookup gets no Verify button and no “verified” claim. Try it: an ID ending in 0 = not found, 9 = service down, 8 = network error.",
      )}
      data={L(
        "حقيقي: أيقونة ببجي ونص المساعدة المعتمد في لوحة النظام. محاكاة: التحقق من الحساب (لا يوجد في الواجهة الخلفية، ولا اتصال بأي مزود)، وقاعدة 5–12 رقمًا (الكتالوج لا يخزّن قواعد تحقق بعد)، وإعدادات «اللعبة الأخرى». لا صورة توضيحية لأنها لم تُسلَّم.",
        "Real: the PUBG icon and the help wording approved on the kit board. Simulated: the account lookup (the backend has none; no provider is contacted), the 5–12 digit rule (the catalogue stores no validation rules yet) and the “other game” setups. No screenshot, because none was delivered.",
      )}
    >
      <Devices L={L} desktop={panel} phone={panel} />
      <States L={L}>
        {states.map((s) => (
          <State key={s.state} name={s.name}>
            <AccountPanel
              game={pubg}
              title={title}
              config={pubg.account}
              texts={texts}
              lookup={lookup}
              defaultValue={s.value}
              demo={{ state: s.state, name: s.found }}
            />
          </State>
        ))}
        <State
          name={L("لعبة بلا تحقق: الصيغة فقط", "No lookup: format check only")}
          sim={L("إعداد تجريبي", "Sample setup")}
        >
          <AccountPanel
            game={other}
            title={title}
            config={serverAccount}
            texts={texts}
            defaultValue="51234567"
          />
        </State>
        <State
          name={L("معرّف مستخدم + رقم منطقة", "User ID + Zone ID")}
          sim={L("إعداد تجريبي", "Sample setup")}
        >
          <AccountPanel
            game={other}
            title={title}
            config={zoneAccount}
            texts={texts}
            lookup={lookup}
          />
        </State>
        <State
          name={L(
            "مساعدة «أين أجد رقم اللاعب؟»",
            "“Where do I find my Player ID?” help",
          )}
        >
          <PopoverSpecimen
            title={pubg.account.guide!.title}
            closeLabel={L("إغلاق", "Close")}
            width="md"
            arrow="top"
          >
            <PlayerIdSteps
              config={pubg.account.guide!}
              formatLabel={L("الصيغة:", "Format:")}
            />
          </PopoverSpecimen>
        </State>
      </States>
    </Section>
  );
}

/* ------------------------------------------------ Page ------------------------------------------------ */

export function OptionsReview({ locale }: { locale: string }) {
  const en = locale === "en";
  const data = getOptionsData(locale);
  const { L } = data;
  return (
    <CommerceProvider locale={locale}>
      <DsRoot dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
        <div className="rv">
          <header className="rv-top">
            <div className="rv-top__in">
              <div>
                <p className="rv-top__kicker">
                  {L(
                    "نظام تصميم GameArc · معاينة داخلية",
                    "GameArc design system · internal preview",
                  )}
                </p>
                <h1 className="rv-top__title">
                  {L("مكونات صفحة المنتج", "Product page components")}
                </h1>
                <p className="rv-top__lead">
                  {L(
                    "أربعة مكونات فقط للموافقة البصرية، مبنية على مكونات نظام التصميم المعتمدة. لا يُرسل أي شيء من هذه الصفحة: لا طلبات ولا دفع ولا تحقق حقيقي.",
                    "Four components only, for visual approval, built on the approved kit. Nothing on this page is sent anywhere: no orders, no payments, no real lookups.",
                  )}
                </p>
              </div>
              <nav
                className="rv-top__nav"
                aria-label={L("المكونات", "Components")}
              >
                <a href="#c1">1</a>
                <a href="#c2">2</a>
                <a href="#c3">3</a>
                <a href="#c4">4</a>
                <Link
                  href="/options-review"
                  locale={en ? "ar" : "en"}
                  className="rv-top__lang"
                >
                  {en ? "العربية" : "English"}
                </Link>
              </nav>
            </div>
          </header>
          <main className="rv-main">
            <PackagesSection data={data} />
            <DenomsSection data={data} />
            <RegionsSection data={data} />
            <PlayerSection data={data} />
          </main>
        </div>
      </DsRoot>
    </CommerceProvider>
  );
}
