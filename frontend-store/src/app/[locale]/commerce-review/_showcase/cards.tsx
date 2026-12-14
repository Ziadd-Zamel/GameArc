"use client";

import { Crosshair, Gift, Swords, Trophy } from "lucide-react";
import { useState } from "react";
import {
  CategoryCard,
  CategoryRow,
  type CategoryCardVariant,
} from "@/components/commerce/category-card";
import {
  PackageOptions,
  PackageOptionsSkeleton,
} from "@/components/commerce/options";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/commerce/product-card";
import { ProductRow } from "@/components/commerce/product-row";
import { CollectionGrid } from "@/components/commerce/section";
import {
  Shortcut,
  ShortcutGrid,
  ShortcutRail,
  type ShortcutTreatment,
} from "@/components/commerce/shortcut";
import type { ShowcaseData } from "./data";
import { Block, grid2, grid3, grid4, Section, Tagged } from "./ui";

const GRID_SIZES =
  "(min-width: 1100px) 210px, (min-width: 840px) 25vw, (min-width: 560px) 33vw, 50vw";
const CELL_SIZES = "(min-width: 768px) 200px, 45vw";

/* ------------------------------------------------ 1 · Gift cards ------------------------------------------------ */

export function GiftSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const comps: ["footer" | "inset" | "minimal", string, string][] = [
    [
      "footer",
      L("أ · بطاقة بتذييل", "A · Footer card"),
      L(
        "الصورة كاملة العرض فوق جسم أبيض: الاسم، المناطق والقيم الاسمية، ثم السعر. أكثر شكل تقليدي ووضوحًا.",
        "Full-bleed artwork over a white body: name, regions and face values, then the price. The most conventional and clearest.",
      ),
    ],
    [
      "inset",
      L("ب · بطاقة بإطار داخلي", "B · Inset card"),
      L(
        "الصورة داخل إطار بهامش 6px وزوايا متداخلة (18 / 12). القيمة الاسمية أعلى الاسم، والسعر مع زر سهم في الأسفل.",
        "Artwork inset by 6px with nested radii (18 / 12). Face value above the name, price with a go button at the bottom.",
      ),
    ],
    [
      "minimal",
      L("ج · الصورة هي البطاقة", "C · Artwork as the card"),
      L(
        "لا يوجد إطار: البطاقة الفنية نفسها هي الشيء، والاسم والسعر تحتها. الأكثر هدوءًا ويترك العمل الفني يتكلم.",
        "No container: the artwork itself is the object, with the name and price beneath. The calmest; lets the artwork speak.",
      ),
    ],
  ];
  return (
    <Section
      id="gift"
      title={L("١ · بطاقات الهدايا", "1 · Gift card cards")}
      intro={L(
        "نفس المحتوى في الاقتراحات الثلاثة. الصور 5:7 لم تُسلّم بعد: البدائل المخططة تحمل الاسم والنسبة، وصورة فالورانت المربعة الحقيقية تظهر كاملة بلا قص. القيمة الاسمية (USD) منفصلة عن سعر البيع بالجنيه. «من» للمنتجات متعددة الفئات فقط.",
        "Identical content across the three proposals. 5:7 artwork isn't delivered yet: the striped stand-ins carry the name and ratio, and the real square Valorant image is shown whole, never cropped. Face value (USD) is separate from the EGP selling price. “From” only for multi-denomination products.",
      )}
    >
      {comps.map(([c, title, note]) => (
        <Block key={c} title={title} note={note}>
          <CollectionGrid kind="gift" label={title}>
            {d.giftCards.map((p, i) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  variant={c}
                  sizes={GRID_SIZES}
                  favorite={i === 0 ? "pressed" : true}
                />
              </li>
            ))}
          </CollectionGrid>
        </Block>
      ))}
    </Section>
  );
}

/* ------------------------------------------------ 2 · Top-ups ------------------------------------------------ */

