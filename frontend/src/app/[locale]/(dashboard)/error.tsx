"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** A page that broke: the menu and header stay, with a way to try again. No technical text. */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("States");
  const common = useTranslations("Common");
  useEffect(() => console.error(error), [error]);

  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-2xl bg-surface-raised px-6 py-16 text-center">
      <span className="mb-1 flex size-16 items-center justify-center rounded-2xl bg-red-weakest text-error">
        <AlertTriangle className="size-8" />
      </span>
      <h2 className="text-lg font-bold text-strong">{t("crash_title")}</h2>
      <p className="max-w-md text-sm text-weaker">{t("crash_description")}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Button size="lg" className="rounded-lg" onClick={() => retry()}>
          <RotateCcw className="size-4" />
          {t("retry")}
        </Button>
        <Button variant="outline" size="lg" className="rounded-lg" asChild>
          <Link href="/">{common("back_home")}</Link>
        </Button>
      </div>
    </div>
  );
}
