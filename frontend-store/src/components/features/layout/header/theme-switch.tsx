"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

/*
 * Light / dark. Dark mode is the `dark` class on <html> (the tokens in globals.css). The choice is saved in the
 * "theme" cookie for a year; a small script in the locale layout reads it before the first paint, so a refresh keeps
 * the theme without a flash (and pages stay cacheable).
 */
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const isDark = () => document.documentElement.classList.contains("dark");

/** Whether dark mode is on (false on the server). */
export function useIsDark() {
  return React.useSyncExternalStore(subscribe, isDark, () => false);
}

/**
 * Fields the browser autofilled keep the colour they had when filled (globals.css holds the browser's own autofill
 * colours back that way), so after a theme switch they would stay light in dark mode or dark in light mode. Writing
 * the value again ends the browser's autofilled state: the value stays and the field takes the new theme's look.
 */
function refreshAutofilled() {
  document.querySelectorAll<HTMLInputElement>("input:-webkit-autofill").forEach((input) => {
    const value = input.value;
    input.value = "";
    input.value = value;
  });
}

/** Turns dark mode on or off and remembers the choice. */
export function applyTheme(dark: boolean) {
  try {
    refreshAutofilled();
  } catch {
    // A browser without the autofill selector: nothing to refresh
  }
  document.documentElement.classList.toggle("dark", dark);
  document.cookie = `theme=${dark ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
}

/* The icon switch for the navy bar (tablets and up). */
export default function ThemeSwitch() {
  const t = useTranslations("Store.header");
  const dark = useIsDark();
  return (
    <button
      type="button"
      onClick={() => applyTheme(!dark)}
      aria-label={dark ? t("lightMode") : t("darkMode")}
      aria-pressed={dark}
      className="inline-flex size-7 flex-none cursor-pointer items-center justify-center rounded-full text-white/85 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-lime sm:size-8"
    >
      {dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
    </button>
  );
}
