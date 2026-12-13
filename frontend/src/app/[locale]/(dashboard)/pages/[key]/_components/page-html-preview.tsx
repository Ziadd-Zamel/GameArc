import { useTranslations } from "next-intl";

/** The saved page as the store shows it. The HTML is cleaned to safe tags by the API before it is saved */
export default function PageHtmlPreview({
  html,
  lang,
}: {
  html: string | null;
  lang: "ar" | "en";
}) {
  // Translation
  const t = useTranslations("StorePages");

  if (!html)
    return (
      <p className="py-10 text-center text-sm text-weaker">{t("empty")}</p>
    );

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="rich-text"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: cleaned by the API (sanitize-html) on save
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
