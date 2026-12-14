"use client";

import { Check, Copy, Heart, HelpCircle, Info, Share2, ShieldCheck, Wallet } from "lucide-react";
import { useState } from "react";
import { Button, IconButton } from "@/components/ds/button";
import { PlayerIdSteps, Popover, PopoverSpecimen, ResponsivePopover, Tooltip, TooltipProvider, TruncatedText, type FloatSide, type PlayerIdGuideConfig } from "@/components/ds/float";
import { Illustration } from "@/components/ds/illustrations";
import { Ltr } from "@/components/ds/root";
import { Block, grid2, grid3, Section, Tagged } from "./kit-ui";

/* Mock content only. Game instructions below are sample configurations, not verified guidance. */
const T = {
  ar: {
    section: "التلميحات والنوافذ المنبثقة",
    tipTitle: "التلميحات (Tooltips)",
    popTitle: "النوافذ المنبثقة (Popovers)",
    pidTitle: "تعليمات معرّف اللاعب حسب اللعبة",
    close: "إغلاق",
    tipNames: { short: "قصير · أزرار أيقونات", multi: "عدة أسطر", trunc: "شرح نص مقطوع", sides: "الاتجاهات", edge: "عند حافة الشاشة", spec: "الشكل" },
    tips: {
      share: "مشاركة",
      fav: "أضف إلى المفضلة",
      copy: "نسخ رقم الطلب",
      feeLabel: "رسوم وسيلة الدفع",
      fee: "إن كانت لوسيلة الدفع رسوم، تظهر قيمتها هنا قبل تأكيد الدفع، وتُضاف إلى الإجمالي.",
      long: "بطاقة PlayStation Store بقيمة 50 دولار - حساب أمريكي",
      sides: { top: "أعلى", bottom: "أسفل", start: "البداية", end: "النهاية" },
      sideTip: "تلميح قصير",
      edge: "يتحرك التلميح ليبقى داخل الشاشة بهامش 10px.",
      edgeBtn: "قرب الحافة",
    },
    tipRules: "يظهر عند المرور بالمؤشر أو التركيز بلوحة المفاتيح، ويختفي بـ Escape. على اللمس لا يوجد مرور: أزرار الأيقونات تحمل اسمها للقارئ الصوتي، والنص المقطوع يظهر كاملًا عند اللمس. لا نضع في التلميح أي معلومة ضرورية للشراء.",
    popNames: { simple: "بسيط", titled: "عنوان ووصف", icon: "مع أيقونة", image: "مع صورة", steps: "تعليمات", action: "مع إجراء", select: "اختيار", scroll: "محتوى يتمرّر" },
    p: {
      simpleTrigger: "ما هو الكود الرقمي؟",
      simple: "رمز من أرقام وحروف تُدخله في المنصة لإضافة الرصيد أو المنتج إلى حسابك.",
      titledTrigger: "المنطقة",
      titled: { t: "منطقة البطاقة", d: "بعض البطاقات تعمل في حسابات منطقة واحدة فقط. تأكد أن منطقة حسابك تطابق المنطقة المكتوبة." },
      iconTrigger: "حماية الكود",
      icon: { t: "احتفظ بالكود لنفسك", d: "لا تشاركه مع أحد قبل استخدامه. فريقنا لن يطلب منك الكود أبدًا." },
      imageTrigger: "شكل البطاقة",
      image: { t: "بطاقة هدية رقمية", d: "تصلك كرمز في صفحة الطلب، وليست بطاقة مطبوعة." },
      actionTrigger: "رصيد المحفظة",
      action: { t: "لديك 120 ج.م في المحفظة", d: "يمكنك استخدامه في هذا الطلب، ويُدفع الباقي بوسيلة أخرى.", ok: "استخدام الرصيد", later: "ليس الآن" },
      selectTrigger: "ترتيب",
      select: { t: "ترتيب حسب", opts: ["الأحدث", "السعر: من الأقل", "السعر: من الأعلى", "الأكثر طلبًا"] },
      scrollTrigger: "الخادم",
      scroll: { t: "اختر الخادم", d: "الخوادم في هذه القائمة مثال للمراجعة." },
      servers: ["آسيا", "أوروبا", "الشرق الأوسط", "أمريكا الشمالية", "أمريكا الجنوبية", "كوريا واليابان", "جنوب شرق آسيا", "أوقيانوسيا", "أفريقيا", "روسيا", "تركيا", "الهند"],
    },
    pid: {
      intro: "كل لعبة لها تعليماتها وصورتها وصيغة معرّفها، وتأتي من إعدادات اللعبة. لا يوجد طول موحّد ولا تعليمات عامة. على الموبايل تفتح التعليمات في اللوح السفلي.",
      label: "معرّف اللاعب",
      where: "أين أجد المعرّف؟",
      format: "الصيغة:",
      ok: "فهمت",
      games: [
        { game: "ببجي موبايل", steps: ["افتح اللعبة وسجّل الدخول.", "اضغط على صورتك أعلى الشاشة.", "انسخ الرقم المكتوب تحت اسمك."], format: "أرقام فقط" },
        { game: "فري فاير", steps: ["افتح اللعبة.", "اضغط على صورة الملف الشخصي.", "المعرّف هو الرقم بجانب «ID»."], format: "أرقام فقط" },
        { game: "موبايل ليجندز", steps: ["افتح الملف الشخصي من أعلى اليسار.", "انسخ رقم المعرّف.", "انسخ رقم الخادم المكتوب بين القوسين بجانبه."], format: "رقم المعرّف ورقم الخادم في حقلين منفصلين" },
      ],
    },
    popRules: "تُفتح بالضغط وتُغلق بـ Escape أو بالضغط خارجها، ويعود التركيز إلى زر الفتح. السهم يشير دائمًا إلى الزر، والنافذة تنقلب أو تنزاح لتبقى داخل الشاشة.",
  },
  en: {
    section: "Tooltips and popovers",
    tipTitle: "Tooltips",
    popTitle: "Popovers",
    pidTitle: "Player ID instructions per game",
    close: "Close",
    tipNames: { short: "Short · icon buttons", multi: "Multiline", trunc: "Truncated text explained", sides: "Placement", edge: "At the screen edge", spec: "Anatomy" },
    tips: {
      share: "Share",
      fav: "Add to wishlist",
      copy: "Copy order number",
      feeLabel: "Payment method fee",
      fee: "If your payment method has a fee, its amount shows here before you confirm, and it's added to the total.",
      long: "PlayStation Store gift card, $50 – US account",
      sides: { top: "Top", bottom: "Bottom", start: "Start", end: "End" },
      sideTip: "A short hint",
      edge: "The tooltip shifts to stay 10px inside the screen.",
      edgeBtn: "Near the edge",
    },
    tipRules: "Shows on hover and on keyboard focus; Escape hides it. Touch has no hover: icon buttons carry their name for screen readers, and truncated text shows in full on tap. Nothing needed to complete a purchase lives only in a tooltip.",
    popNames: { simple: "Simple", titled: "Title and description", icon: "With icon", image: "With image", steps: "Instructions", action: "With action", select: "Selectable", scroll: "Scrolling content" },
    p: {
      simpleTrigger: "What's a digital code?",
      simple: "A string of letters and numbers you enter on the platform to add the balance or product to your account.",
      titledTrigger: "Region",
      titled: { t: "Card region", d: "Some cards only work on accounts from one region. Make sure your account's region matches the one shown." },
      iconTrigger: "Keep your code safe",
      icon: { t: "Keep the code to yourself", d: "Don't share it with anyone before you use it. Our team will never ask you for a code." },
      imageTrigger: "What you receive",
      image: { t: "A digital gift card", d: "It arrives as a code on your order page, not as a printed card." },
      actionTrigger: "Wallet balance",
      action: { t: "You have EGP 120 in your wallet", d: "You can use it on this order and pay the rest another way.", ok: "Use balance", later: "Not now" },
      selectTrigger: "Sort",
      select: { t: "Sort by", opts: ["Newest", "Price: low to high", "Price: high to low", "Most popular"] },
      scrollTrigger: "Server",
      scroll: { t: "Choose a server", d: "The servers in this list are a review example." },
      servers: ["Asia", "Europe", "Middle East", "North America", "South America", "Korea and Japan", "Southeast Asia", "Oceania", "Africa", "Russia", "Türkiye", "India"],
    },
    pid: {
      intro: "Each game has its own steps, picture and ID format, taken from the game's configuration. There's no universal length and no generic instructions. On phones the instructions open in the bottom sheet.",
      label: "Player ID",
      where: "Where do I find it?",
      format: "Format:",
      ok: "Got it",
      games: [
        { game: "PUBG Mobile", steps: ["Open the game and sign in.", "Tap your avatar at the top of the screen.", "Copy the number under your name."], format: "Digits only" },
        { game: "Free Fire", steps: ["Open the game.", "Tap your profile picture.", "Your ID is the number next to “ID”."], format: "Digits only" },
        { game: "Mobile Legends", steps: ["Open your profile from the top left.", "Copy your ID number.", "Copy the server number shown in brackets beside it."], format: "ID and server number in two separate fields" },
      ],
    },
    popRules: "Opens on press; Escape or a press outside closes it and focus returns to the trigger. The arrow always points at the trigger, and the panel flips or shifts to stay on screen.",
  },
};

