import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

/* The reversed GameArc logo (icon + wordmark) for the navy bars. Never mirrored. */
export default async function Logo() {
  const t = await getTranslations("Store.header");
  return (
    <Link
      href="/"
      dir="ltr"
      aria-label={t("home")}
      className="inline-flex flex-none items-center gap-1.5 rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-4 focus-visible:ring-offset-navy"
    >
      <Image
        src="/brand/icon-reversed.png"
        alt=""
        width={277}
        height={203}
        sizes="48px"
        priority
        className="h-auto w-8 min-[360px]:w-9 sm:w-10 lg:w-12"
      />
      <Image
        src="/brand/wordmark-reversed.png"
        alt=""
        width={496}
        height={57}
        sizes="128px"
        priority
        className="h-auto w-[70px] min-[360px]:w-[84px] sm:w-24 lg:w-32"
      />
    </Link>
  );
}
