import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold text-strong">{t("title")}</h1>
      <p className="max-w-md text-weak">{t("description")}</p>
      <Button asChild size="lg" className="mt-2">
        <Link href="/">{t("back_home")}</Link>
      </Button>
    </main>
  );
}
