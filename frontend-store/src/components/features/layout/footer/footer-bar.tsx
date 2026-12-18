import PaymentMethods from "./payment-methods";

/* The closing line: copyright, and the payment methods the store takes. */
export default function FooterBar({ copyright, paymentLabel }: { copyright: string; paymentLabel: string }) {
  return (
    <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-white/15 pt-5 md:flex-row">
      <p className="text-center text-[14px] text-white/80 md:text-start">{copyright}</p>
      <PaymentMethods label={paymentLabel} />
    </div>
  );
}