export function TopupSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const comps: ["clean" | "cta" | "panel", string, string][] = [
    [
      "clean",
      L("أ · بطاقة نظيفة قابلة للنقر", "A · Clean clickable card"),
      L(
        "البطاقة كلها رابط واحد. الصورة 3:4 بلا أي عنصر فوقها، والاسم والسعر «من» تحتها. أقرب لمتاجر الشحن الكبرى وأسرع في المسح.",
        "The whole card is one link. 3:4 artwork with nothing on it, name and “from” price beneath. Closest to the big top-up stores and fastest to scan.",
      ),
    ],
    [
      "cta",
      L("ب · بطاقة بزر واضح", "B · Card with a visible action"),
      L(
        "نفس الرابط الواحد، لكن يظهر زر «اشحن الآن» دائمًا (ليس عند المرور فقط). يكلف مساحة رأسية أكبر.",
        "Same single link, but a “Top up” button is always visible (never hover-only). Costs more vertical space.",
      ),
    ],
    [
      "panel",
      L("ج · لوحة كحلية مدمجة", "C · Fused navy panel"),
      L(
        "الصورة تلتحم بلوحة كحلية والسعر بالليموني. الأكثر تميزًا بصريًا؛ يُستخدم في قسم مميز لا في كل الشبكات.",
        "The artwork fuses into a navy panel with a lime price. The most distinctive; meant for a featured shelf, not every grid.",
      ),
    ],
  ];
  return (
    <Section
      id="topup"
      title={L("٢ · بطاقات الشحن", "2 · Top-up cards")}
      intro={L(
        "بطاقة واحدة لكل لعبة، لا لكل باقة. صور ببجي الحقيقية؛ فري فاير ودلتا فورس ومارفل بدائل الكتالوج الحالية (موسومة «مؤقتة»). إيج أوف إمباير لها أيقونة مربعة فقط فتظهر كاملة داخل الإطار 3:4. جينشن بلا صورة بعد.",
        "One card per game, never per package. Real PUBG artwork; Free Fire, Delta Force and Marvel are the catalogue's current stand-ins (labelled “temporary”). Age of Empires only has a square icon, so it is shown whole in the 3:4 frame. Genshin has no artwork yet.",
      )}
    >
      {comps.map(([c, title, note]) => (
        <Block key={c} title={title} note={note}>
          <CollectionGrid kind="topup" label={title}>
            {d.topups.map((p, i) => (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  variant={c}
                  sizes={GRID_SIZES}
                  showTemporary
                  favorite={
                    c === "cta" ? (i === 0 ? "pressed" : true) : undefined
                  }
                  priority={c === "clean" && i < 2}
                />
              </li>
            ))}
          </CollectionGrid>
        </Block>
      ))}
    </Section>
  );
}

/* ------------------------------------------------ 3 · Categories ------------------------------------------------ */

