"use client";

import { ChevronLeftIcon, HeadsetIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { WhatsappIcon } from "@/components/features/layout/brand-icons";
import { Link } from "@/i18n/navigation";

/*
 * Help with an order, in the account (the store's WhatsApp number from the dashboard settings, and the contact page).
 * The navy support card's look from the home page, smaller. No WhatsApp number set: only the contact link.
 */
export default function HelpCard({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Store.account.help");
  return (
    <aside className="relative isolate flex flex-col gap-3 overflow-hidden rounded-[20px] bg-navy p-5 shadow-[0_20px_40px_-28px_rgb(11_31_61/0.8)] dark:bg-surface dark:shadow-[inset_0_0_0_1px_var(--card-edge)]">
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_100%_0%,rgb(46_111_214/0.22),transparent_60%)]"
      />
      <HeadsetIcon
        aria-hidden
        className="absolute -end-5 -bottom-6 -z-10 size-32 stroke-[1.25] text-white opacity-[0.05]"
      />
      <div className="flex items-center gap-3">
        <span className="inline-grid size-10 flex-none place-items-center rounded-[14px] bg-lime text-navy">
          <HeadsetIcon aria-hidden className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-[15px] leading-snug font-bold text-white">{t("title")}</p>
          <p className="text-[13px] leading-5 text-white/70">{t("text")}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#25d366] px-4 text-[14px] font-bold text-white no-underline outline-none transition-colors hover:bg-[#1fbe5b] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy [&_svg]:size-[18px]"
          >
            <WhatsappIcon />
            {t("whatsapp")}
          </a>
        ) : null}
        <Link
          href="/contact"
          className="inline-flex items-center gap-1 text-[14px] font-bold text-white/85 no-underline hover:text-white hover:underline"
        >
          {t("contact")}
          <ChevronLeftIcon aria-hidden className="size-4 ltr:rotate-180" />
        </Link>
      </div>
    </aside>
  );
}
