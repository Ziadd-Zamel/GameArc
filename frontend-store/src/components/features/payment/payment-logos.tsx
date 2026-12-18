import Image from "next/image";
import { cn } from "cn";

/*
 * The ways to pay, as the official logos (public/payments/: Vodafone Cash, InstaPay, Orange Cash). Each file is the
 * logo on its own white rounded tile (160 × 117), shown whole and never recoloured. Used in the footer bar and on the
 * home page. `names` gives the alt text in the page's language (the brand names in English otherwise).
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
}: {
  names?: Partial<Record<PaymentKey, string>>;
  className?: string;
  logoClassName?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
      {METHODS.map((m) => (
        <li key={m.key} className="flex">
          {/* SVG files from the store itself: served as they are (no resizing needed) */}
          <Image
            src={m.src}
            alt={names?.[m.key] ?? m.name}
            width={160}
            height={117}
            unoptimized
            className={cn("h-9 w-auto", logoClassName)}
          />
        </li>
      ))}
    </ul>
  );
}
