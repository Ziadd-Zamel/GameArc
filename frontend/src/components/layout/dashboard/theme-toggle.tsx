"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Header");
  const dark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon-md"
      aria-label={t("toggle_theme")}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {/* Both icons render; CSS picks one, so server and client markup match */}
      <FiSun className="hidden dark:block" />
      <FiMoon className="dark:hidden" />
    </Button>
  );
}
