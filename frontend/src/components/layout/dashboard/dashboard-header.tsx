import { Suspense } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import LanguageSwitcher from "./language-switcher";
import ThemeToggle from "./theme-toggle";
import UserMenu from "./user-menu";

export default function DashboardHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border-default bg-surface-raised/90 px-4 backdrop-blur sm:px-6">
      <SidebarTrigger className="text-weak" />
      <div className="flex items-center gap-2 sm:gap-3">
        <Suspense fallback={null}>
          <LanguageSwitcher />
        </Suspense>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
