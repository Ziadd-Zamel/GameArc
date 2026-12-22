/**
 * Classes for a page's tab bar: a white bar with the open tab as a lime pill,
 * the same look as the open item in the sidebar.
 * Use with TabsList, TabsTrigger and the trigger's indicatorClassName.
 */
export const pageTabs = {
  // Tabs that do not fit a phone scroll inside the bar, never the page
  list: "mb-2 flex h-auto w-full max-w-full justify-start gap-1 overflow-x-auto rounded-2xl bg-surface-raised p-1.5 [scrollbar-width:none] sm:w-fit",
  trigger:
    "h-10 flex-1 rounded-xl px-6 text-sm font-medium text-weak shadow-none transition-colors hover:text-strong data-[state=active]:font-semibold data-[state=active]:text-on-cta data-[state=active]:shadow-none dark:text-weak dark:data-[state=active]:text-on-cta sm:flex-none",
  indicator: "rounded-xl bg-brand-secondary-strong shadow-none dark:bg-brand-secondary-strong",
} as const;
