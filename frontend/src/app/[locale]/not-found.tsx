import { FileQuestion } from "lucide-react";
import { getTranslations } from "next-intl/server";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const [t, common] = await Promise.all([getTranslations("NotFound"), getTranslations("Common")]);
  return (
    <main className="flex-center min-h-screen p-6">
      <EmptyState
        icon={FileQuestion}
        title={t("title")}
        description={t("description")}
        className="w-full max-w-lg"
        action={
          <Button asChild size="lg" className="mt-2">
            <Link href="/">{common("back_home")}</Link>
          </Button>
        }
      />
    </main>
  );
}