type Copy = typeof T.ar;

/** A mock in-game profile screen; the highlighted box moves per game to show where the ID sits. */
function GameShot({ game, spot }: { game: string; spot: "top" | "side" | "split" }) {
  const box = spot === "top" ? { x: 104, y: 30, w: 92, h: 18 } : spot === "side" ? { x: 196, y: 58, w: 80, h: 18 } : { x: 92, y: 72, w: 128, h: 18 };
  return (
    <svg viewBox="0 0 320 132" role="img" aria-label={game} className="kit-shot" direction="ltr">
      <rect x="0" y="0" width="320" height="132" fill="#13294b" />
      <rect x="0" y="0" width="320" height="22" fill="#0b1f3d" />
      <circle cx="58" cy="66" r="26" fill="#2e6fd6" />
      <circle cx="58" cy="60" r="9" fill="#eaf1fd" />
      <path d="M42 82 C46 72 70 72 74 82" fill="#eaf1fd" />
      <rect x="104" y="56" width="70" height="8" rx="4" fill="#3b5a8a" />
      <rect x="104" y="92" width="120" height="8" rx="4" fill="#24406b" />
      <rect x="104" y="106" width="90" height="8" rx="4" fill="#24406b" />
      <rect x={box.x - 4} y={box.y - 4} width={box.w + 8} height={box.h + 8} rx="8" fill="none" stroke="#b6e63e" strokeWidth="2.5" />
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="5" fill="#b6e63e" opacity="0.18" />
      <text x={box.x + box.w / 2} y={box.y + 13} textAnchor="middle" fill="#fff" fontSize="11" fontFamily="ui-monospace, monospace">
        {spot === "split" ? "51234567 (2048)" : "5123456789"}
      </text>
      <text x="16" y="15" fill="#c9d6ea" fontSize="10" fontFamily="system-ui" direction="ltr" unicodeBidi="plaintext">
        {game}
      </text>
    </svg>
  );
}

