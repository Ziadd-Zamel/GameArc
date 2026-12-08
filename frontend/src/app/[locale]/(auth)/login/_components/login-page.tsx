import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import LanguageSwitcher from "@/components/layout/dashboard/language-switcher";
import ThemeToggle from "@/components/layout/dashboard/theme-toggle";
import BrandLogo from "@/components/shared/brand-logo";
import LoginForm from "./login-form";

export default async function LoginPage() {
  // Translation
  const t = await getTranslations("Auth");

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel: reversed logo on the navy → deep blue gradient (guidelines 07, 12) */}
      <section className="relative hidden overflow-hidden bg-linear-to-br from-navy to-deep-blue lg:flex lg:flex-col lg:items-center lg:justify-center lg:gap-8 lg:p-12">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(-30deg,#fff_0_2px,transparent_2px_120px)]"
        />
        <BrandLogo variant="stacked" tone="reversed" priority className="relative w-[320px]" />
        <p className="relative max-w-sm text-center text-lg text-[#b4c2d6]">{t("brand_tagline")}</p>
      </section>

      <section className="flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 p-4 sm:p-6">
          {/* Small screens: the brand panel is hidden, so show the logo here */}
          <div className="flex items-center gap-2.5 lg:invisible">
            <BrandLogo variant="icon" className="w-10" />
            <BrandLogo variant="wordmark" className="w-[140px]" />
          </div>
          <div className="flex items-center gap-2">
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-md">
            {/* Title */}
            <div className="mb-8 space-y-2">
              <h1 className="text-3xl font-bold text-strong">{t("title")}</h1>
              <p className="text-weaker">{t("subtitle")}</p>
            </div>

            {/* Login form (reads the query string, so it needs a Suspense boundary) */}
            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
