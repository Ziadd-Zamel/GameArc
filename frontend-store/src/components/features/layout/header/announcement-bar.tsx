import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

/* The lime announcement strip: the store settings' text and, when it has a link, a white "learn more" pill. */
export default async function AnnouncementBar({ text, href }: { text: string; href?: string | null }) {
  const t = await getTranslations("Store.header");
  return (
    <div className="flex w-full items-center justify-center gap-2 overflow-hidden bg-lime px-3 py-1.5 sm:gap-3 sm:py-2">
      <p dir="auto" className="min-w-0 truncate text-center text-[12px] font-bold text-navy sm:text-[14px]">
        {text}
      </p>
      {href ? (
        <Link
          href={href}
          className="flex-none rounded-full bg-white px-3 py-0.5 text-[11px] font-bold whitespace-nowrap text-navy no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-navy sm:text-[12px]"
        >
          {t("more")}
        </Link>
      ) : null}
    </div>
  );
}