function SelectList({ options, label }: { options: string[]; label: string }) {
  const [value, setValue] = useState(0);
  return (
    <ul className="ds-pop-list" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <li key={o}>
          <button type="button" role="radio" aria-checked={value === i} className="ds-pop-option" onClick={() => setValue(i)}>
            {o}
            {value === i ? <Check aria-hidden="true" /> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}

function TooltipSpecimen({ children, arrow = "bottom" }: { children: string; arrow?: "top" | "bottom" }) {
  return (
    <span className="ds-tooltip kit-tip-static" data-arrow={arrow}>
      {children}
    </span>
  );
}

export function FloatSection({ locale }: { locale: string }) {
  const c: Copy = locale === "en" ? (T.en as Copy) : T.ar;
  const tp = c.tips;
  const p = c.p;
  const spots = ["top", "side", "split"] as const;
  const games: PlayerIdGuideConfig[] = c.pid.games.map((g, i) => ({ ...g, image: <GameShot game={g.game} spot={spots[i]} /> }));
  const sides: FloatSide[] = ["top", "bottom", "start", "end"];
  const qBtn = (label: string, icon = <HelpCircle aria-hidden="true" />) => (
    <Button variant="text" size="sm" icon={icon}>
      {label}
    </Button>
  );

  return (
    <Section id="float" title={c.section}>
      <TooltipProvider>
        <Block title={c.tipTitle}>
          <div className={grid3}>
            <Tagged name={c.tipNames.spec}>
              <div className="kit-tip-stage">
                <TooltipSpecimen>{tp.fav}</TooltipSpecimen>
                <TooltipSpecimen>{tp.fee}</TooltipSpecimen>
              </div>
            </Tagged>
            <Tagged name={c.tipNames.short}>
              <div className="flex gap-2">
                <Tooltip content={tp.share}>
                  <IconButton label={tp.share} variant="outline" title={undefined}>
                    <Share2 aria-hidden="true" />
                  </IconButton>
                </Tooltip>
                <Tooltip content={tp.fav}>
                  <IconButton label={tp.fav} variant="outline" title={undefined}>
                    <Heart aria-hidden="true" />
                  </IconButton>
                </Tooltip>
                <Tooltip content={tp.copy}>
                  <IconButton label={tp.copy} variant="outline" title={undefined}>
                    <Copy aria-hidden="true" />
                  </IconButton>
                </Tooltip>
              </div>
            </Tagged>
            <Tagged name={c.tipNames.multi}>
              <span className="inline-flex items-center gap-1.5 t-body-sm">
                {tp.feeLabel}
                <Tooltip content={tp.fee} side="bottom">
                  <IconButton label={tp.feeLabel} size="sm" title={undefined}>
                    <Info aria-hidden="true" />
                  </IconButton>
                </Tooltip>
              </span>
            </Tagged>
            <Tagged name={c.tipNames.trunc}>
              <TruncatedText maxWidth={200}>{tp.long}</TruncatedText>
            </Tagged>
            <Tagged name={c.tipNames.sides}>
              <div className="flex flex-wrap gap-2">
                {sides.map((s) => (
                  <Tooltip key={s} content={tp.sideTip} side={s}>
                    <Button variant="outline" size="sm">
                      {tp.sides[s]}
                    </Button>
                  </Tooltip>
                ))}
              </div>
            </Tagged>
            <Tagged name={c.tipNames.edge}>
              <div className="flex justify-end">
                <Tooltip content={tp.edge} side="end">
                  <Button variant="outline" size="sm">
                    {tp.edgeBtn}
                  </Button>
                </Tooltip>
              </div>
            </Tagged>
          </div>
          <p className="t-body-sm m-0 mt-6 max-w-[75ch]">{c.tipRules}</p>
        </Block>
      </TooltipProvider>

      <Block title={c.popTitle}>
        <div className={grid2}>
          <Tagged name={`${c.popNames.titled} · ${c.popNames.icon}`}>
            <div className="kit-pop-stage">
              <PopoverSpecimen icon={<ShieldCheck />} title={p.icon.t} description={p.icon.d} closeLabel={c.close} />
            </div>
          </Tagged>
          <Tagged name={`${c.popNames.action}`}>
            <div className="kit-pop-stage">
              <PopoverSpecimen
                icon={<Wallet />}
                title={p.action.t}
                description={p.action.d}
                footer={
                  <>
                    <Button variant="ghost" size="sm" tabIndex={-1}>
                      {p.action.later}
                    </Button>
                    <Button size="sm" tabIndex={-1}>
                      {p.action.ok}
                    </Button>
                  </>
                }
              />
            </div>
          </Tagged>
        </div>

        <div className="kit-pop-row mt-7">
          <Tagged name={c.popNames.simple}>
            <Popover trigger={qBtn(p.simpleTrigger)} width="sm" label={p.simpleTrigger}>
              {p.simple}
            </Popover>
          </Tagged>
          <Tagged name={c.popNames.titled}>
            <Popover trigger={qBtn(p.titledTrigger)} title={p.titled.t} description={p.titled.d} closeLabel={c.close} />
          </Tagged>
          <Tagged name={c.popNames.icon}>
            <Popover trigger={qBtn(p.iconTrigger, <ShieldCheck aria-hidden="true" />)} icon={<ShieldCheck />} title={p.icon.t} description={p.icon.d} closeLabel={c.close} />
          </Tagged>
          <Tagged name={c.popNames.image}>
            <Popover trigger={qBtn(p.imageTrigger)} media={<Illustration name="giftcards" />} title={p.image.t} description={p.image.d} closeLabel={c.close} />
          </Tagged>
          <Tagged name={c.popNames.action}>
            <Popover
              trigger={qBtn(p.actionTrigger, <Wallet aria-hidden="true" />)}
              icon={<Wallet />}
              title={p.action.t}
              description={p.action.d}
              footer={
                <>
                  <Button variant="ghost" size="sm">
                    {p.action.later}
                  </Button>
                  <Button size="sm">{p.action.ok}</Button>
                </>
              }
            />
          </Tagged>
          <Tagged name={c.popNames.select}>
            <Popover trigger={qBtn(p.selectTrigger)} title={p.select.t} width="sm" align="start">
              <SelectList options={p.select.opts} label={p.select.t} />
            </Popover>
          </Tagged>
          <Tagged name={c.popNames.scroll}>
            <Popover trigger={qBtn(p.scrollTrigger)} title={p.scroll.t} description={p.scroll.d} closeLabel={c.close} width="sm" scroll>
              <SelectList options={p.servers} label={p.scroll.t} />
            </Popover>
          </Tagged>
        </div>
        <p className="t-body-sm m-0 mt-6 max-w-[75ch]">{c.popRules}</p>
      </Block>

      <Block title={c.pidTitle}>
        <p className="t-body-sm m-0 mb-5 max-w-[75ch]">{c.pid.intro}</p>
        <div className={grid3}>
          {games.map((g) => (
            <Tagged key={g.game} name={`${c.popNames.steps} · ${g.game}`}>
              <div className="kit-pid-row">
                <span className="t-body-sm font-semibold">
                  {c.pid.label} · {g.game}
                </span>
                <ResponsivePopover
                  trigger={qBtn(c.pid.where)}
                  title={`${c.pid.label}: ${g.game}`}
                  media={g.image}
                  closeLabel={c.close}
                  width="lg"
                  align="start"
                  footer={<Button size="sm">{c.pid.ok}</Button>}
                >
                  <PlayerIdSteps config={g} formatLabel={c.pid.format} />
                </ResponsivePopover>
              </div>
            </Tagged>
          ))}
        </div>
        <div className="mt-7 max-w-[400px]">
          <PopoverSpecimen media={games[2].image} title={`${c.pid.label}: ${games[2].game}`} closeLabel={c.close} width="lg" arrow="none">
            <PlayerIdSteps config={games[2]} formatLabel={c.pid.format} />
          </PopoverSpecimen>
        </div>
        <p className="t-caption m-0 mt-3">
          <Ltr>PlayerIdGuideConfig</Ltr>
          {locale === "en" ? ": game, steps[], image?, format?" : ": اسم اللعبة، الخطوات، صورة اختيارية، صيغة اختيارية"}
        </p>
      </Block>
    </Section>
  );
}
