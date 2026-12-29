import { ChevronLeftIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

/** A Home section's title, with the link to its page */
export default function HomeSectionTop({
  id,
  title,
  text,
  href,
}: {
  id: string;
  title: string;
  text: string;
  href: string;
}) {
  const t = useTranslations("Store");
  return (
    <SectionHeading
      id={id}
      title={title}
      subtitle={<span className="max-sm:hidden">{text}</span>}
      action={
        <Link href={href} className={buttonVariants({ variant: "link" })}>
          {t("viewAll")}
          <ChevronLeftIcon aria-hidden className="ltr:rotate-180" />
        </Link>
      }
    />
  );
}