export function CategorySection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const cats = d.categories.slice(0, 5);
  const comps: [CategoryCardVariant, string, string][] = [
    [
      "cover",
      L(
        "أ · غلاف سينمائي، العنوان فوق الصورة",
        "A · Cinematic cover, title over the art",
      ),
      L(
        "العنوان على تدرج داكن في الحافة السفلية فقط. يعمل لأن صور التصنيفات مصممة بمساحة سفلية هادئة.",
        "Title on a dark scrim along the lower edge only. Works because the category artwork is designed with a quiet lower area.",
      ),
    ],
    [
      "caption",
      L("ب · العنوان تحت الصورة", "B · Title beneath"),
      L(
        "الصورة نظيفة تمامًا والعنوان في المنتصف تحتها. أكثر أمانًا لو اختلفت الصور.",
        "The artwork stays fully clean, centred title beneath. Safer if artwork varies.",
      ),
    ],
    [
      "framed",
      L("ج · بلاطة بإطار وسهم", "C · Framed tile with a chevron"),
      L(
        "نفس عائلة بطاقة الهدايا (ب): إطار داخلي، العنوان والعدد مع سهم انتقال.",
        "Same family as gift card B: inset frame, title and count with a go chevron.",
      ),
    ],
  ];
  return (
    <Section
      id="category"
      title={L("٣ · بطاقات التصنيفات", "3 · Category cards")}
      intro={L(
        "صور التصنيفات الحقيقية 4:5 (1080×1350). «بطاقات الهدايا» بلا صورة بعد.",
        "Real 4:5 category artwork (1080×1350). “Gift Cards” has no artwork yet.",
      )}
    >
      {comps.map(([c, title, note]) => (
        <Block key={c} title={title} note={note}>
          <CollectionGrid kind="category" label={title}>
            {cats.map((cat) => (
              <li key={cat.slug}>
                <CategoryCard
                  category={cat}
                  variant={c}
                  sizes={GRID_SIZES}
                  showCount
                />
              </li>
            ))}
          </CollectionGrid>
        </Block>
      ))}
      <Block title={L("أشكال إضافية", "Supporting formats")}>
        <div className={grid2}>
          <Tagged name={L("بلاطة مدمجة", "Compact tile")}>
            <ul className="m-0 grid list-none grid-cols-4 gap-3 p-0">
              {d.categories.slice(5, 9).map((c) => (
                <li key={c.slug}>
                  <CategoryCard category={c} variant="tile" sizes="96px" />
                </li>
              ))}
            </ul>
          </Tagged>
          <Tagged
            name={L("بلاطة بأيقونة (بدون صورة)", "Icon tile (no artwork)")}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <CategoryCard
                variant="icon"
                category={{
                  slug: "gift-cards",
                  name: L("بطاقات الهدايا", "Gift Cards"),
                  href: "/categories/gift-cards",
                  art: null,
                  productCount: 12,
                }}
                icon={<Gift />}
                showCount
              />
              <CategoryCard
                variant="icon"
                category={{
                  slug: "shooters",
                  name: L("ألعاب التصويب", "Shooters"),
                  href: "/categories/shooters",
                  art: null,
                  productCount: 7,
                }}
                icon={<Crosshair />}
                showCount
              />
              <CategoryCard
                variant="icon"
                category={{
                  slug: "moba",
                  name: L("ألعاب موبا", "MOBA"),
                  href: "/categories/moba",
                  art: null,
                  productCount: 5,
                }}
                icon={<Swords />}
                showCount
              />
              <CategoryCard
                variant="icon"
                category={{
                  slug: "quick-competitive",
                  name: L("المنافسة السريعة", "Quick Competitive"),
                  href: "/categories/quick-competitive",
                  art: null,
                  productCount: 6,
                }}
                icon={<Trophy />}
                showCount
              />
            </div>
          </Tagged>
          <Tagged
            name={L(
              "صف تنقل أفقي (الحالي محدد)",
              "Horizontal nav row (current marked)",
            )}
          >
            <nav aria-label={L("التصنيفات", "Categories")}>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {d.categories.slice(0, 4).map((c, i) => (
                  <li key={c.slug}>
                    <CategoryRow category={c} showCount current={i === 1} />
                  </li>
                ))}
              </ul>
            </nav>
          </Tagged>
          <Tagged name={L("تصنيف مميز", "Featured category")}>
            <CategoryCard
              variant="featured"
              category={d.categories[0]}
              cta={L("تصفح الألعاب", "Browse games")}
              sizes="(min-width: 640px) 220px, 90vw"
            />
          </Tagged>
        </div>
      </Block>
      <Block title={L("الحالات", "States")}>
        <div className={grid4}>
          <Tagged name={L("مرور", "Hover")}>
            <CategoryCard
              category={cats[1]}
              variant="cover"
              sizes={CELL_SIZES}
              force="hover"
            />
          </Tagged>
          <Tagged name={L("تركيز", "Focus")}>
            <CategoryCard
              category={cats[1]}
              variant="framed"
              sizes={CELL_SIZES}
              force="focus"
            />
          </Tagged>
          <Tagged name={L("بلا صورة", "No artwork")}>
            <CategoryCard
              category={d.categories[9]}
              variant="cover"
              sizes={CELL_SIZES}
              showCount
            />
          </Tagged>
          <Tagged name={L("اسم طويل", "Long name")}>
            <CategoryCard
              category={{
                ...cats[3],
                name: L(
                  "ألعاب الجاتشا والأنمي وتقمص الأدوار",
                  "Gacha, Anime and Role-Playing Games",
                ),
              }}
              variant="caption"
              sizes={CELL_SIZES}
              showCount
            />
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 4 · Shortcuts ------------------------------------------------ */

export function ShortcutSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const treatments: [ShortcutTreatment, string][] = [
    ["clean", L("أ · نظيف (ظل خفيف)", "A · Clean (soft shadow)")],
    ["outline", L("ب · حد محايد", "B · Neutral outline")],
    ["accent", L("ج · حد ليموني", "C · Lime outline")],
  ];
  const [sel, setSel] = useState("free-fire");
  return (
    <Section
      id="shortcut"
      title={L("٤ · الاختصارات الدائرية", "4 · Circular shortcuts")}
      intro={L(
        "المصدر مربع 1:1 ويُقص دائريًا بالإطار فقط. أهداف لمس لا تقل عن 64px، الاسم على سطرين كحد أقصى. لا حدود ذهبية.",
        "1:1 sources, masked to a circle by the frame only. Touch targets of at least 64px, names on two lines at most. No gold borders.",
      )}
    >
      {treatments.map(([tr, title]) => (
        <Block key={tr} title={title}>
          <ShortcutRail
            items={d.shortcuts}
            label={title}
            treatment={tr}
            size={80}
            selectedId={tr === "outline" ? sel : undefined}
          />
        </Block>
      ))}
      <Block
        title={L("الأحجام 64 / 80 / 96 / 112", "Sizes 64 / 80 / 96 / 112")}
      >
        <div className="flex flex-wrap items-end gap-4">
          {([64, 80, 96, 112] as const).map((s) => (
            <Shortcut
              key={s}
              item={d.shortcuts[0]}
              size={s}
              treatment="outline"
            />
          ))}
        </div>
      </Block>
      <Block title={L("الحالات", "States")}>
        <div className="flex flex-wrap items-start gap-4">
          <Tagged name={L("عادي", "Default")}>
            <Shortcut item={d.shortcuts[1]} />
          </Tagged>
          <Tagged name={L("مرور", "Hover")}>
            <Shortcut item={d.shortcuts[1]} force="hover" />
          </Tagged>
          <Tagged name={L("تركيز", "Focus")}>
            <Shortcut item={d.shortcuts[1]} force="focus" />
          </Tagged>
          <Tagged name={L("محدد", "Selected")}>
            <Shortcut item={d.shortcuts[1]} selected />
          </Tagged>
          <Tagged name={L("بلا صورة", "Missing image")}>
            <Shortcut item={d.shortcuts[4]} />
          </Tagged>
          <Tagged name={L("اسم طويل", "Long name")}>
            <Shortcut item={d.longShortcut} />
          </Tagged>
        </div>
        <p className="t-caption mt-4 mb-0">
          {L(
            "للتجربة: المحدد في الشريط (ب) يتغير هنا →",
            "To try: the selected one in rail B changes here →",
          )}{" "}
          {d.shortcuts.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              className="ds-btn me-1"
              data-variant={sel === s.id ? "secondary" : "outline"}
              data-size="sm"
              aria-pressed={sel === s.id}
              onClick={() => setSel(s.id)}
            >
              <span className="ds-btn__label">{s.name}</span>
            </button>
          ))}
        </p>
      </Block>
      <Block title={L("شبكة متعددة الصفوف", "Multi-row grid")}>
        <ShortcutGrid
          items={[...d.shortcuts, d.longShortcut]}
          label={L("كل الألعاب", "All games")}
          size={64}
          treatment="clean"
        />
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 5 · Packages ------------------------------------------------ */

