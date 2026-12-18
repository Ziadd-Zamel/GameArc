import Image from "next/image";
import { cn } from "cn";

import { Link } from "@/i18n/navigation";
import type { SocialLink } from "@/lib/store-contact";

import { SocialIcon } from "../brand-icons";

/*
 * The logo, one line about the store, and the social links: Facebook, Instagram and WhatsApp as round buttons in
 * their own brand colours; any other network by name.
 */
const BRAND: Partial<Record<SocialLink["key"], string>> = {
  facebook: "bg-[#1877f2]",
  instagram: "bg-[linear-gradient(45deg,#f9a03f_0%,#e1306c_45%,#c13584_70%,#833ab4_100%)]",
  whatsapp: "bg-[#25d366]",
};

export default function FooterBrand({
  description,
  homeLabel,
  social,
  followLabel,
}: {
  description: string;
  homeLabel: string;
  social: SocialLink[];
  followLabel: string;
}) {
  return (
    <div className="flex w-full flex-col gap-5">
      <Link
        href="/"
        dir="ltr"
        aria-label={homeLabel}
        className="inline-flex items-center gap-2 self-start rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-lime"
      >
        <Image src="/brand/icon-reversed.png" alt="" width={277} height={203} className="h-auto w-12" />
        <Image src="/brand/wordmark-reversed.png" alt="" width={496} height={57} className="h-auto w-32" />
      </Link>
      <p className="max-w-[22rem] text-start text-[15px] leading-7 text-white/80">{description}</p>
      {social.length ? (
        <ul aria-label={followLabel} className="flex flex-wrap items-center gap-2.5">
          {social.map((s) => {
            const brand = BRAND[s.key];
            return (
              <li key={s.key}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-full text-white no-underline shadow-[0_6px_16px_-8px_rgb(0_0_0/0.6)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-navy",
                    brand ? cn("w-10", brand) : "bg-white/10 px-4 text-[13px] font-bold ring-1 ring-white/15",
                  )}
                >
                  {brand ? <SocialIcon name={s.key} className="size-5" /> : s.label}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
