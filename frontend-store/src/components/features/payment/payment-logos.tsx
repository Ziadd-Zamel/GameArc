import Image from "next/image";
import { cn } from "cn";

/*
 * The ways to pay, as the official logos (public/payments/: Vodafone Cash, InstaPay, Orange Cash). Each file is the
 * logo on its own white rounded tile (160 × 117), shown whole and never recoloured. Used in the footer bar and at the
 * checkout. `names` gives the alt text in the page's language (the brand names in English otherwise).
 */
const METHODS = [
  { key: "vodafone", src: "/payments/vodafone-cash.svg", name: "Vodafone Cash" },
  { key: "instapay", src: "/payments/instapay.svg", name: "InstaPay" },
  { key: "orange", src: "/payments/orange-cash.svg", name: "Orange Cash" },
] as const;

export type PaymentKey = (typeof METHODS)[number]["key"];

export default function PaymentLogos({
  names,
  className,
  logoClassName,
  named,
}: {
  names?: Partial<Record<PaymentKey, string>>;
  className?: string;
  logoClassName?: string;
  /** Writes each name under its logo (the Orange Cash logo reads "Max it") */
  named?: boolean;
}) {
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
      {METHODS.map((m) => (
        <li
          key={m.key}
          className={cn("flex", named && "flex-col items-center gap-1 text-[12px] font-semibold")}
        >
          {/* SVG files from the store itself: served as they are (no resizing needed) */}
          <Image
            src={m.src}
            alt={named ? "" : (names?.[m.key] ?? m.name)}
            width={160}
            height={117}
            unoptimized
            className={cn("h-9 w-auto", logoClassName)}
          />
          {named ? (names?.[m.key] ?? m.name) : null}
        </li>
      ))}
    </ul>
  );
}