export function PackageSection({ d }: { d: ShowcaseData }) {
  const { L } = d;
  const pk = d.packages;
  const comps: ["tile" | "row" | "chip", string, string][] = [
    [
      "tile",
      L("أ · بلاطة", "A · Tile"),
      L(
        "أيقونة الباقة، الكمية كبيرة، الهدية، ثم السعر مفصولًا بخط. عمودان على الموبايل.",
        "Package icon, large units, bonus, then the price under a dashed rule. Two columns on mobile.",
      ),
    ],
    [
      "row",
      L("ب · صف", "B · Row"),
      L(
        "صف واحد لكل باقة: الأسهل في المقارنة لقوائم طويلة، والسعر في نهاية السطر.",
        "One row per package: easiest to compare in long lists, price at the line end.",
      ),
    ],
    [
      "chip",
      L("ج · رقاقة مدمجة", "C · Compact chip"),
      L(
        "بدون صورة، الكمية والسعر فقط. للفئات البسيطة مثل بطاقات الهدايا.",
        "No art, just units and price. For simple denominations like gift cards.",
      ),
    ],
  ];
  const [value, setValue] = useState("uc660");
  return (
    <Section
      id="package"
      title={L("٥ · اختيار الباقة", "5 · Package selection")}
      intro={L(
        "باقات ببجي الحقيقية وأسعارها. مجموعة اختيار واحدة (radiogroup): الأسهم تتبع اتجاه القراءة، Home/End، والمعطّل يُتخطى. التحديد يظهر بحد + خلفية + علامة صح، لا باللون وحده.",
        "Real PUBG packages and prices. One radiogroup: arrow keys follow the reading direction, Home/End jump, disabled options are skipped. Selection shows as border + fill + check mark, never colour alone.",
      )}
    >
      {comps.map(([c, title, note]) => (
        <Block key={c} title={title} note={note}>
          <PackageOptions
            label={title}
            variant={c}
            groups={[
              {
                id: "uc",
                options:
                  c === "chip"
                    ? pk.psDenoms
                    : pk.pubgUc.slice(0, c === "row" ? 6 : 8),
              },
            ]}
            value={c === "chip" ? undefined : value}
            onValueChange={setValue}
            defaultValue={c === "chip" ? "ps50" : undefined}
          />
        </Block>
      ))}
      <Block title={L("أنواع الباقات", "Package types")}>
        <div className={grid2}>
          <Tagged
            name={L(
              "اشتراكات (ببجي برايم) بالمجموعات",
              "Subscriptions (PUBG Prime), grouped",
            )}
          >
            <PackageOptions
              label={L("العضويات", "Memberships")}
              variant="tile"
              columns={{ md: 3, lg: 3 }}
              groups={[
                {
                  id: "prime",
                  title: L("برايم", "Prime"),
                  options: pk.pubgPrime.slice(0, 3),
                },
                {
                  id: "plus",
                  title: L("برايم بلس", "Prime Plus"),
                  options: pk.pubgPrime.slice(3),
                },
              ]}
              defaultValue="p6"
            />
          </Tagged>
          <Tagged
            name={L(
              "بدون صورة (نقاط فالورانت — تركيا)",
              "Without art (Valorant Points — TR)",
            )}
          >
            <PackageOptions
              label={L("نقاط فالورانت", "Valorant Points")}
              variant="chip"
              groups={[{ id: "vp", options: pk.valorantTr }]}
              defaultValue="vp1700"
            />
          </Tagged>
          <Tagged name={L("جواهر فري فاير (صف)", "Free Fire diamonds (row)")}>
            <PackageOptions
              label={L("جواهر فري فاير", "Free Fire diamonds")}
              variant="row"
              groups={[{ id: "ff", options: pk.freeFirePacks.slice(0, 5) }]}
            />
          </Tagged>
          <Tagged name={L("جاري تحميل الأسعار", "Prices loading")}>
            <PackageOptions
              label={L("جاري التحميل", "Loading")}
              variant="tile"
              loading
              groups={[{ id: "l", options: pk.pubgUc.slice(0, 4) }]}
              columns={{ md: 2, lg: 2 }}
            />
          </Tagged>
        </div>
        <p className="t-caption mt-5 mb-0">
          {L(
            "المبالغ المتغيرة (يكتب العميل المبلغ) غير مدعومة في الخلفية حاليًا: كل باقة لها سعر ثابت، لذلك لم تُصمم.",
            "Variable amounts (customer types an amount) are not supported by the backend today: every package has a fixed price, so none is designed.",
          )}
        </p>
      </Block>
      <Block
        title={L(
          "الحالات (بيانات ببجي، حالات محاكاة)",
          "States (PUBG data, simulated states)",
        )}
      >
        <div className={grid2}>
          <Tagged
            name={L(
              "عادي · مرور · تركيز · محدد · خصم · نفد · غير متاح · محدود",
              "Default · hover · focus · selected · discount · out · unavailable · limited",
            )}
          >
            <PackageOptions
              label={L("حالات الباقات", "Package states")}
              variant="tile"
              columns={{ md: 2, lg: 4 }}
              groups={[{ id: "st", options: pk.pkgStates }]}
              defaultValue="st-sel"
              force={{ value: "st-hover", state: "hover" }}
            />
          </Tagged>
          <Tagged name={L("نفس الحالات كصفوف", "Same states as rows")}>
            <PackageOptions
              label={L("حالات الصفوف", "Row states")}
              variant="row"
              groups={[{ id: "st2", options: pk.pkgStates.slice(3) }]}
              defaultValue="st-sel"
            />
          </Tagged>
          <Tagged name={L("هيكل التحميل", "Skeleton")}>
            <PackageOptionsSkeleton count={4} />
          </Tagged>
        </div>
      </Block>
    </Section>
  );
}

