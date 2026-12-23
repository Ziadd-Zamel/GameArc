import { useTranslations } from "next-intl";

import PaymentLogos from "@/components/features/payment/payment-logos";

/* The footer bar's "ways to pay": the label, then the official logos (Vodafone Cash, InstaPay, Orange Cash). */
export default function PaymentMethods({ label }: { label: string }) {
  const t = useTranslations("Store.payNames");
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-end">
      <p className="text-[13px] text-white/70">{label}</p>
      <PaymentLogos
        named
        names={{ vodafone: t("vodafone"), instapay: t("instapay"), orange: t("orange") }}
        className="gap-4 text-white/80"
      />
    </div>
  );
}
