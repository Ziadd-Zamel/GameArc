"use client";

import {
  Coins,
  CreditCard,
  Crosshair,
  Gamepad2,
  Gift,
  Smartphone,
  Sparkles,
  Swords,
} from "lucide-react";
import { useState } from "react";
import BuyStep from "@/components/store/buy-step";
import CategoryChips from "@/components/store/category-chips";
import GameTile from "@/components/store/game-tile";
import OrderSummary from "@/components/store/order-summary";
import PackagePicker, { type Pack } from "@/components/store/package-picker";
import PaymentPicker, {
  type PaymentMethod,
} from "@/components/store/payment-picker";
import PlayerIdField from "@/components/store/player-id-field";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { id: "all", label: "الكل", icon: <Sparkles /> },
  { id: "br", label: "باتل رويال", icon: <Crosshair /> },
  { id: "moba", label: "موبا", icon: <Swords /> },
  { id: "cards", label: "بطاقات هدايا", icon: <Gift /> },
  { id: "mobile", label: "شحن موبايل", icon: <Smartphone /> },
  { id: "console", label: "منصات", icon: <Gamepad2 /> },
];

const GAMES = [
  { name: "ببجي موبايل", image: "/kit/battle-royale.webp", tag: "-10%" },
  { name: "فالورانت", image: "/kit/shooters.webp" },
  {
    name: "موبايل ليجندز",
    image: "/kit/moba.webp",
    tag: "جديد",
    tagTone: "new" as const,
  },
  { name: "كلاش أوف كلانس", image: "/kit/strategy.webp" },
  { name: "ستمبل جايز", image: "/kit/casual.webp", tag: "-5%" },
  { name: "لايف آفتر", image: "/kit/survival.webp" },
];

const coin = <Coins className="text-warning" />;
const PACKS: Pack[] = [
  { id: "60", amount: "60 UC", price: "48 ج.م", icon: coin },
  {
    id: "325",
    amount: "300 UC",
    bonus: "+25 مجانًا",
    price: "240 ج.م",
    oldPrice: "255",
    icon: coin,
  },
  {
    id: "660",
    amount: "600 UC",
    bonus: "+60 مجانًا",
    price: "479 ج.م",
    oldPrice: "509",
    ribbon: "الأكثر مبيعًا",
    icon: coin,
  },
  {
    id: "1800",
    amount: "1500 UC",
    bonus: "+300 مجانًا",
    price: "1,199 ج.م",
    oldPrice: "1,275",
    icon: coin,
  },
];

function Logo({ text, className }: { text: string; className: string }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[11px] leading-none font-black ${className}`}
    >
      {text}
    </span>
  );
}

const METHODS: PaymentMethod[] = [
  {
    id: "wallet",
    name: "محفظة إلكترونية",
    note: "فودافون كاش · اتصالات · أورنج",
    logo: <Logo text="Cash" className="bg-[#e60000] text-white" />,
  },
  {
    id: "card",
    name: "بطاقة بنكية",
    note: "فيزا · ماستركارد · ميزة · رسوم 2%",
    logo: <CreditCard className="size-5 text-brand-primary" />,
  },
  {
    id: "fawry",
    name: "فوري",
    note: "ادفع من أي منفذ خلال 24 ساعة",
    logo: <Logo text="fawry" className="bg-[#ffd200] text-[#0b1f3d]" />,
  },
  {
    id: "instapay",
    name: "إنستاباي",
    note: "غير متاح حاليًا",
    logo: <Logo text="IPN" className="bg-[#4b2a85] text-white" />,
    disabled: true,
  },
];

export default function StoreShowcase() {
  const [cat, setCat] = useState("all");
  const [pack, setPack] = useState("660");
  const [method, setMethod] = useState("wallet");
  const [playerId, setPlayerId] = useState("5123456789");
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState<string | undefined>("Zamel_GA");

  const selected = PACKS.find((p) => p.id === pack);

  return (
    <div className="space-y-10">
      {/* Browse */}
      <div className="space-y-5">
        <CategoryChips items={CATEGORIES} value={cat} onValueChange={setCat} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {GAMES.map((g) => (
            <GameTile key={g.name} {...g} />
          ))}
        </div>
      </div>

      {/* Product page buying flow */}
      <div className="grid items-start gap-5 rounded-2xl bg-surface-neutral p-4 sm:p-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <BuyStep
            step={1}
            title="أدخل معرّف اللاعب"
            hint="نتحقق من الحساب قبل الدفع."
          >
            <PlayerIdField
              label="معرّف اللاعب (Player ID)"
              placeholder="مثال: 5123456789"
              example="تجده في الملف الشخصي داخل اللعبة."
              value={playerId}
              onChange={(v) => {
                setPlayerId(v);
                setVerified(undefined);
              }}
              onCheck={() => {
                setChecking(true);
                setTimeout(() => {
                  setChecking(false);
                  setVerified("Zamel_GA");
                }, 900);
              }}
              checking={checking}
              verifiedName={verified}
              checkLabel="تحقق"
              verifiedLabel="الحساب:"
              helpLabel="أين أجده؟"
            />
          </BuyStep>

          <BuyStep step={2} title="اختر الباقة">
            <PackagePicker packs={PACKS} value={pack} onValueChange={setPack} />
          </BuyStep>

          <BuyStep step={3} title="طريقة الدفع">
            <PaymentPicker
              methods={METHODS}
              value={method}
              onValueChange={setMethod}
            />
          </BuyStep>
        </div>

        <OrderSummary
          title="ملخص الطلب"
          lines={[
            { label: "اللعبة", value: "ببجي موبايل" },
            {
              label: "الباقة",
              value: <span dir="ltr">{selected?.amount}</span>,
            },
            { label: "اللاعب", value: verified ?? "—" },
            { label: "رسوم الدفع", value: method === "card" ? "2%" : "مجانًا" },
          ]}
          totalLabel="الإجمالي"
          total={selected?.price ?? "—"}
          action={
            <Button className="w-full" disabled={!verified}>
              ادفع الآن
            </Button>
          }
          footnote="يصل الشحن خلال دقائق من تأكيد الدفع."
        />
      </div>
    </div>
  );
}