/* ------------------------------------------------ 6 · Variants and shared states ------------------------------------------------ */

export function VariantSection({ d }: { d: ShowcaseData }) {
  const { L, p, states: s } = d;
  return (
    <Section
      id="variants"
      title={L(
        "٦ · أشكال بطاقة المنتج وحالاتها",
        "6 · Product card variants and states",
      )}
      intro={L(
        "كل الأشكال تستخدم نفس البيانات. كل حالة تحافظ على مقاس البطاقة.",
        "Every variant takes the same data. No state changes the card's size.",
      )}
    >
      <Block title={L("الأشكال", "Variants")}>
        <div className={grid3}>
          <Tagged name={L("مدمجة", "Compact")}>
            <div className="flex flex-col gap-1">
              <ProductRow variant="compact" product={p.pubg} />
              <ProductRow variant="compact" product={p.valorant} />
              <ProductRow variant="compact" product={p.steam} />
            </div>
          </Tagged>
          <Tagged name={L("أفقية", "Horizontal")}>
            <div className="flex flex-col gap-3">
              <ProductRow variant="horizontal" product={p.freeFire} favorite />
              <ProductRow
                variant="horizontal"
                product={p.playstation}
                favorite
              />
            </div>
          </Tagged>
          <Tagged
            name={L(
              "صف نتيجة بحث (تمييز الكلمة)",
              "Search row (query highlighted)",
            )}
          >
            <ul className="m-0 flex list-none flex-col p-0">
              <ProductRow
                variant="dense"
                product={p.pubg}
                query={L("ببجي", "PUBG")}
              />
              <ProductRow
                variant="dense"
                product={s.mixed}
                query={L("ببجي", "PUBG")}
              />
            </ul>
          </Tagged>
          <Tagged name={L("شوهدت مؤخرًا", "Recently viewed")}>
            <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0">
              {[p.pubg, p.valorant, p.freeFire, p.aoe].map((x) => (
                <li key={x.id}>
                  <ProductCard variant="mini" product={x} sizes="96px" />
                </li>
              ))}
            </ul>
          </Tagged>
          <Tagged name={L("مقترح", "Recommended")}>
            <div className="flex flex-col gap-3">
              <ProductRow variant="recommended" product={p.delta} />
              <ProductRow variant="recommended" product={p.roblox} />
            </div>
          </Tagged>
          <Tagged name={L("المفضلة", "Wishlist")}>
            <div className="flex flex-col gap-3">
              <ProductRow variant="wishlist" product={p.marvel} />
              <ProductRow variant="wishlist" product={s.unavailable} />
            </div>
          </Tagged>
        </div>
      </Block>
      <Block title={L("مميزة", "Featured")}>
        <ProductCard
          variant="featured"
          product={p.pubg}
          description={d.content.description}
          cta={L("اشحن الآن", "Top up now")}
          sizes="(min-width: 720px) 220px, 70vw"
        />
      </Block>
      <Block
        title={L(
          "الحالات المشتركة — بطاقة شحن (أ)",
          "Shared states — top-up card (A)",
        )}
      >
        <CollectionGrid
          kind="topup"
          label={L("حالات بطاقة الشحن", "Top-up card states")}
        >
          <li>
            <Tagged name={L("عادي", "Default")}>
              <ProductCard
                variant="clean"
                product={p.pubg}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("مرور", "Hover")}>
              <ProductCard
                variant="clean"
                product={p.pubg}
                sizes={CELL_SIZES}
                force="hover"
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("ضغط", "Pressed")}>
              <ProductCard
                variant="clean"
                product={p.pubg}
                sizes={CELL_SIZES}
                force="pressed"
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("تركيز", "Focus")}>
              <ProductCard
                variant="clean"
                product={p.pubg}
                sizes={CELL_SIZES}
                force="focus"
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("خصم", "Discounted")}>
              <ProductCard
                variant="clean"
                product={s.discountedTopup}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("جديد", "New")}>
              <ProductCard
                variant="clean"
                product={p.marvel}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("الأكثر مبيعًا", "Bestseller")}>
              <ProductCard
                variant="clean"
                product={p.pubg}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("نفدت الكمية", "Out of stock")}>
              <ProductCard
                variant="clean"
                product={p.delta}
                sizes={CELL_SIZES}
                availability="out"
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("غير متاح", "Unavailable")}>
              <ProductCard
                variant="clean"
                product={s.unavailableTopup}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("صورة مفقودة", "Missing image")}>
              <ProductCard
                variant="clean"
                product={s.missing}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("عنوان مختلط", "Mixed AR/EN title")}>
              <ProductCard
                variant="clean"
                product={s.mixed}
                sizes={CELL_SIZES}
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("تحميل", "Loading")}>
              <ProductCardSkeleton ratio="3/4" variant="clean" />
            </Tagged>
          </li>
        </CollectionGrid>
      </Block>
      <Block
        title={L(
          "الحالات المشتركة — بطاقة هدايا (أ)",
          "Shared states — gift card (A)",
        )}
      >
        <CollectionGrid
          kind="gift"
          label={L("حالات بطاقة الهدايا", "Gift card states")}
        >
          <li>
            <Tagged name={L("مفضلة", "Favourited")}>
              <ProductCard
                variant="footer"
                product={p.valorant}
                sizes={CELL_SIZES}
                favorite="pressed"
              />
            </Tagged>
          </li>
          <li>
            <Tagged
              name={L("سعر ثابت (فئة واحدة)", "Exact price (one denomination)")}
            >
              <ProductCard
                variant="footer"
                product={s.exact}
                sizes={CELL_SIZES}
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("خصم", "Discounted")}>
              <ProductCard
                variant="footer"
                product={s.discounted}
                sizes={CELL_SIZES}
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("جديد", "New")}>
              <ProductCard
                variant="footer"
                product={s.new}
                sizes={CELL_SIZES}
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("عنوان طويل", "Long title")}>
              <ProductCard
                variant="footer"
                product={s.longTitle}
                sizes={CELL_SIZES}
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("غير متاح", "Unavailable")}>
              <ProductCard
                variant="footer"
                product={s.unavailable}
                sizes={CELL_SIZES}
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("نفدت الكمية", "Out of stock")}>
              <ProductCard
                variant="footer"
                product={p.roblox}
                sizes={CELL_SIZES}
                availability="out"
                favorite
              />
            </Tagged>
          </li>
          <li>
            <Tagged name={L("تحميل", "Loading")}>
              <ProductCardSkeleton ratio="5/7" />
            </Tagged>
          </li>
        </CollectionGrid>
      </Block>
      <Block title={L("ملاحظة على التحليل", "Notes")}>
        <ul className="t-caption m-0 flex list-disc flex-col gap-1 ps-5">
          <li>
            {L(
              "كل بطاقة فيها رابط واحد (العنوان ممتد على البطاقة)؛ زر المفضلة خارج الرابط وفوقه — لا عناصر تفاعلية متداخلة.",
              "Each card holds one link (the title, stretched over the card); the favourite button sits outside and above it — no nested interactive elements.",
            )}
          </li>
          <li>
            {L(
              "شارة واحدة فقط: الخصم الحقيقي يتقدم على «جديد» أو «الأكثر مبيعًا». لا نقاط ولا تقييمات.",
              "One badge at most: a real discount beats “new” or “bestseller”. No points, no ratings.",
            )}
          </li>
          <li>
            {L(
              "لا يوجد زر إضافة للسلة: كل المنتجات تحتاج اختيار باقة، والخلفية لا تدعم سلة.",
              "No add-to-cart: every product needs a package choice, and the backend has no cart.",
            )}
          </li>
        </ul>
      </Block>
    </Section>
  );
}
