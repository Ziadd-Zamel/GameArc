import PaymentLogos from "@/components/features/payment/payment-logos";

/* The footer bar's "ways to pay": the label, then the official logos (Vodafone Cash, InstaPay, Orange Cash). */
export default function PaymentMethods({ label }: { label: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-end">
      <p className="text-[13px] text-white/70">{label}</p>
      <PaymentLogos />
    </div>
  );
}
