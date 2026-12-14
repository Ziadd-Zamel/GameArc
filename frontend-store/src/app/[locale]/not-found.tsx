import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-h2 text-fg-strong">{t("title")}</h1>
      <p className="max-w-md text-body text-fg-body">{t("description")}</p>
      <Button asChild size="lg" className="mt-2">
        <Link href="/">{t("back_home")}</Link>
      </Button>
    </main>
  );
}
