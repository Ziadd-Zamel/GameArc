import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

/* The lime announcement strip: the store settings' text (phones may take two lines, or a shorter `short` text) and, when it has a link, a white "learn more" pill. */
export default async function AnnouncementBar({
  text,
  short,
  href,
  about,
}: {
  text: string;
  short?: string;
  href?: string | null;
  /** What the link is about, for screen readers and search engines: "Learn more" alone doesn't say where it goes */
  about: string;
}) {
  const t = await getTranslations("Store.header");
  return (
    <div className="flex w-full items-center justify-center gap-2 overflow-hidden bg-lime px-3 py-1.5 sm:gap-3 sm:py-2">
      <p
        dir="auto"
        className="line-clamp-2 min-w-0 text-center text-[12px] font-bold text-navy sm:text-[14px]"
      >
        {short ? (
          <>
            <span className="sm:hidden">{short}</span>
            <span className="max-sm:hidden">{text}</span>
          </>
        ) : (
          text
        )}
      </p>
      {href ? (
        <Link
          href={href}
          className="flex-none rounded-full bg-white px-3 py-0.5 text-[11px] font-bold whitespace-nowrap text-navy no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-navy sm:text-[12px]"
        >
          {t("more")}
          <span className="sr-only">: {about}</span>
        </Link>
      ) : null}
    </div>
  );
}
