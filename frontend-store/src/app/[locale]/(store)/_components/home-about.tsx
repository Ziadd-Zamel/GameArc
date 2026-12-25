import Image from "next/image";
import { ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/*
 * Home: "About GameArc", the last block before the footer. The home page's own description from the dashboard
 * (StoreHome.seo, the text written for search engines) in a light band with the brand mark, and a link to the full
 * about page. Hidden when the dashboard has no description.
 */
export default async function HomeAbout({ seo }: { seo: SeoTexts }) {
  // Translation
  const t = await getTranslations("Store.home.about");

  // The dashboard's home description
  const text = seo.metaDescription ?? "";
  if (!text) return null;

  return (
    <section
      aria-labelledby="home-about"
      className="w-full border-t border-line-subtle bg-surface dark:bg-raised"
    >
      <div className="container-page flex flex-col items-start gap-5 py-9 sm:flex-row sm:items-center sm:gap-8 sm:py-11">
        <span className="inline-grid size-16 flex-none place-items-center rounded-[20px] bg-navy sm:size-20">
          <Image
            src="/brand/icon-reversed.png"
            alt=""
            width={277}
            height={203}
            className="h-auto w-10 sm:w-12"
          />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2
            id="home-about"
            className="font-heading text-[20px] leading-snug font-bold text-fg-strong lg:text-[24px]"
          >
            {t("title")}
          </h2>
          <p dir="auto" className="max-w-[52rem] text-[15px] leading-7 text-pretty text-fg-body">
            {text}
          </p>
        </div>
        <Link href="/about" className={`${buttonVariants({ variant: "outline" })} flex-none`}>
          {t("more")}
          <span className="sr-only">: {t("title")}</span>
          <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
