"use client";

import { useTranslations } from "next-intl";

import PaymentLogos from "@/components/features/payment/payment-logos";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/*
 * How to pay, when the store has more than one way: e-wallets and InstaPay (Cashly), or Just2Pay, named by
 * what the API says its page takes now (a card, a wallet, InstaPay). Only the ways that work now are passed in. A sandbox one says plainly that it takes no money.
 */
export function PaymentChoice({
  methods,
  value,
  onChange,
  disabled,
}: {
  methods: PaymentMethod[];
  value: PaymentProvider;
  onChange: (provider: PaymentProvider) => void;
  disabled?: boolean;
}) {
  const t = useTranslations("Store.payChoice");
  const tn = useTranslations("Store.payNames");
  return (
    <RadioGroup
      aria-label={t("label")}
      value={value}
      onValueChange={(v) => onChange(v as PaymentProvider)}
      disabled={disabled}
      className="gap-2.5"
    >
      {methods.map((m) => (
        <RadioGroupItem
          key={m.provider}
          variant="card"
          value={m.provider}
          title={
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {t(m.provider === "CASHLY" ? "CASHLY.title" : `JUST2PAY.${takes(m)}`)}
              {m.sandbox ? (
                <Badge tone="warning" size="sm">
                  {t("test")}
                </Badge>
              ) : null}
            </span>
          }
          description={
            m.provider === "CASHLY" ? (
              <PaymentLogos
                names={{ vodafone: tn("vodafone"), instapay: tn("instapay"), orange: tn("orange") }}
                className="justify-start pt-1"
                logoClassName="h-7"
              />
            ) : (
              t("JUST2PAY.text")
            )
          }
        />
      ))}
    </RadioGroup>
  );
}

/** Its name in the messages, such as CARD_WALLET. The API always lists them in this order */
const takes = (m: PaymentMethod) => {
  const has = (k: "CARD" | "WALLET" | "INSTAPAY") => (m.accepts ?? ["CARD"]).includes(k);
  if (has("CARD")) {
    if (has("WALLET")) return has("INSTAPAY") ? "CARD_WALLET_INSTAPAY" : "CARD_WALLET";
    return has("INSTAPAY") ? "CARD_INSTAPAY" : "CARD";
  }
  if (has("WALLET")) return has("INSTAPAY") ? "WALLET_INSTAPAY" : "WALLET";
  return "INSTAPAY";
};

/** The way to pay picked when the page opens: the order's own while the store still offers it, else the first */
export const pickMethod = (methods: PaymentMethod[], wanted?: PaymentProvider | null) =>
  methods.find((m) => m.provider === wanted)?.provider ?? methods[0]?.provider;
